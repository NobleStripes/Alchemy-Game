import { pairKey } from '../engine/resolveCombination'
import type { GameState, PersistedState } from './gameStateTypes'
import type { ExperimentEntry } from './persistence'

export const MAX_EXPERIMENT_HISTORY = 50

export function selectPairFeedback(state: GameState) {
  const { firstSlotId, secondSlotId, catalog } = state
  if (!firstSlotId || !secondSlotId) return null
  const key = pairKey(firstSlotId, secondSlotId)
  const recipe = catalog.recipeIndex.get(key)
  if (recipe && state.discoveredRecipeIds.includes(recipe.id)) return 'Known formula'
  if (state.failedPairKeys.includes(key)) return 'Previously attempted'
  if (!recipe || !(state.lockedAttemptKeys.includes(key) || state.experimentHistory.some(
    (entry) => entry.outcome === 'locked' && pairKey(...entry.inputs) === key,
  ))) return null
  const era = catalog.elementEraById.get(recipe.result)
  return era && state.unlockedEraIds.includes(era) ? 'Ready to retry' : 'Previously unavailable'
}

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
