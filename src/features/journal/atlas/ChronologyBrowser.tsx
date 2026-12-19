import { useGameStore } from '../../../game/state/useGameStore'
import { dateLabels } from './atlasLabels'
import { evidenceOrder } from './chronology'
import './chronology.css'

export function ChronologyBrowser({ discovered, onSelect }: {
  discovered: ReadonlySet<string>
  onSelect: (id: string) => void
}) {
  const catalog = useGameStore((state) => state.catalog)
  const entries = catalog.elements.flatMap(({ id, name }) => {
    if (!discovered.has(id)) return []
    const dates = catalog.researchByElementId.get(id)?.approximateDates ?? []
    return dates.map((date, index) => ({ id, name, date, index, order: evidenceOrder(date) }))
  })
  const groups = [
    {
      title: 'Dated evidence',
      rows: entries.filter((row) => row.order !== undefined)
        .sort((a, b) => a.order! - b.order! || a.name.localeCompare(b.name)),
    },
    {
      title: 'Periods without a numerical date',
      rows: entries.filter(({ order, date }) => order === undefined && date.dateType !== 'undated'),
    },
    {
      title: 'Undated',
      rows: entries.filter(({ date }) => date.dateType === 'undated'),
    },
  ]
  return (
    <section className="atlas-chronology" aria-labelledby="chronology-title">
      <h3 id="chronology-title">Chronology</h3>
      <p>
        Dates describe regional evidence, not universal invention dates. The order is approximate:
        ranges use their older end, and minimum ages do not establish which event happened first.
        Open an article for sources.
      </p>
      <p>
        BCE means Before the Common Era; CE means Common Era. BP means before 1950.
        Ages in years are compared roughly against that same baseline. “c.” means approximately.
      </p>
      {!entries.length && <p className="journal-empty">No chronology notes for your discoveries yet.</p>}
      {groups.map(({ title, rows }) => rows.length > 0 && (
        <section key={title} aria-label={title}>
          <h4>{title}</h4>
          <ul>
            {rows.map(({ id, name, date, index }) => (
              <li key={`${id}:${index}`}>
                <div>
                  <strong>{date.dateRange}</strong>
                  <span className="history-indicator">{dateLabels[date.dateType]}</span>
                  <button
                    className="journal-element-btn"
                    type="button"
                    onClick={() => onSelect(id)}
                    aria-label={`Open historical entry for ${name}: ${date.dateRange}`}
                  >
                    {name}
                  </button>
                </div>
                <div>
                  {date.regions.length > 0 && <strong>{date.regions.join('; ')}</strong>}
                  <p>{date.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
