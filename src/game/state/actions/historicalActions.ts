import type { GameActionContext, GameActions } from '../gameStateTypes'

export function createHistoricalActions(context: GameActionContext): Pick<GameActions, 'toggleHistoricalRead'> {
  const { get, set, catalog, operation, writeProgress } = context
  const { researchByElementId } = catalog
  return {
    toggleHistoricalRead: (elementId) => {
      if (operation.pending) return
      const state = get()
      if (!state.discoveredIds.includes(elementId) || !researchByElementId.has(elementId)) return
      const readHistoricalElementIds = state.readHistoricalElementIds.includes(elementId)
        ? state.readHistoricalElementIds.filter((id) => id !== elementId)
        : [...state.readHistoricalElementIds, elementId]
      const persistenceError = writeProgress({ ...state, readHistoricalElementIds })
      set({ readHistoricalElementIds, persistenceError })
    },
  }
}
