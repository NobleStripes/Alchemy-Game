import { useId, type ReactNode } from 'react'
import type { CardStatement } from '../../game/content/schema'
import { KnowledgeCardActions, type CardActions } from './KnowledgeCardActions'
import { KnowledgeCardApplications } from './KnowledgeCardApplications'
import { KnowledgeCardCuriosity } from './KnowledgeCardCuriosity'
import { KnowledgeCardHeader } from './KnowledgeCardHeader'
import { KnowledgeCardHistory } from './KnowledgeCardHistory'
import { KnowledgeCardProcess } from './KnowledgeCardProcess'
import { KnowledgeCardSources } from './KnowledgeCardSources'
import { cardSourceIds } from './knowledgeCardSelectors'
import type { KnowledgeCardData } from './knowledgeCardTypes'
import './knowledgeCard.css'

export function KnowledgeCard({ card, onClose, onNavigate, onBack, trail, ...actions }: CardActions & {
  card: KnowledgeCardData
  onClose?: () => void
  onNavigate?: (id: string) => void
  onBack?: () => void
  trail?: ReactNode
}) {
  const titleId = useId()
  const ids = cardSourceIds(card)
  function citations(sourceIds: string[]) {
    return sourceIds.map((id) => {
      const source = card.sourcesById.get(id)
      return source ? (
        <sup key={id}>
          <a href={source.url} target="_blank" rel="noreferrer" aria-label={`Source: ${source.title}`}>[{ids.indexOf(id) + 1}]</a>
        </sup>
      ) : <small key={id}> Source unavailable ({id})</small>
    })
  }
  function passage({ text, sourceIds }: CardStatement) {
    return <p>{text}{citations(sourceIds)}</p>
  }

  return (
    <article className="knowledge-card" key={card.element.id} aria-labelledby={titleId} data-template={card.template}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && onClose) {
          event.stopPropagation()
          onClose()
        }
      }}>
      <KnowledgeCardHeader element={card.element} ageName={card.ageName} template={card.template} titleId={titleId} onClose={onClose} />
      {onBack && <button type="button" onClick={onBack}>Back to previous card</button>}
      <KnowledgeCardHistory card={card} citations={citations} passage={passage} />
      <KnowledgeCardProcess template={card.template} statements={card.process} passage={passage} />
      {card.curiosity && <KnowledgeCardCuriosity statement={card.curiosity} passage={passage} />}
      <KnowledgeCardApplications applications={card.applications} elementsById={card.elementsById}
        progress={card.progress} onNavigate={onNavigate} />
      {trail}
      <KnowledgeCardSources sourceIds={ids} sourcesById={card.sourcesById} />
      <KnowledgeCardActions card={card} {...actions} />
    </article>
  )
}