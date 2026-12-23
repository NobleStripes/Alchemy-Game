import { soundEngine } from '../../audio/audioEngine'
import { areGlobalHintsUnlocked, selectHintRecipe } from '../../engine/hintRules'
import { snapshotProgress } from '../progressSnapshot'
import { selectAvailableRecipes } from '../selectors'
import type { GameActionContext, GameActions, PersistedState } from '../gameStateTypes'

export function createProgressionActions(context: GameActionContext): Pick<GameActions, 'requestHint' | 'setActiveEra' | 'resetProgress'> {
  const { get, set, catalog, operation, persistence, writeProgress } = context
  const { elements, elementEraById, eras, starterElementIds } = catalog
  return {
    requestHint: () => {
      if (operation.pending) return
      const state = get()
      const origins = eras[0]
      if (
        state.insightCredits === 0 ||
        !areGlobalHintsUnlocked(
          state.discoveredIds,
          state.failedPairKeys,
          elements,
          origins,
        )
      ) {
        return
      }

      const recipe = selectHintRecipe(
        selectAvailableRecipes(state),
        state.discoveredIds,
        state.discoveredRecipeIds,
        state.revealedHintRecipeIds,
        elementEraById,
        state.activeEraId,
      )
      if (!recipe) return

      soundEngine.playHint()

      const progress = {
        ...state,
        insightCredits: state.insightCredits - 1,
        revealedHintRecipeIds: [...state.revealedHintRecipeIds, recipe.id],
      }
      const persistenceError = writeProgress(progress)
      set({
        persistenceError,
        insightCredits: progress.insightCredits,
        revealedHintRecipeIds: progress.revealedHintRecipeIds,
      })
    },

    setActiveEra: (eraId) => {
      if (operation.pending) return
      const state = get()
      if (!state.unlockedEraIds.includes(eraId)) return

      const persistenceError = writeProgress({ ...state, activeEraId: eraId })
      set({ activeEraId: eraId, persistenceError })
    },

    resetProgress: () => {
      if (operation.pending) return
      const { soundEnabled, campaignSession } = get()
      const progress: PersistedState = {
        favoriteIds: [],
        soundEnabled,
        experimentHistory: [],
        rewardedCollectionIds: [],
        challengeRecords: [],
        readHistoricalElementIds: [],
        hideFinalElements: false,
        collapsedShelves: [],
        discoveredIds: [...starterElementIds],
        discoveredRecipeIds: [],
        insightCredits: 3,
        insightFailureProgress: 0,
        rewardedChallengeEraIds: [],
        revealedHintRecipeIds: [],
        failedPairKeys: [],
        unlockedEraIds: ['first-light'],
        activeEraId: 'first-light',
      }
      void persistence.reset(snapshotProgress(progress))
      const persistenceError = persistence.error
      soundEngine.setEnabled(progress.soundEnabled)
      set({
        ...progress,
        campaignSession: campaignSession + 1,
        persistenceError,
        recentIngredientIds: [],
        firstSlotId: null,
        secondSlotId: null,
        firstSlotLocked: false,
        secondSlotLocked: false,
        lockedAttemptKeys: [],
        newUseIds: [],
        newUseCounts: {},
        lastAttempt: null,
      })
    },
  }
}
