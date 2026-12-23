import type { PersistedState } from './gameStateTypes'

export function snapshotProgress(state: PersistedState): PersistedState {
  return {
    discoveredIds: [...state.discoveredIds],
    discoveredRecipeIds: [...state.discoveredRecipeIds],
    insightCredits: state.insightCredits,
    insightFailureProgress: state.insightFailureProgress,
    rewardedChallengeEraIds: [...state.rewardedChallengeEraIds],
    revealedHintRecipeIds: [...state.revealedHintRecipeIds],
    failedPairKeys: [...state.failedPairKeys],
    unlockedEraIds: [...state.unlockedEraIds],
    activeEraId: state.activeEraId,
    favoriteIds: [...state.favoriteIds],
    soundEnabled: state.soundEnabled,
    experimentHistory: state.experimentHistory.map((entry) => ({ ...entry, inputs: [...entry.inputs] })),
    rewardedCollectionIds: [...state.rewardedCollectionIds],
    challengeRecords: state.challengeRecords.map((record) => ({ ...record })),
    readHistoricalElementIds: [...state.readHistoricalElementIds],
    hideFinalElements: state.hideFinalElements,
    collapsedShelves: [...state.collapsedShelves],
  }
}
