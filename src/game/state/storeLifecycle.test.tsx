// @vitest-environment jsdom

import './testSupport'
import { StrictMode, useEffect } from 'react'
import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { legacyArchive } from './legacyArchiveFixture'
import { exportProgress, freshProgress, SAVE_KEY } from './persistence'
import { createGameStore, useGameStore } from './useGameStore'

it('shares listeners across Strict Mode consumers and stops synchronizing after final cleanup', () => {
  function Consumer() {
    useEffect(() => useGameStore.connectProgress(), [])
    return null
  }
  const external = (soundEnabled: boolean) =>
    localStorage.setItem(SAVE_KEY, exportProgress({ ...freshProgress(), soundEnabled }))
  external(false)
  const first = render(<StrictMode><Consumer /></StrictMode>)
  expect(useGameStore.getState().soundEnabled).toBe(false)
  const second = render(<StrictMode><Consumer /></StrictMode>)
  const reads = vi.spyOn(Storage.prototype, 'getItem')
  external(true)
  window.dispatchEvent(new StorageEvent('storage', { key: 'other' }))
  window.dispatchEvent(new StorageEvent('storage', { key: SAVE_KEY, storageArea: sessionStorage }))
  expect(reads).not.toHaveBeenCalled()
  window.dispatchEvent(new StorageEvent('storage', { key: SAVE_KEY }))
  expect(reads).toHaveBeenCalledTimes(1)
  expect(useGameStore.getState().soundEnabled).toBe(true)
  first.unmount()
  external(false)
  window.dispatchEvent(new Event('focus'))
  expect(useGameStore.getState().soundEnabled).toBe(false)
  external(true)
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
  document.dispatchEvent(new Event('visibilitychange'))
  expect(useGameStore.getState().soundEnabled).toBe(false)
  visibility.mockReturnValue('visible')
  document.dispatchEvent(new Event('visibilitychange'))
  expect(useGameStore.getState().soundEnabled).toBe(true)
  second.unmount()
  reads.mockClear()
  window.dispatchEvent(new Event('focus'))
  window.dispatchEvent(new StorageEvent('storage', { key: null }))
  document.dispatchEvent(new Event('visibilitychange'))
  expect(reads).not.toHaveBeenCalled()
})

it('rejects overlapping completions during flush and write without blocking another store', async () => {
  const other = createGameStore()
  const callbacks: Array<() => void> = []
  vi.spyOn(navigator.locks, 'request').mockImplementation((_name, _options, callback) =>
    new Promise((resolve) => { callbacks.push(() => resolve(callback!(null))) }))
  const state = useGameStore.getState()
  state.toggleFavorite('ember')
  const completion = state.recordChallengeCompletion('rainmaker', 6)
  const rejected = { saved: false, firstCompletion: false, insightEarned: 0 }
  expect(await state.recordChallengeCompletion('rainmaker', 4)).toEqual(rejected)
  other.getState().selectElement('tide')
  expect(other.getState().firstSlotId).toBe('tide')
  callbacks.shift()!()
  await vi.waitFor(() => expect(callbacks).toHaveLength(1))
  expect(await state.recordChallengeCompletion('rainmaker', 5)).toEqual(rejected)
  expect(useGameStore.getState().challengeRecords).toEqual([])
  callbacks.shift()!()
  expect((await completion).saved).toBe(true)
  expect(useGameStore.getState().challengeRecords[0].bestAttemptCount).toBe(6)
})

it.each(['legacy', 'archive'])('settles rejected %s lock requests during flush and releases the action guard', async (format) => {
  if (format === 'archive') localStorage.setItem(SAVE_KEY, JSON.stringify(legacyArchive()))
  const store = createGameStore()
  const before = store.getState()
  expect(before.saveFormat).toBe(format)
  vi.spyOn(navigator.locks, 'request').mockRejectedValueOnce(new Error('lock denied'))
  before.toggleSound()
  const result = await before.recordChallengeCompletion('rainmaker', 5)
  expect(result).toEqual({ saved: false, firstCompletion: false, insightEarned: 0 })
  await expect(store.flushProgress()).resolves.toBeUndefined()
  expect(store.getState().persistenceError).toBeTruthy()
  expect(store.getState().challengeRecords).toEqual(before.challengeRecords)
  expect(store.getState().insightCredits).toBe(before.insightCredits)
  store.getState().selectElement('ember')
  expect(store.getState().firstSlotId).toBe('ember')
})

it('releases the action guard after a rejected challenge write without committing a reward', async () => {
  useGameStore.setState({ insightCredits: 0 })
  vi.spyOn(navigator.locks, 'request').mockRejectedValueOnce(new Error('lock denied'))
  const result = await useGameStore.getState().recordChallengeCompletion('rainmaker', 4)
  expect(result).toEqual({ saved: false, firstCompletion: false, insightEarned: 0 })
  expect(useGameStore.getState()).toMatchObject({ challengeRecords: [], insightCredits: 0 })
  useGameStore.getState().selectElement('tide')
  expect(useGameStore.getState().firstSlotId).toBe('tide')
})
