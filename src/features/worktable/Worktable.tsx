import { useDroppable } from '@dnd-kit/core'
import { FirstMix } from './FirstMix'
import { useRef, useState } from 'react'
import { DiscoveryDialog } from '../knowledgeCards/DiscoveryDialog'
import { CopyPlus, FlaskConical, Lock, LockOpen, Sparkles, Trash2, X } from 'lucide-react'
import { selectPairFeedback } from '../../game/state/experimentHistory'
import { useGameStore } from '../../game/state/useGameStore'
import { ElementIcon } from '../../components/ElementIcon'

interface TableSlotProps {
  name: 'first' | 'second'
  elementId: string | null
  canRepeat: boolean
}

function TableSlot({ name, elementId, canRepeat }: TableSlotProps) {
  const { elementsById } = useGameStore((state) => state.catalog)
  const element = elementId ? elementsById.get(elementId) : null
  const clearSlot = useGameStore((state) => state.clearSlot)
  const placeElement = useGameStore((state) => state.placeElement)
  const locked = useGameStore((state) => state[`${name}SlotLocked`])
  const toggleSlotLock = useGameStore((state) => state.toggleSlotLock)
  const { isOver, setNodeRef } = useDroppable({ id: `slot-${name}`, disabled: locked })
  const LockIcon = locked ? Lock : LockOpen

  return (
    <div
      ref={setNodeRef}
      className="table-slot"
      data-filled={Boolean(element)}
      data-locked={locked}
      data-over={isOver}
    >
      {element ? (
        <>
          <span
            className="slot-sigil"
            data-category={element.category}
            aria-hidden="true"
          >
            <ElementIcon element={element} />
          </span>
          <strong className="slot-name">{element.name}</strong>
          <span className="slot-cat">{element.category}</span>
          <button
            type="button"
            className="icon-button lock-slot"
            aria-pressed={locked}
            aria-label={`Lock ${element.name} in ${name} slot`}
            title={locked ? 'Unlock ingredient' : 'Keep ingredient after mixing'}
            onClick={() => toggleSlotLock(name)}
          >
            <LockIcon size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button clear-slot"
            onClick={() => clearSlot(name)}
            aria-label={`Remove ${element.name}`}
            title={`Remove ${element.name}`}
          >
            <X size={16} />
          </button>
          {canRepeat && (
            <button
              type="button"
              className="repeat-element"
              onClick={() =>
                placeElement(name === 'first' ? 'second' : 'first', element.id)
              }
              aria-label={`Use ${element.name} again`}
            >
              <CopyPlus size={14} aria-hidden="true" />
              Use again
            </button>
          )}
        </>
      ) : (
        <div className="empty-slot-content">
          <span className="empty-sigil" aria-hidden="true">
            ?
          </span>
          <span className="empty-text">Empty vessel</span>
          <small className="empty-hint">Choose an element</small>
        </div>
      )}
    </div>
  )
}

export function Worktable({ onViewHistory }: {
  onViewHistory?: (id: string, trigger: HTMLButtonElement) => void
} = {}) {
  const reopen = useRef<HTMLButtonElement>(null)
  const [cardOpen, setCardOpen] = useState(false)
  const { elementsById } = useGameStore((state) => state.catalog)
  const firstSlotId = useGameStore((state) => state.firstSlotId)
  const secondSlotId = useGameStore((state) => state.secondSlotId)
  const lastAttempt = useGameStore((state) => state.lastAttempt)
  const transmute = useGameStore((state) => state.transmute)
  const clearAllSlots = useGameStore((state) => state.clearAllSlots)
  const bothLocked = useGameStore((state) => state.firstSlotLocked && state.secondSlotLocked)
  const feedback = useGameStore(selectPairFeedback)
  const [showFeedback, setShowFeedback] = useState(true)
  const result = lastAttempt?.resultId
    ? elementsById.get(lastAttempt.resultId)
    : null

  const isReady = Boolean(firstSlotId && secondSlotId)
  const hasAnyElement = Boolean(firstSlotId || secondSlotId)

  return (
    <main className="worktable" aria-labelledby="worktable-title">
      <div className="mix-heading">
        <span className="mix-kicker">
          <FlaskConical size={14} aria-hidden="true" />
          Experiment table
        </span>
        <h1 id="worktable-title" tabIndex={-1}>What will you make?</h1>
        <FirstMix />
      </div>

      <div className="transmutation-circle" data-ready={isReady}>
        <span className="mix-step" aria-hidden="true">1 · Choose</span>

        <div className="slot-row">
          <TableSlot
            name="first"
            elementId={firstSlotId}
            canRepeat={Boolean(firstSlotId && !secondSlotId)}
          />
          <div className="combine-mark-wrap">
            <span className="combine-mark" aria-hidden="true">+</span>
          </div>
          <TableSlot
            name="second"
            elementId={secondSlotId}
            canRepeat={Boolean(secondSlotId && !firstSlotId)}
          />
        </div>

        <div className="pair-status" role="status">
          {bothLocked && <span>Both locked. Unlock a slot to replace it.</span>}
          {showFeedback && feedback && <strong>{feedback}</strong>}
        </div>
        <div className="altar-actions">
          <button
            type="button"
            className="transmute-button"
            data-ready={isReady}
            onClick={() => {
              const previous = useGameStore.getState().lastAttempt
              transmute()
              const next = useGameStore.getState().lastAttempt
              setCardOpen(next !== previous && next?.kind === 'discovery' && Boolean(next.resultId))
            }}
            aria-label="Combine"
          >
            <Sparkles size={18} aria-hidden="true" />
            <span>Mix it!</span>
          </button>

          {hasAnyElement && (
            <button
              type="button"
              className="clear-table-btn"
              onClick={clearAllSlots}
              aria-label="Clear table"
              title="Clear both slots"
            >
              <Trash2 size={16} aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <label className="pair-preference">
        <input type="checkbox" checked={showFeedback} onChange={(event) => setShowFeedback(event.target.checked)} />
        Show previous attempts
      </label>
      <div
        className="attempt-result"
        data-kind={lastAttempt?.kind ?? 'idle'}
        aria-live="polite"
      >
        {lastAttempt ? (
          <>
            {result && (
              <span
                className="result-sigil"
                data-category={result.category}
                aria-hidden="true"
              >
                <ElementIcon element={result} />
              </span>
            )}
            <div className="attempt-copy">
              <strong>{lastAttempt.title}</strong>
              <p>{lastAttempt.detail}</p>
              {lastAttempt.unlockedEra && (
                <p className="era-unlocked">
                  ✨ {lastAttempt.unlockedEra.name} unlocked!
                  {` ${lastAttempt.unlockedEra.newUseCount} previously discovered ingredients have new uses.`}
                  {lastAttempt.unlockedEra.grantNames.length > 0 &&
                    ` ${lastAttempt.unlockedEra.grantNames.join(', ')} added to the Atlas.`}
                </p>
              )}
              {Boolean(lastAttempt.insightEarned) && (
                <p className="insight-earned">
                  +{lastAttempt.insightEarned} Insight earned.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="circle-quiet">
            <span aria-hidden="true">✨</span>
            <p>Your next discovery will appear here.</p>
          </div>
        )}
      </div>
      {result && lastAttempt?.kind !== 'failure' && (
        <>
          <button type="button" className="discovery-reopen" ref={reopen}
            aria-haspopup="dialog" aria-label={`Open Knowledge Card for ${result.name}`}
            onClick={() => setCardOpen(true)}>
            Knowledge Card · {result.name}
          </button>
          {cardOpen && (
            <DiscoveryDialog key={result.id} resultId={result.id} onClose={() => setCardOpen(false)}
              onHistory={onViewHistory ? (id) => {
                setCardOpen(false)
                if (reopen.current) onViewHistory(id, reopen.current)
              } : undefined}
            />
          )}
        </>
      )}
    </main>
  )
}