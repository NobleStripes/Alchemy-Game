import type { HistoricalResearchRecord } from '../../../game/content/research'
import type { ReactNode } from 'react'
import { dateLabels } from './atlasLabels'

export function AtlasChronology({ record, citations, headingId }: {
  record: HistoricalResearchRecord
  citations: (ids: string[]) => ReactNode
  headingId?: string
}) {
  return (
    <>
      <h4 id={headingId} tabIndex={headingId ? -1 : undefined}>Historical dates and geography</h4>
      {record.associatedRegions.length > 0
        ? <p>Regions: {record.associatedRegions.join('; ')}.</p>
        : <p>No geographical associations are recorded for this entry.</p>}
      {record.approximateDates.length > 0 ? (
        <>
          <p>BCE means Before the Common Era; CE means Common Era. “c.” means approximately.</p>
          <p>Dates describe particular evidence or regional histories, not universal invention dates.</p>
          <ul>
            {record.approximateDates.map((entry, index) => (
              <li key={index}>
                <strong>{entry.dateRange}</strong>
                <span className="history-indicator">{dateLabels[entry.dateType]}</span>
                {entry.regions.length > 0 && <p>{entry.regions.join('; ')}</p>}
                <p>{entry.note}{citations(entry.sourceIds)}</p>
              </li>
            ))}
          </ul>
        </>
      ) : <p>No sourced dates are recorded for this entry.</p>}
    </>
  )
}
