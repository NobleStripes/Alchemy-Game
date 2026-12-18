import type { PersistedState } from './gameStateTypes'
import type { ExperimentEntry } from './persistence'

export const MAX_EXPERIMENT_HISTORY = 50

export function appendExperiment(state: Pick<PersistedState, 'experimentHistory'>, entry: Omit<ExperimentEntry, 'id'>, historyIdFloor: number): ExperimentEntry[] {
  const maximumId = Math.max(historyIdFloor, ...state.experimentHistory.map((experiment) => experiment.id))
  const history = maximumId >= Number.MAX_SAFE_INTEGER
    ? state.experimentHistory.map((experiment, index) => ({ ...experiment, id: index + 1 }))
    : state.experimentHistory
  const id = (maximumId >= Number.MAX_SAFE_INTEGER
    ? Math.max(0, ...history.map((experiment) => experiment.id))
    : maximumId) + 1
  return [...history, { ...entry, id }].slice(-MAX_EXPERIMENT_HISTORY)
}
