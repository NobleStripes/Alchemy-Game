import type { HistoricalResearchRecord } from '../../../game/content/research'
import type { ReactNode } from 'react'
import { evidenceLabels } from './atlasLabels'

export function AtlasEvidence({ record, passage }: {
  record: HistoricalResearchRecord
  passage: (entry: HistoricalResearchRecord['historicalOverview']) => ReactNode
}) {
  const isHistoricalModel = record.agePlacement.status === 'historical-model'
  return (
    <>
      <h4>{isHistoricalModel ? 'Intellectual-history evidence' : 'Archaeological context'}</h4>
      {isHistoricalModel && (
        <p>Philosophical texts attest the historical theory, not its scientific validity. Textual evidence is distinct from excavated artifacts.</p>
      )}
      {record.archaeologicalEvidence.length === 0
        ? <p>No material evidence is established in this research record.</p>
        : (
          <ul>
            {record.archaeologicalEvidence.map((entry, index) => (
              <li key={index}>
                <span className="history-indicator" data-interpretation={entry.interpretation}>
                  {evidenceLabels[entry.interpretation]} · {entry.evidenceType}
                </span>
                {passage(entry)}
              </li>
            ))}
          </ul>
        )}
      {record.independentDevelopments.length > 0 && (
        <>
          <h4>Independent regional developments</h4>
          <ul>
            {record.independentDevelopments.map((entry, index) => (
              <li key={index}>
                <strong>{entry.regions.join('; ')}</strong>
                {passage(entry)}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
