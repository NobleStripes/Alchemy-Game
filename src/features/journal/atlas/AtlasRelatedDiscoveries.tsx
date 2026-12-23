import type { ReactNode } from 'react'
import type { HistoricalResearchRecord } from '../../../game/content/research'
import { useGameStore } from '../../../game/state/useGameStore'
import { visibleRelationships } from './atlasSearch'
import { classificationLabels, groupRelationships } from './relationshipLabels'

export function AtlasRelatedDiscoveries({ record, discovered, citations, onSelect }: {
  record: HistoricalResearchRecord
  discovered: ReadonlySet<string>
  citations: (ids: string[]) => ReactNode
  onSelect: (elementId: string) => void
}) {
  const elementsById = useGameStore((state) => state.catalog.elementsById)
  const related = visibleRelationships(record, discovered)
  if (!related.length) return null
  return (
    <>
      <h4>Related discoveries</h4>
      <p>Connections between topics, not combination instructions. Only discovered entries appear.</p>
      {groupRelationships(related).map(([category, links]) => (
        <div key={category}>
          <h5>{category}</h5>
          <ul>
            {links.map((link) => (
              <li key={link.elementId}>
                <button
                  className="journal-element-btn"
                  type="button"
                  onClick={() => onSelect(link.elementId)}
                  aria-label={`Read history of ${elementsById.get(link.elementId)?.name}`}
                >
                  {elementsById.get(link.elementId)?.name}
                </button>
                <span className="history-indicator">{classificationLabels[link.relationship]}</span>
                <p>{link.explanation}{citations(link.sourceIds)}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  )
}
