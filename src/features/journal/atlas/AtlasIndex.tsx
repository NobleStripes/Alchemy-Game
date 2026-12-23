import type { ReactNode } from 'react'
import type { ElementDefinition } from '../../../game/domain/types'
import { useGameStore } from '../../../game/state/useGameStore'

export function AtlasIndex({ matches, query, setQuery, selectedId, onSelect, children }: {
  children: ReactNode
  matches: readonly ElementDefinition[]
  query: string
  setQuery: (query: string) => void
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const readHistoricalElementIds = useGameStore((state) => state.readHistoricalElementIds)
  return (
    <aside className="atlas-sidebar" aria-labelledby="atlas-browse-title">
      <h3 id="atlas-browse-title">Browse discoveries</h3>
      {children}
      <label className="history-search">
        Search discovered historical entries
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-describedby="history-search-help"
        />
      </label>
      <p id="history-search-help" className="detail-desc">
        Search names, historical topics, regions, dates, or cited sources. Every search word must match.
        Capitalization and accents do not matter.
        Only discovered entries and their visible research are searched.
      </p>
      <p className="detail-desc" role="status" aria-live="polite" aria-atomic="true">
        {matches.length} discovered {matches.length === 1 ? 'entry' : 'entries'} found.
      </p>
      <nav className="history-index" aria-label="Discovered historical entries">
        {matches.map((element) => (
          <button
            className="journal-element-btn"
            type="button"
            key={element.id}
            aria-label={`Open historical entry for ${element.name}${readHistoricalElementIds.includes(element.id) ? ' (read)' : ''}`}
            aria-pressed={selectedId === element.id}
            data-selected={selectedId === element.id}
              onClick={() => onSelect(element.id)}
          >
            {element.name}
            {readHistoricalElementIds.includes(element.id) && <span className="history-read-tag">Read</span>}
          </button>
        ))}
        {matches.length === 0 && <p className="journal-empty">No matching discovered entries.</p>}
      </nav>
    </aside>
  )
}
