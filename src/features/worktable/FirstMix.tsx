import { useState } from 'react'
import { useGameStore } from '../../game/state/useGameStore'
import { dismissFirstMix, firstMixStep, offerFirstMix } from './firstMixSteps'

export function FirstMix() {
  const first = useGameStore((state) => state.firstSlotId)
  const second = useGameStore((state) => state.secondSlotId)
  const attempt = useGameStore((state) => state.lastAttempt)
  const elements = useGameStore((state) => state.catalog.elementsById)
  const played = useGameStore((state) => state.discoveredRecipeIds.length > 0)
  const [open, setOpen] = useState(() => !played && offerFirstMix())
  const [baseline, setBaseline] = useState(attempt)
  const success = attempt !== baseline && attempt?.kind !== 'failure' && attempt?.resultId
    ? elements.get(attempt.resultId)?.name
    : undefined
  const step = firstMixStep(first, second, success)

  function toggle() {
    if (open) dismissFirstMix()
    else setBaseline(attempt)
    setOpen(!open)
  }

  return (
    <div className="first-mix" data-open={open}>
      {open && (
        <div aria-live="polite" aria-atomic="true">
          <strong>{step.title}</strong>
          <div className="first-mix-text">{step.text}</div>
        </div>
      )}
      <button type="button" onClick={toggle}>
        {open ? (success ? 'Finish walkthrough' : 'Skip walkthrough') : 'Start walkthrough'}
      </button>
    </div>
  )
}
