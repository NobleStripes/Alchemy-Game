import { soundEngine } from '../../audio/audioEngine'
import type { GameActionContext, GameActions } from '../gameStateTypes'

export function createPreferenceActions(context: GameActionContext): Pick<GameActions, 'toggleHideFinalElements' | 'toggleShelf' | 'toggleSound' | 'toggleFavorite'> {
  const { get, set, catalog, operation, writeProgress } = context
  const { eras, elementsById } = catalog
  return {
    toggleHideFinalElements: () => {
      if (operation.pending) return
      const state = get()
      const hideFinalElements = !state.hideFinalElements
      const persistenceError = writeProgress({ ...state, hideFinalElements })
      set({ hideFinalElements, persistenceError })
    },

    toggleShelf: (eraId) => {
      if (operation.pending || !eras.some((era) => era.id === eraId)) return
      const state = get()
      const collapsedShelves = state.collapsedShelves.includes(eraId)
        ? state.collapsedShelves.filter((id) => id !== eraId)
        : [...state.collapsedShelves, eraId]
      const persistenceError = writeProgress({ ...state, collapsedShelves })
      set({ collapsedShelves, persistenceError })
    },

    toggleSound: () => {
      if (operation.pending) return
      const next = !get().soundEnabled
      soundEngine.setEnabled(next)
      const persistenceError = writeProgress({ ...get(), soundEnabled: next })
      set({ soundEnabled: next, persistenceError })
    },

    toggleFavorite: (elementId: string) => {
      if (operation.pending) return
      const state = get()
      if (!elementsById.has(elementId) || !state.discoveredIds.includes(elementId)) return
      const { favoriteIds } = state
      const next = favoriteIds.includes(elementId)
        ? favoriteIds.filter((id) => id !== elementId)
        : [...favoriteIds, elementId]
      const persistenceError = writeProgress({ ...state, favoriteIds: next })
      set({ favoriteIds: next, persistenceError })
    },
  }
}
