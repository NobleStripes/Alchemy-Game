import type { StoreApi } from 'zustand'
import { soundEngine } from '../audio/audioEngine'
import type { GameActionContext, GameState } from './gameStateTypes'
import { SAVE_KEY } from './persistence'
import { snapshotProgress } from './progressSnapshot'

export function createProgressSynchronization(
  store: StoreApi<GameState>,
  persistence: GameActionContext['persistence'],
  operation: GameActionContext['operation'],
) {
  function synchronizeProgress() {
    if (operation.pending) return
    const current = store.getState()
    const next = persistence.synchronize(snapshotProgress(current))
    if (!next) return
    soundEngine.setEnabled(next.soundEnabled)
    const lostProgress = current.discoveredIds.some((id) => !next.discoveredIds.includes(id))
    store.setState({
      ...snapshotProgress(next),
      ...(lostProgress && {
        campaignSession: current.campaignSession + 1,
        firstSlotLocked: false, secondSlotLocked: false,
        lockedAttemptKeys: [], newUseIds: [], newUseCounts: {},
      }),
      recentIngredientIds: current.recentIngredientIds.filter((id) => next.discoveredIds.includes(id)),
      firstSlotId: current.firstSlotId && next.discoveredIds.includes(current.firstSlotId) ? current.firstSlotId : null,
      secondSlotId: current.secondSlotId && next.discoveredIds.includes(current.secondSlotId) ? current.secondSlotId : null,
      lastAttempt: null,
      persistenceError: null,
    })
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== SAVE_KEY) return
    if (event.storageArea !== null) {
      try { if (event.storageArea !== window.localStorage) return } catch { return }
    }
    synchronizeProgress()
  }
  const onVisible = () => { if (document.visibilityState === 'visible') synchronizeProgress() }
  let connections = 0

  function connectProgress() {
    if (connections++ === 0) {
      window.addEventListener('storage', onStorage)
      window.addEventListener('focus', synchronizeProgress)
      document.addEventListener('visibilitychange', onVisible)
    }
    synchronizeProgress()
    let connected = true
    return () => {
      if (!connected) return
      connected = false
      if (--connections !== 0) return
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', synchronizeProgress)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }

  return { synchronizeProgress, connectProgress }
}
