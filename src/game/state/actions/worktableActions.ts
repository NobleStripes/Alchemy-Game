import { soundEngine } from '../../audio/audioEngine'
import { recentIngredients } from '../recentIngredients'
import type { GameActionContext, GameActions } from '../gameStateTypes'

export function createWorktableActions(context: GameActionContext): Pick<GameActions, 'prepareCombination' | 'selectElement' | 'placeElement' | 'clearSlot' | 'clearAllSlots'> {
  const { get, set, catalog, operation } = context
  const { elementsById } = catalog
  return {
    prepareCombination: (firstId, secondId) => {
      const state = get()
      if (![firstId, secondId].every((id) => elementsById.has(id) && state.discoveredIds.includes(id))) return false
      set({
        firstSlotId: firstId, secondSlotId: secondId, lastAttempt: null,
        recentIngredientIds: recentIngredients(state, [firstId, secondId]),
      })
      return true
    },

    selectElement: (elementId) => {
      const state = get()
      if (operation.pending || !elementsById.has(elementId) || !state.discoveredIds.includes(elementId)) return
      soundEngine.playSelect()
      const { firstSlotId, secondSlotId } = state
      const recentIngredientIds = recentIngredients(state, [elementId])
      if (!firstSlotId) {
        set({ firstSlotId: elementId, lastAttempt: null, recentIngredientIds })
      } else if (!secondSlotId) {
        set({ secondSlotId: elementId, lastAttempt: null, recentIngredientIds })
      } else {
        set({ secondSlotId: elementId, lastAttempt: null, recentIngredientIds })
      }
    },

    placeElement: (slot, elementId) => {
      const state = get()
      if (operation.pending || !elementsById.has(elementId) || !state.discoveredIds.includes(elementId)) return
      soundEngine.playSelect()
      set({
        [slot === 'first' ? 'firstSlotId' : 'secondSlotId']: elementId,
        lastAttempt: null,
        recentIngredientIds: recentIngredients(state, [elementId]),
      })
    },

    clearSlot: (slot) => {
      soundEngine.playClear()
      set({
        [slot === 'first' ? 'firstSlotId' : 'secondSlotId']: null,
        lastAttempt: null,
      })
    },

    clearAllSlots: () => {
      soundEngine.playClear()
      set({
        firstSlotId: null,
        secondSlotId: null,
        lastAttempt: null,
      })
    },
  }
}
