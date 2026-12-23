import type { RuntimeCatalog } from '../content/runtimeCatalog'
import type { createProgressPersistence, SavedProgress } from './persistence'

export type SlotName = 'first' | 'second'
export type PersistedState = Omit<SavedProgress, 'version'>

interface AttemptResult {
  kind: 'discovery' | 'known' | 'failure'
  title: string
  detail: string
  resultId?: string
  unlockedEra?: {
    name: string
    newUseCount: number
    grantNames: string[]
  }
  insightEarned?: number
}

export interface GameState extends PersistedState, GameActions {
  readonly catalog: RuntimeCatalog
  readonly saveFormat: 'legacy' | 'archive'
  reloadRequired: boolean
  campaignSession: number
  recentIngredientIds: string[]
  firstSlotId: string | null
  secondSlotId: string | null
  firstSlotLocked: boolean
  secondSlotLocked: boolean
  lockedAttemptKeys: string[]
  newUseIds: string[]
  newUseCounts: Record<string, number>
  lastAttempt: AttemptResult | null
  persistenceError: string | null
}

export interface GameActions {
  toggleSlotLock: (slot: SlotName) => void
  dismissNewUses: (id?: string) => void
  prepareCombination: (firstId: string, secondId: string) => boolean
  recordChallengeCompletion: (challengeId: string, attemptCount: number) => Promise<ChallengeSaveReceipt>
  toggleSound: () => void
  toggleHideFinalElements: () => void
  toggleShelf: (eraId: string) => void
  toggleFavorite: (elementId: string) => void
  toggleHistoricalRead: (elementId: string) => void
  selectElement: (elementId: string) => void
  placeElement: (slot: SlotName, elementId: string) => void
  clearSlot: (slot: SlotName) => void
  clearAllSlots: () => void
  transmute: () => void
  transmuteWith: (firstId: string, secondId: string) => void
  requestHint: () => void
  setActiveEra: (eraId: string) => void
  resetProgress: () => void
}

export interface ChallengeSaveReceipt {
  saved: boolean
  firstCompletion: boolean
  insightEarned: number
}

export interface GameActionContext {
  get: () => GameState
  set: (update: Partial<GameState>) => void
  catalog: RuntimeCatalog
  persistence: ReturnType<typeof createProgressPersistence>
  writeProgress: (state: PersistedState) => string | null
  operation: { pending: boolean }
}
