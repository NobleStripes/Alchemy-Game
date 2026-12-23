import type { HistoricalResearchRecord } from '../../../game/content/research'
import type { ReactNode } from 'react'
import { evidenceLabels, evidenceTypeLabels } from './atlasLabels'

function methodNote(id: string) {
  if (['adhesive', 'gouge', 'blacksmith'].includes(id)) {
    return 'Experimental reconstruction tests what could work. It cannot establish that an ancient maker used exactly that technique.'
  }
  if (id === 'lime-mortar') return 'Modern laboratory experiments test a proposed process, not the intentions of the original builders.'
  if (['spindle', 'fibre', 'loom', 'textile', 'clothing', 'bellows', 'scribe', 'arch',
    'wax-tablet', 'historical-writing', 'lathe', 'cart', 'chariot'].includes(id)) {
    return 'Iconographic evidence: a depiction records how something was represented, not necessarily how it was made or used.'
  }
}

export function AtlasEvidence({ record, passage, headingId }: {
  record: HistoricalResearchRecord
  passage: (entry: HistoricalResearchRecord['historicalOverview']) => ReactNode
  headingId?: string
}) {
  const isHistoricalModel = record.agePlacement.status === 'historical-model'
  const note = methodNote(record.elementId)
  return (
    <>
      <h4 id={headingId} tabIndex={headingId ? -1 : undefined}>{isHistoricalModel ? 'Intellectual-history evidence' : 'Archaeological context'}</h4>
      {isHistoricalModel && (
        <p>Philosophical texts attest the historical theory, not its scientific validity. Textual evidence is distinct from excavated artifacts.</p>
      )}
      {record.archaeologicalEvidence.length === 0
        ? <p>No material evidence is established in this research record.</p>
        : Object.entries(evidenceTypeLabels).map(([type, label]) => {
          const entries = record.archaeologicalEvidence.filter((entry) => entry.evidenceType === type)
          if (!entries.length) return null
          return (
            <section key={type} aria-label={label}>
              <h5>{label}</h5>
              {type === 'textual-evidence' && <p>What a text reports and what happened can differ. Consider the author's purpose and how the text reached us.</p>}
              {type === 'interpretation' && <p>These are interpretations of evidence, not direct observations of the past.</p>}
              <ul>
                {entries.map((entry, index) => (
                  <li key={index}>
                    <span className="history-indicator" data-interpretation={entry.interpretation}>
                      {evidenceLabels[entry.interpretation]}
                    </span>
                    {passage(entry)}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      {note && <p className="method-note">{note}</p>}
      {record.independentDevelopments.length > 0 && (
        <details open className="article-secondary">
          <summary><h4>Independent regional developments</h4></summary>
          <ul>
            {record.independentDevelopments.map((entry, index) => (
              <li key={index}>
                <strong>{entry.regions.join('; ')}</strong>
                {passage(entry)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  )
}
