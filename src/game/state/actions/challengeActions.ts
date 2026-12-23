import { awardInsight } from '../../engine/insightRules'
import { snapshotProgress } from '../progressSnapshot'
import type { GameActionContext, GameActions } from '../gameStateTypes'

export function createChallengeActions(context: GameActionContext): Pick<GameActions, 'recordChallengeCompletion'> {
  const { get, set, catalog, operation, persistence } = context
  const { challengesById } = catalog
  return {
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
}
