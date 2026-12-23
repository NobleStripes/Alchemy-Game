// @vitest-environment jsdom

import '../../game/state/testSupport'
import '@testing-library/jest-dom/vitest'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { useGameStore } from '../../game/state/useGameStore'
import { RecentExperiments } from './RecentExperiments'

afterEach(() => {
  cleanup()
  useGameStore.getState().resetProgress()
})

async function openHistory() {
  useGameStore.setState({
    discoveredIds: ['ember', 'tide', 'stone', 'gale', 'steam'],
    unlockedEraIds: ['first-light'],
    firstSlotId: 'stone',
    insightCredits: 2,
    experimentHistory: [
      { id: 1, inputs: ['ember', 'tide'], outcome: 'discovery', resultId: 'steam' },
      { id: 2, inputs: ['ember', 'ember'], outcome: 'no-reaction' },
      { id: 3, inputs: ['tide', 'ember'], outcome: 'known', resultId: 'steam' },
      { id: 4, inputs: ['ember', 'stone'], outcome: 'locked', lockedEraId: 'stone-age', resultId: 'metal' },
    ],
  })
  const user = userEvent.setup()
  const onInspect = vi.fn()
  const onViewHistory = vi.fn()
  render(<RecentExperiments prepareButton={() => null} onInspect={onInspect} onViewHistory={onViewHistory} />)
  await user.click(screen.getByText('Recent Experiments'))
  const list = within(screen.getByRole('list', { name: 'Experiment results' }))
  return { user, list, onInspect, onViewHistory }
}

it('groups reversed pairs after filtering and sorts without changing the saved chronology', async () => {
  const { user, list } = await openHistory()
  const { experimentHistory } = useGameStore.getState()
  await user.click(screen.getByLabelText('Group repeated pairs'))
  expect(list.getAllByRole('listitem')).toHaveLength(3)
  expect(list.getByText('2 attempts · latest shown').parentElement).toHaveTextContent('Known: Steam')
  await user.selectOptions(screen.getByLabelText('Experiment order'), 'oldest')
  expect(list.getAllByRole('listitem')[0]).toHaveTextContent('Discovery: Steam')
  await user.selectOptions(screen.getByLabelText('Ingredient'), 'tide')
  expect(list.getAllByRole('listitem')).toHaveLength(1)
  await user.selectOptions(screen.getByLabelText('Outcome'), 'known')
  expect(list.getByRole('listitem')).toHaveTextContent('Known: Steam')
  expect(list.getByRole('listitem')).not.toHaveTextContent('2 attempts')
  await user.selectOptions(screen.getByLabelText('Outcome'), 'discovery')
  expect(list.getByRole('listitem')).toHaveTextContent('Discovery: Steam')
  expect(useGameStore.getState().experimentHistory).toBe(experimentHistory)
  expect(experimentHistory.map(({ id }) => id)).toEqual([1, 2, 3, 4])
})

it('searches only visible names and updates retry eligibility as ages unlock', async () => {
  const { user, list } = await openHistory()
  const search = screen.getByRole('searchbox')
  await user.type(search, ' SteAM ')
  expect(list.getAllByRole('listitem')).toHaveLength(2)
  await user.clear(search)
  await user.type(search, 'Metal')
  expect(screen.getByRole('status')).toHaveTextContent('No matching experiments')
  await user.clear(search)
  await user.type(search, 'Fire')
  await user.selectOptions(screen.getByLabelText('Outcome'), 'no-reaction')
  expect(list.getByRole('listitem')).toHaveTextContent('Fire + Fire')
  await user.selectOptions(screen.getByLabelText('Outcome'), 'locked')
  expect(list.getByRole('listitem')).toHaveTextContent('Requires')
  await user.selectOptions(screen.getByLabelText('Outcome'), 'retry')
  expect(list.queryByRole('listitem')).toBeNull()
  act(() => useGameStore.setState({ unlockedEraIds: ['first-light', 'stone-age'] }))
  expect(list.getByRole('listitem')).toHaveTextContent('Ready to retry')
  expect(list.getByRole('listitem')).not.toHaveTextContent('Metal')
})

it('supports keyboard inspection and history without preparing, recording or spending Insight', async () => {
  const { user, list, onInspect, onViewHistory } = await openHistory()
  const before = useGameStore.getState()
  await user.selectOptions(screen.getByLabelText('Outcome'), 'known')
  const water = list.getByRole('button', { name: 'Inspect Water from experiment' })
  water.focus()
  await user.keyboard('{Enter}{Tab}{Enter}{Tab}{Enter}')
  expect(onInspect.mock.calls).toEqual([['tide'], ['ember'], ['steam']])
  const history = list.getByRole('button', { name: 'Open Atlas for Steam' })
  await user.keyboard('{Tab}{Enter}')
  expect(onViewHistory).toHaveBeenCalledWith('steam', history)
  expect(useGameStore.getState()).toBe(before)
})
