import type { ReactNode } from 'react'
import type { CardStatement } from '../../game/content/schema'
import { AtlasChronology } from '../journal/atlas/AtlasChronology'
import { AtlasEvidence } from '../journal/atlas/AtlasEvidence'
import type { KnowledgeCardData } from './knowledgeCardTypes'

export function KnowledgeCardHistory({ card, citations, passage }: {
  card: KnowledgeCardData
  citations: (sourceIds: string[]) => ReactNode
  passage: (statement: CardStatement) => ReactNode
}) {
  const { overview, highlights, significance, uncertainty, history, relatedDiscoveries, elementsById } = card
  if (!overview) return (
    <p><strong>Historical research is in progress.</strong> You can still explore this discovery's recorded formulas and known applications.</p>
  )

  return (
    <>
      <h4>Historical overview</h4>
      {passage(overview)}
      {significance && (significance.text.split(/\s+/).length > 35
        ? <details><summary>Why it mattered</summary>{passage(significance)}</details>
        : <><h4>Why it mattered</h4>{passage(significance)}</>)}
      {uncertainty.length > 0 && (
        <details open={uncertainty.map(({ text }) => text).join(' ').split(/\s+/).length <= 30}>
          <summary>Historical uncertainty</summary>
          <ul>{uncertainty.map((statement, index) => <li key={index}>{passage(statement)}</li>)}</ul>
        </details>
      )}
      {highlights.length > 0 && (
        <details>
          <summary>Highlights</summary>
          <ul>{highlights.map((statement, index) => <li key={index}>{passage(statement)}</li>)}</ul>
        </details>
      )}
      {history && (
        <details>
          <summary>Dates, geography and evidence</summary>
          <AtlasChronology record={history} citations={citations} />
          <AtlasEvidence record={history} passage={passage} />
        </details>
      )}
      {relatedDiscoveries.length > 0 && (
        <details>
          <summary>Related discoveries</summary>
          <ul>
            {relatedDiscoveries.map((link) => (
              <li key={link.elementId}>
                <strong>{elementsById.get(link.elementId)?.name ?? link.elementId}</strong>
                {' '}
                <span>
                  ({link.relationship === 'documented' ? 'Documented relationship' : 'Gameplay association'})
                </span>
                <p>{link.explanation}{citations(link.sourceIds)}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  )
}