import { soundEngine } from '../../audio/audioEngine'
import { recentIngredients } from '../recentIngredients'
import type { GameActionContext, GameActions, GameState } from '../gameStateTypes'

export function formulaSlots(state: GameState, firstId: string, secondId: string) {
  const first = state.firstSlotLocked && state.firstSlotId
  const second = state.secondSlotLocked && state.secondSlotId
  // A deliberate formula replacement retains matching locks, even in reverse order.
  const reverse = (first === secondId || second === firstId) && first !== firstId && second !== secondId
  const firstSlotId = reverse ? secondId : firstId
  const secondSlotId = reverse ? firstId : secondId
  return { firstSlotId, secondSlotId, firstSlotLocked: first === firstSlotId, secondSlotLocked: second === secondSlotId }
}

export function createWorktableActions(context: GameActionContext): Pick<GameActions, 'toggleSlotLock' | 'prepareCombination' | 'selectElement' | 'placeElement' | 'clearSlot' | 'clearAllSlots'> {
  const { get, set, catalog, operation } = context
  const { elementsById } = catalog
  return {
    toggleSlotLock: (slot) => {
      const state = get()
      if (!state[`${slot}SlotId`]) return
      set({ [`${slot}SlotLocked`]: !state[`${slot}SlotLocked`] })
    },
    prepareCombination: (firstId, secondId) => {
      const state = get()
      if (![firstId, secondId].every((id) => elementsById.has(id) && state.discoveredIds.includes(id))) return false
      set({
        ...formulaSlots(state, firstId, secondId), lastAttempt: null,
        recentIngredientIds: recentIngredients(state, [firstId, secondId]),
      })
      return true
    },

    selectElement: (elementId) => {
      const state = get()
      state.placeElement(!state.firstSlotId || state.secondSlotLocked ? 'first' : 'second', elementId)
    },

    placeElement: (slot, elementId) => {
      const state = get()
      if (operation.pending || state[`${slot}SlotLocked`] || !elementsById.has(elementId) || !state.discoveredIds.includes(elementId)) return
      soundEngine.playSelect()
      set({
        [slot === 'first' ? 'firstSlotId' : 'secondSlotId']: elementId,
        newUseIds: state.newUseIds.filter((id) => id !== elementId),
        lastAttempt: null,
        recentIngredientIds: recentIngredients(state, [elementId]),
      })
    },

    clearSlot: (slot) => {
      soundEngine.playClear()
      set({
        [slot === 'first' ? 'firstSlotId' : 'secondSlotId']: null,
        [`${slot}SlotLocked`]: false,
        lastAttempt: null,
      })
    },

    clearAllSlots: () => {
      soundEngine.playClear()
      set({
        firstSlotId: null,
        secondSlotId: null,
        firstSlotLocked: false,
        secondSlotLocked: false,
        lastAttempt: null,
      })
    },
  }
}
