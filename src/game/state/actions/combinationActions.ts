import { soundEngine } from '../../audio/audioEngine'
import { getNewlyCompletedCollectionIds } from '../../engine/collectionRules'
import { reconcileEraProgress } from '../../engine/eraProgress'
import { getNewUseIds } from '../../engine/newUses'
import {
  awardInsight,
  isEraChallengeComplete,
  recordUniqueFailure,
  resetInsightProgress,
} from '../../engine/insightRules'
import {
  pairKey,
  resolveCombination,
} from '../../engine/resolveCombination'
import { triggerConfetti } from '../../fx/confetti'
import { appendExperiment } from '../experimentHistory'
import { snapshotProgress } from '../progressSnapshot'
import { recentIngredients } from '../recentIngredients'
import { formulaSlots } from './worktableActions'
import type { GameActionContext, GameActions, PersistedState } from '../gameStateTypes'

export function createCombinationActions(context: GameActionContext): Pick<GameActions, 'transmuteWith' | 'transmute'> {
  const { get, set, catalog, operation, persistence, writeProgress } = context
  const { elements, elementsById, eras, collections, recipeIndex } = catalog
  return {
    transmuteWith: (firstId: string, secondId: string) => {
      if (operation.pending || !elementsById.has(firstId) || !elementsById.has(secondId)) return
      const state = get()
      set({
        ...formulaSlots(state, firstId, secondId),
        recentIngredientIds: recentIngredients(state, [firstId, secondId]),
      })
      get().transmute()
    },

    transmute: () => {
      if (operation.pending) return
      const state = get()
      const { firstSlotId, secondSlotId } = state
      if ((firstSlotId && !elementsById.has(firstSlotId)) || (secondSlotId && !elementsById.has(secondSlotId))) return
      if (!firstSlotId || !secondSlotId) {
        soundEngine.playFailure()
        set({
          lastAttempt: {
            kind: 'failure',
            title: 'The circle waits',
            detail: 'Two essences are required.',
          },
        })
        return
      }

      const recipe = resolveCombination(firstSlotId, secondSlotId, recipeIndex)
      const key = pairKey(firstSlotId, secondSlotId)
      const result = recipe ? elementsById.get(recipe.result) : null
      if (result && !state.unlockedEraIds.includes(result.era)) {
        soundEngine.playFailure()
        const lockedEra = eras.find((era) => era.id === result.era)
        const nextOpenLeads = state.revealedHintRecipeIds.includes(recipe!.id)
          ? state.revealedHintRecipeIds
          : [...state.revealedHintRecipeIds, recipe!.id]
        const experimentHistory = appendExperiment(state, {
          inputs: [firstSlotId, secondSlotId], outcome: 'locked', lockedEraId: result.era,
        }, persistence.historyIdFloor)
        const progress = { ...state, revealedHintRecipeIds: nextOpenLeads, experimentHistory }
        const persistenceError = writeProgress(progress)
        set({
          experimentHistory,
          persistenceError,
          revealedHintRecipeIds: nextOpenLeads,
          lockedAttemptKeys: state.lockedAttemptKeys.includes(key)
            ? state.lockedAttemptKeys : [...state.lockedAttemptKeys, key],
          secondSlotId: state.secondSlotLocked ? secondSlotId : null,
          lastAttempt: {
            kind: 'failure',
            title: 'A later page',
            detail: `${lockedEra?.name ?? 'Another age'} must be unlocked first. Recorded as an open lead.`,
          },
        })
        return
      }

      if (!recipe || !result) {
        soundEngine.playFailure()
        const isUniqueFailure = !state.failedPairKeys.includes(key)
        const nextFailedPairs = isUniqueFailure
          ? [...state.failedPairKeys, key]
          : state.failedPairKeys
        const insight = recordUniqueFailure(
          {
            credits: state.insightCredits,
            failureProgress: state.insightFailureProgress,
          },
          isUniqueFailure,
        )
        const progress = {
          ...state,
          experimentHistory: appendExperiment(state, { inputs: [firstSlotId, secondSlotId], outcome: 'no-reaction' }, persistence.historyIdFloor),
          failedPairKeys: nextFailedPairs,
          insightCredits: insight.credits,
          insightFailureProgress: insight.failureProgress,
        }
        const persistenceError = writeProgress(progress)
        set({
          experimentHistory: progress.experimentHistory,
          persistenceError,
          failedPairKeys: nextFailedPairs,
          insightCredits: insight.credits,
          insightFailureProgress: insight.failureProgress,
          secondSlotId: state.secondSlotLocked ? secondSlotId : null,
          lastAttempt: {
            kind: 'failure',
            title: 'No resonance',
            detail: isUniqueFailure
              ? 'No reaction. The experiment has been recorded.'
              : 'No reaction. This pairing was already tested.',
            insightEarned: insight.credits - state.insightCredits,
          },
        })
        return
      }

      const isNew = !state.discoveredIds.includes(result.id)
      const nextDiscoveries = isNew
        ? [...state.discoveredIds, result.id]
        : state.discoveredIds
      const nextRecipeIds = state.discoveredRecipeIds.includes(recipe.id)
        ? state.discoveredRecipeIds
        : [...state.discoveredRecipeIds, recipe.id]
      const nextFailedPairKeys = state.failedPairKeys.filter((failed) => failed !== key)
      const nextEraProgress = reconcileEraProgress(
        nextDiscoveries,
        state.unlockedEraIds,
        elements,
        eras,
      )
      const unlocked = nextEraProgress.unlockedEraIds.filter(
        (eraId) => !state.unlockedEraIds.includes(eraId),
      )
      const unlockedEraId = unlocked[0]
      const newUseCounts = { ...state.newUseCounts }
      const newUses = new Set(state.newUseIds)
      for (const eraId of unlocked) {
        const ids = getNewUseIds(catalog, state.discoveredIds, nextRecipeIds, [eraId])
        newUseCounts[eraId] = ids.length
        for (const id of ids) newUses.add(id)
      }
      const nextActiveEraId = unlockedEraId ?? state.activeEraId
      const unlockedEra = unlockedEraId
        ? eras.find((era) => era.id === unlockedEraId)
        : undefined

      let insight = resetInsightProgress(
        {
          credits: state.insightCredits,
          failureProgress: state.insightFailureProgress,
        },
        isNew,
      )
      if (unlockedEraId) insight = awardInsight(insight)

      const newlyCompletedEraIds = eras
        .filter(
          (era) =>
            !state.rewardedChallengeEraIds.includes(era.id) &&
            isEraChallengeComplete(
              era,
              nextEraProgress.discoveredIds,
              elements,
            ),
        )
        .map((era) => era.id)
      for (let index = 0; index < newlyCompletedEraIds.length; index += 1) {
        insight = awardInsight(insight)
      }
      const nextRewardedChallengeEraIds = [
        ...state.rewardedChallengeEraIds,
        ...newlyCompletedEraIds,
      ]

      const newlyCompletedCollectionIds = getNewlyCompletedCollectionIds(
        collections, nextEraProgress.discoveredIds, state.rewardedCollectionIds,
      )
      for (let index = 0; index < newlyCompletedCollectionIds.length; index += 1) {
        insight = awardInsight(insight)
      }

      const progress: PersistedState = {
        ...snapshotProgress(state),
        experimentHistory: appendExperiment(state, {
          inputs: [firstSlotId, secondSlotId], outcome: isNew ? 'discovery' : 'known', resultId: result.id, recipeId: recipe.id,
        }, persistence.historyIdFloor),
        rewardedCollectionIds: [...state.rewardedCollectionIds, ...newlyCompletedCollectionIds],
        discoveredIds: nextEraProgress.discoveredIds,
        discoveredRecipeIds: nextRecipeIds,
        insightCredits: insight.credits,
        insightFailureProgress: insight.failureProgress,
        rewardedChallengeEraIds: nextRewardedChallengeEraIds,
        revealedHintRecipeIds: state.revealedHintRecipeIds,
        failedPairKeys: nextFailedPairKeys,
        unlockedEraIds: nextEraProgress.unlockedEraIds,
        activeEraId: nextActiveEraId,
      }
      const persistenceError = writeProgress(progress)

      if (isNew || unlockedEraId) {
        soundEngine.playNewDiscovery()
        triggerConfetti()
      } else {
        soundEngine.playMerge()
      }

      if (unlockedEraId) {
        soundEngine.playUnlock()
      }

      set({
        ...progress,
        newUseCounts,
        newUseIds: [...newUses],
        persistenceError,
        firstSlotId: state.firstSlotLocked ? firstSlotId : null,
        secondSlotId: state.secondSlotLocked ? secondSlotId : null,
        lastAttempt: {
          kind: isNew ? 'discovery' : 'known',
          title: isNew ? `Discovered ${result.name}` : result.name,
          detail: recipe.flavor,
          resultId: result.id,
          unlockedEra: unlockedEra
            ? {
                name: unlockedEra.name,
                newUseCount: newUseCounts[unlockedEra.id],
                grantNames: unlockedEra.grants
                  .map((elementId) => elementsById.get(elementId)?.name)
                  .filter((name) => name !== undefined),
              }
            : undefined,
          insightEarned: insight.credits - state.insightCredits,
        },
      })
    },
  }
}
