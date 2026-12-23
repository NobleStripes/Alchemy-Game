import { describe, expect, it } from 'vitest'
import { coreRuntimeCatalog as catalog } from '../content/runtimeCatalog'
import { appendExperiment } from './experimentHistory'
import { freshProgress, type ExperimentEntry } from './persistence'
import { snapshotProgress } from './progressSnapshot'
import { recentIngredients } from './recentIngredients'

const attempt: Omit<ExperimentEntry, 'id'> = { inputs: ['gale', 'tide'], outcome: 'no-reaction' }

describe('progress snapshots', () => {
  it('copies only campaign data and isolates queued snapshots from subsequent edits', () => {
    const progress = freshProgress()
    progress.experimentHistory.push({ ...attempt, id: 1, inputs: ['gale', 'tide'] })
    progress.challengeRecords.push({ challengeId: 'rainmaker', completed: true, bestAttemptCount: 6 })
    const state = { ...progress, catalog, firstSlotId: 'ember', recentIngredientIds: ['ember'], resetProgress() {} }
    const snapshot = snapshotProgress(state)
    expect({ ...snapshot, version: 7 }).toEqual(progress)
    expect(snapshot).not.toHaveProperty('version')
    state.discoveredIds.push('steam')
    state.experimentHistory[0].inputs[0] = 'stone'
    state.challengeRecords[0].bestAttemptCount = 4
    expect(snapshot.discoveredIds).not.toContain('steam')
    expect(snapshot.experimentHistory[0].inputs).toEqual(['gale', 'tide'])
    expect(snapshot.challengeRecords[0].bestAttemptCount).toBe(6)
  })
})

describe('experiment history', () => {
  it('starts above inactive archive IDs and advances past the largest visible ID', () => {
    const first = appendExperiment({ experimentHistory: [] }, attempt, 30)
    expect(first.map(({ id }) => id)).toEqual([31])
    const next = appendExperiment({ experimentHistory: [...first, { ...attempt, id: 7 }] }, attempt, 30)
    expect(next.map(({ id }) => id)).toEqual([31, 7, 32])
  })

  it('rebases an exhausted archive floor without mutating existing entries', () => {
    const experimentHistory = [{ ...attempt, id: 12 }]
    const next = appendExperiment({ experimentHistory }, attempt, Number.MAX_SAFE_INTEGER)
    expect(next.map(({ id }) => id)).toEqual([1, 2])
    expect(experimentHistory[0].id).toBe(12)
  })

  it('drops only the oldest entry at the 50-attempt boundary', () => {
    const experimentHistory = Array.from({ length: 50 }, (_, index) => ({ ...attempt, id: index + 1 }))
    const next = appendExperiment({ experimentHistory }, attempt, 0)
    expect(next.map(({ id }) => id)).toEqual(Array.from({ length: 50 }, (_, index) => index + 2))
    expect(experimentHistory[0].id).toBe(1)
  })
})

describe('recent ingredients', () => {
  it('handles an empty shelf and ignores hidden and missing elements', () => {
    const state = { catalog, discoveredIds: ['missing'], recentIngredientIds: [] }
    expect(recentIngredients(state, [])).toEqual([])
    expect(recentIngredients(state, ['missing', 'steam'])).toEqual([])
  })

  it('moves the last selection to the front without mutating either source list', () => {
    const state = { catalog, discoveredIds: ['ember', 'tide', 'stone'], recentIngredientIds: ['stone', 'tide'] }
    const selected = ['ember', 'tide', 'tide']
    expect(recentIngredients(state, selected)).toEqual(['tide', 'ember', 'stone'])
    expect(selected).toEqual(['ember', 'tide', 'tide'])
    expect(state.recentIngredientIds).toEqual(['stone', 'tide'])
  })
})
