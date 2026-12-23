import { create } from 'zustand'
import { soundEngine } from '../audio/audioEngine'
import { coreRuntimeCatalog } from '../content/runtimeCatalog'
import { createWorktableActions } from './actions/worktableActions'
import { createPreferenceActions } from './actions/preferenceActions'
import { createHistoricalActions } from './actions/historicalActions'
import { createCombinationActions } from './actions/combinationActions'
import { createProgressionActions } from './actions/progressionActions'
import { createChallengeActions } from './actions/challengeActions'
import type { GameActionContext, GameState, PersistedState } from './gameStateTypes'
import { snapshotProgress } from './progressSnapshot'
import { createProgressSynchronization } from './progressSynchronization'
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
      campaignSession: 0,
      recentIngredientIds: [],
      firstSlotId: null,
      secondSlotId: null,
      firstSlotLocked: false,
      secondSlotLocked: false,
      lockedAttemptKeys: [],
      newUseIds: [],
      newUseCounts: {},
      dismissNewUses: (id) => set((state) => ({
        newUseIds: id === undefined ? [] : state.newUseIds.filter((entry) => entry !== id),
      })),
      lastAttempt: null,
      persistenceError: persistence.error,
      ...createWorktableActions(context),
      ...createPreferenceActions(context),
      ...createHistoricalActions(context),
      ...createCombinationActions(context),
      ...createProgressionActions(context),
      ...createChallengeActions(context),
    }
  })
  const { synchronizeProgress, connectProgress } = createProgressSynchronization(store, persistence, operation)
  persistence.onError((persistenceError) => store.setState({ persistenceError }))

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
