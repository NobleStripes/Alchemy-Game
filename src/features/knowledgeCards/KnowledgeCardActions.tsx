import { BookOpen, FlaskConical } from 'lucide-react'
import type { KnowledgeCardData } from './knowledgeCardTypes'

export interface CardActions {
  onViewHistory?: (elementId: string, trigger: HTMLButtonElement) => void
  onUseOnWorktable?: (elementId: string) => void
  slotsLocked?: boolean
}

export function KnowledgeCardActions({ card, onViewHistory, onUseOnWorktable, slotsLocked }:
  CardActions & { card: KnowledgeCardData }) {
  const showHistory = card.history && onViewHistory
  if (!showHistory && !onUseOnWorktable) return null

  return (
    <footer>
      {showHistory && (
        <button type="button" onClick={(event) => onViewHistory(card.element.id, event.currentTarget)}>
          <BookOpen size={16} aria-hidden="true" /> View Full History
        </button>
      )}
      {onUseOnWorktable && (
        <button type="button" disabled={slotsLocked} onClick={() => onUseOnWorktable(card.element.id)}>
          <FlaskConical size={16} aria-hidden="true" /> Use on Worktable
        </button>
      )}
      {slotsLocked && <p>Unlock a worktable slot to use this discovery.</p>}
    </footer>
  )
}