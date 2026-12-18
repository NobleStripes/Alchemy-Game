import { create } from 'zustand'
import { soundEngine } from '../audio/audioEngine'
import { coreRuntimeCatalog } from '../content/runtimeCatalog'
import { getNewlyCompletedCollectionIds } from '../engine/collectionRules'
import { reconcileEraProgress } from '../engine/eraProgress'
import { areGlobalHintsUnlocked, selectHintRecipe } from '../engine/hintRules'
import {
  awardInsight,
  isEraChallengeComplete,
  recordUniqueFailure,
  resetInsightProgress,
} from '../engine/insightRules'
import {
  pairKey,
  resolveCombination,
} from '../engine/resolveCombination'
import { triggerConfetti } from '../fx/confetti'
import { appendExperiment } from './experimentHistory'
import { recentIngredients } from './recentIngredients'
import type { GameState, PersistedState } from './gameStateTypes'
import { snapshotProgress } from './progressSnapshot'
import { createProgressPersistence, SAVE_KEY } from './persistence'
import { createLegacyArchivePersistence } from './legacyArchivePersistence'
import { readDurableModuleSave } from './durableModulePersistence'
import {
  commitSavePreview, previewSaveImport,
  type SavePreview,
} from './saveManagement'

export { snapshotProgress } from './progressSnapshot'

export function createGameStore() {
  const loaded = readDurableModuleSave()
  const savedArchive = loaded?.status === 'loaded' && !loaded.legacy ? loaded.archive : null
  const catalog = coreRuntimeCatalog
  const { elements, elementsById, eras, recipes, collections, starterElementIds, recipeIndex,
    challengesById, researchByElementId } = catalog
  const coreElements = coreRuntimeCatalog.elements
  const usesArchive = savedArchive !== null
  const persistence = usesArchive
    ? createLegacyArchivePersistence(catalog, loaded)
    : createProgressPersistence()
  const operation = { pending: false }
  const savedProgress = snapshotProgress(persistence.initial)
  soundEngine.setEnabled(savedProgress.soundEnabled)
  function writeProgress(state: PersistedState): string | null {
    void persistence.write(snapshotProgress(state))
    return persistence.error
  }

  const store = create<GameState>((set, read) => {
    const get = () => {
      synchronizeProgress()
      return read()
    }
    return {
      ...savedProgress,
      catalog,
      saveFormat: usesArchive ? 'archive' : 'legacy',
      reloadRequired: false,
      recentIngredientIds: [],
      firstSlotId: null,
      secondSlotId: null,
      lastAttempt: null,
      persistenceError: persistence.error,

      prepareCombination: (firstId, secondId) => {
        const state = get()
        if (![firstId, secondId].every((id) => elementsById.has(id) && state.discoveredIds.includes(id))) return false
        set({
          firstSlotId: firstId, secondSlotId: secondId, lastAttempt: null,
          recentIngredientIds: recentIngredients(state, [firstId, secondId]),
        })
        return true
      },

      recordChallengeCompletion: async (challengeId, attemptCount) => {
        const failure = { saved: false, firstCompletion: false, insightEarned: 0 }
        const challenge = challengesById.get(challengeId)
        if (operation.pending || !challenge || !Number.isSafeInteger(attemptCount) || attemptCount < challenge.minimumAttempts) return failure
        operation.pending = true
        await persistence.flush()
        operation.pending = false
        const state = get()
        operation.pending = true
        const previous = state.challengeRecords.find((record) => record.challengeId === challengeId)
        const record = {
          challengeId, completed: true,
          bestAttemptCount: Math.min(previous?.bestAttemptCount ?? attemptCount, attemptCount),
        }
        const challengeRecords = [...state.challengeRecords.filter((entry) => entry.challengeId !== challengeId), record]
        const insightCredits = previous?.completed ? state.insightCredits : awardInsight({ credits: state.insightCredits, failureProgress: state.insightFailureProgress }).credits
        try {
          const saved = await persistence.write(snapshotProgress({ ...state, challengeRecords, insightCredits }), () => {
            set({ challengeRecords, insightCredits, persistenceError: null })
          })
          return saved ? { saved, firstCompletion: !previous?.completed, insightEarned: insightCredits - state.insightCredits } : failure
        } finally {
          operation.pending = false
        }
      },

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

      transmuteWith: (firstId: string, secondId: string) => {
        if (operation.pending || !elementsById.has(firstId) || !elementsById.has(secondId)) return
        set({
          firstSlotId: firstId, secondSlotId: secondId,
          recentIngredientIds: recentIngredients(get(), [firstId, secondId]),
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
            secondSlotId: null,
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
          const failedKey = pairKey(firstSlotId, secondSlotId)
          const isUniqueFailure = !state.failedPairKeys.includes(failedKey)
          const nextFailedPairs = isUniqueFailure
            ? [...state.failedPairKeys, failedKey]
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
            secondSlotId: null,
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
        const successfulPairKey = pairKey(firstSlotId, secondSlotId)
        const nextFailedPairKeys = state.failedPairKeys.filter(
          (key) => key !== successfulPairKey,
        )
        const nextEraProgress = reconcileEraProgress(
          nextDiscoveries,
          state.unlockedEraIds,
          coreElements,
          eras,
        )
        const unlockedEraId = nextEraProgress.unlockedEraIds.find(
          (eraId) => !state.unlockedEraIds.includes(eraId),
        )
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
                coreElements,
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
          persistenceError,
          firstSlotId: null,
          secondSlotId: null,
          lastAttempt: {
            kind: isNew ? 'discovery' : 'known',
            title: isNew ? `Discovered ${result.name}` : result.name,
            detail: recipe.flavor,
            resultId: result.id,
            unlockedEra: unlockedEra
              ? {
                  name: unlockedEra.name,
                  grantNames: unlockedEra.grants
                    .map((elementId) => elementsById.get(elementId)?.name)
                    .filter((name) => name !== undefined),
                }
              : undefined,
            insightEarned: insight.credits - state.insightCredits,
          },
        })
      },

      requestHint: () => {
        if (operation.pending) return
        const state = get()
        const origins = eras[0]
        if (
          state.insightCredits === 0 ||
          !areGlobalHintsUnlocked(
            state.discoveredIds,
            state.failedPairKeys,
            coreElements,
            origins,
          )
        ) {
          return
        }

        const unlockedRecipes = recipes.filter((recipe) => {
          const result = elementsById.get(recipe.result)
          return result && state.unlockedEraIds.includes(result.era)
        })
        const recipe = selectHintRecipe(
          unlockedRecipes,
          state.discoveredIds,
          state.discoveredRecipeIds,
          state.revealedHintRecipeIds,
          elements,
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
        const progress: PersistedState = {
          favoriteIds: [],
          soundEnabled: get().soundEnabled,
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
          persistenceError,
          recentIngredientIds: [],
          firstSlotId: null,
          secondSlotId: null,
          lastAttempt: null,
        })
      },
    }
  })
  persistence.onError((persistenceError) => store.setState({ persistenceError }))

  function synchronizeProgress() {
    if (operation.pending) return
    const current = store.getState()
    const next = persistence.synchronize(snapshotProgress(current))
    if (!next) return
    soundEngine.setEnabled(next.soundEnabled)
    store.setState({
      ...snapshotProgress(next),
      recentIngredientIds: current.recentIngredientIds.filter((id) => next.discoveredIds.includes(id)),
      firstSlotId: current.firstSlotId && next.discoveredIds.includes(current.firstSlotId) ? current.firstSlotId : null,
      secondSlotId: current.secondSlotId && next.discoveredIds.includes(current.secondSlotId) ? current.secondSlotId : null,
      lastAttempt: null,
      persistenceError: null,
    })
  }

  function connectProgress() {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== SAVE_KEY) return
      if (event.storageArea !== null) {
        try { if (event.storageArea !== window.localStorage) return } catch { return }
      }
      synchronizeProgress()
    }
    const onVisible = () => { if (document.visibilityState === 'visible') synchronizeProgress() }
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', synchronizeProgress)
    document.addEventListener('visibilitychange', onVisible)
    synchronizeProgress()
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', synchronizeProgress)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }

  async function manage<T>(run: () => T | Promise<T>): Promise<T> {
    if (operation.pending) throw new Error('A save operation is already pending. Wait or reload before continuing.')
    operation.pending = true
    try {
      await persistence.flush()
      if (persistence.error) throw new Error(persistence.error)
      return await run()
    } finally {
      if (!store.getState().reloadRequired) operation.pending = false
    }
  }

  return Object.assign(store, {
    synchronizeProgress, connectProgress, flushProgress: persistence.flush,
    previewImport: (raw: string) => manage(() => previewSaveImport(raw, persistence.raw)),
    confirmSaveReplacement: (preview: SavePreview) => manage(async () => {
      if (persistence.raw !== preview.expectedRaw) throw new Error('Progress changed after preview. Review a new preview.')
      await commitSavePreview(preview)
      store.setState({ reloadRequired: true, persistenceError: null })
    }),
    exportSave: async () => {
      await persistence.flush()
      let raw: string | null
      try {
        raw = window.localStorage.getItem(SAVE_KEY)
      } catch {
        throw new Error('Stored progress cannot be read for export. Nothing was changed.')
      }
      if (raw === null) throw new Error('No saved progress exists to export. Unsaved session changes are not included.')
      return raw
    },
  })
}

export const useGameStore = createGameStore()
