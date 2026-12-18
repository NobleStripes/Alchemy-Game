import { create } from 'zustand'
import { soundEngine } from '../audio/audioEngine'
import { coreRuntimeCatalog } from '../content/runtimeCatalog'
import { awardInsight } from '../engine/insightRules'
import { createWorktableActions } from './actions/worktableActions'
import { createPreferenceActions } from './actions/preferenceActions'
import { createHistoricalActions } from './actions/historicalActions'
import { createCombinationActions } from './actions/combinationActions'
import { createProgressionActions } from './actions/progressionActions'
import type { GameActionContext, GameState, PersistedState } from './gameStateTypes'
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
  const { challengesById } = catalog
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
    const context: GameActionContext = { get, set, catalog, operation, persistence, writeProgress }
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
      ...createWorktableActions(context),
      ...createPreferenceActions(context),
      ...createHistoricalActions(context),
      ...createCombinationActions(context),
      ...createProgressionActions(context),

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
