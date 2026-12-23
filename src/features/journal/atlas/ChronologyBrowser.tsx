import { useMemo, useState } from 'react'
import { useGameStore } from '../../../game/state/useGameStore'
import { SourceReference } from '../SourceReference'
import { regionKey } from './atlasFilters'
import { dateLabels, evidenceLabels } from './atlasLabels'
import { formatBounds, periodFor, yearDistance } from './chronology'
import './chronology.css'

export function ChronologyBrowser({ discovered, onSelect }: {
  discovered: ReadonlySet<string>
  onSelect: (id: string) => void
}) {
  const catalog = useGameStore((state) => state.catalog)
  const [order, setOrder] = useState('oldest')
  const [age, setAge] = useState('')
  const [region, setRegion] = useState('')
  const [evidence, setEvidence] = useState('')
  const [type, setType] = useState('')
  const entries = useMemo(() => catalog.elements.flatMap(({ id, name, era }) => {
    const record = discovered.has(id) && catalog.researchByElementId.get(id)
    if (!record) return []
    const interpretations = [...new Set(record.archaeologicalEvidence.map((item) => item.interpretation))]
    return record.approximateDates.map((date, index) => ({ id, name, era, date, index, interpretations }))
  }), [catalog, discovered])
  const regions = [...new Set(entries.flatMap(({ date }) => date.regions.map(regionKey)))].sort()
  const matches = entries.filter(({ era, date, interpretations }) =>
    (!age || age === era) && (!region || date.regions.some((label) => regionKey(label) === region)) &&
    (!type || type === date.dateType) && (!evidence || interpretations.some((item) => item === evidence)))
  const ordered = matches.flatMap((entry) => entry.date.bounds
    ? [{ ...entry, year: entry.date.bounds.startYear }] : [])
    .sort((a, b) => yearDistance(b.year, a.year) * (order === 'oldest' ? 1 : -1) || a.name.localeCompare(b.name))
  const groups = new Map<string, typeof entries>()
  for (const row of ordered) {
    const period = periodFor(row.year)
    const rows = groups.get(period)
    if (rows) rows.push(row)
    else groups.set(period, [row])
  }
  groups.set('Awaiting structured dating', matches.filter(({ date }) => !date.bounds && date.dateType !== 'undated'))
  groups.set('Undated', matches.filter(({ date }) => date.dateType === 'undated'))

  return (
    <section className="atlas-chronology" aria-labelledby="chronology-title">
      <h3 id="chronology-title">Chronology</h3>
      <p>Periods group overlapping evidence by start year, not by gameplay age. Earliest surviving evidence is not
        an invention date, and a regional find does not establish global adoption.</p>
      <p>BCE means Before the Common Era; CE means Common Era. There is no year zero.
        Evidence classifications apply to the article, not necessarily to each date.</p>
      <div className="atlas-filters chronology-controls">
        <label>Order
          <select value={order} onChange={(event) => setOrder(event.target.value)}>
            <option value="oldest">Oldest first</option>
            <option value="newest">Newest first</option>
          </select>
        </label>
        <label>Gameplay age
          <select value={age} onChange={(event) => setAge(event.target.value)}>
            <option value="">All ages</option>
            {catalog.eras.map((era) => <option key={era.id} value={era.id}>{era.name}</option>)}
          </select>
        </label>
        <label>Region
          <select value={region} onChange={(event) => setRegion(event.target.value)}>
            <option value="">All regions</option>
            {regions.map((label) => <option key={label}>{label}</option>)}
          </select>
        </label>
        <label>Article evidence
          <select value={evidence} onChange={(event) => setEvidence(event.target.value)}>
            <option value="">All evidence</option>
            {Object.entries(evidenceLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label>Date type
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All types</option>
            {Object.entries(dateLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      <p role="status">{!entries.length ? 'No chronology notes for your discoveries yet.' : `${matches.length} matching chronology entries.`}</p>
      {[...groups].map(([title, rows]) => rows.length > 0 && (
        <section key={title} aria-label={title}>
          <h4>{title}</h4>
          <ul>
            {rows.map(({ id, name, date, index, interpretations }) => (
              <li key={`${id}:${index}`}>
                <div>
                  <strong>{date.dateRange}</strong>
                  {date.bounds && <p>{formatBounds(date.bounds)}</p>}
                  <span className="history-indicator">{dateLabels[date.dateType]}</span>
                  <button className="journal-element-btn" type="button" onClick={() => onSelect(id)}
                    aria-label={`Open historical entry for ${name}: ${date.dateRange}`}>
                    {name}
                  </button>
                </div>
                <div>
                  {date.regions.length > 0 && <strong>{date.regions.join('; ')}</strong>}
                  <p>{date.note}</p>
                  {interpretations.length > 0 && <p>Article: {interpretations.map((key) => evidenceLabels[key]).join(', ')}</p>}
                  {date.sourceIds.length > 0 && (
                    <details className="history-sources">
                      <summary>Sources ({date.sourceIds.length})</summary>
                      {date.sourceIds.map((sourceId) => {
                        const source = catalog.sourcesById.get(sourceId)
                        return source?.verification.status === 'verified' && (
                          <div key={sourceId}><SourceReference source={source} /></div>
                        )
                      })}
                    </details>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
