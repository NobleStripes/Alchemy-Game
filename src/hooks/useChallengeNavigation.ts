import { useEffect, useRef, useState } from 'react'
import type { ChallengeDefinition } from '../game/content/challenges'

export function useChallengeNavigation(visible: boolean) {
  const [activeChallenge, setActiveChallenge] = useState<ChallengeDefinition | null>(null)
  const challengeSurface = useRef<HTMLDivElement>(null)
  const returnTarget = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!visible) return
    if (activeChallenge) {
      challengeSurface.current?.querySelector<HTMLButtonElement>('button')?.focus()
    } else if (returnTarget.current) {
      returnTarget.current.focus()
      returnTarget.current = null
    }
  }, [activeChallenge, visible])

  function launchChallenge(challenge: ChallengeDefinition, trigger: HTMLButtonElement) {
    returnTarget.current = trigger
    setActiveChallenge(challenge)
  }

  return { activeChallenge, challengeSurface, launchChallenge, exitChallenge: () => setActiveChallenge(null) }
}
