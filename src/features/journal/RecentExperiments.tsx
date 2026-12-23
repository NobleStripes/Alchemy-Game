import { useState, type ReactNode } from 'react'
import type { ElementDefinition } from '../../game/domain/types'
import type { ExperimentEntry } from '../../game/state/persistence'
import { useGameStore } from '../../game/state/useGameStore'
import { experimentRows, type ExperimentFilters } from './experimentRows'
import './recentExperiments.css'

interface RecentExperimentsProps {
  prepareButton: (inputs: [string, string], requiredEraId?: string) => ReactNode
  onInspect: (id: string) => void
  onViewHistory?: (elementId: string, trigger: HTMLButtonElement) => void
}

const defaults: ExperimentFilters = {
  outcome: 'all', ingredient: '', search: '', order: 'newest', grouped: false,
}

export function RecentExperiments(props: RecentExperimentsProps) {
  const history = useGameStore((state) => state.experimentHistory)
  return (
    <details className="guide-section experiment-section">
      <summary>Recent Experiments</summary>
      {history.length ? <ExperimentList {...props} history={history} /> : <p className="journal-empty">No experiments recorded yet.</p>}
    </details>
  )
}

function ExperimentList({ history, prepareButton, onInspect, onViewHistory }: RecentExperimentsProps & { history: ExperimentEntry[] }) {
  const catalog = useGameStore((state) => state.catalog)
  const unlocked = useGameStore((state) => state.unlockedEraIds)
  const discoveries = new Set(useGameStore((state) => state.discoveredIds))
  const [filters, setFilters] = useState(defaults)
  const inputIds = new Set(history.flatMap((entry) => entry.inputs))
  const ingredients = catalog.elements.filter(({ id }) => inputIds.has(id) && discoveries.has(id))
    .sort((a, b) => a.name.localeCompare(b.name))
  const ingredient = ingredients.some(({ id }) => id === filters.ingredient) ? filters.ingredient : ''
  const rows = experimentRows(history, catalog, discoveries, unlocked, { ...filters, ingredient })

  function inspect(element: ElementDefinition) {
    return (
      <button type="button" className="experiment-inspect" aria-label={`Inspect ${element.name} from experiment`}
        onClick={() => onInspect(element.id)}>
        {element.name}
      </button>
    )
  }

  return (
    <>
      <div className="experiment-controls">
        <label>Search experiments
          <input type="search" placeholder="Ingredient or result" value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
        </label>
        <label>Outcome
          <select value={filters.outcome}
            onChange={(event) => setFilters({ ...filters, outcome: event.target.value as ExperimentFilters['outcome'] })}>
            <option value="all">All experiments</option>
            <option value="discovery">New discoveries</option>
            <option value="known">Known formulas</option>
            <option value="no-reaction">No reaction</option>
            <option value="locked">Age-locked combinations</option>
            <option value="retry">Ready to retry</option>
          </select>
        </label>
        <label>Ingredient
          <select value={ingredient} onChange={(event) => setFilters({ ...filters, ingredient: event.target.value })}>
            <option value="">All ingredients</option>
            {ingredients.map((element) => <option key={element.id} value={element.id}>{element.name}</option>)}
          </select>
        </label>
        <label>Experiment order
          <select value={filters.order}
            onChange={(event) => setFilters({ ...filters, order: event.target.value as ExperimentFilters['order'] })}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <label className="experiment-group">
          <input type="checkbox" checked={filters.grouped}
            onChange={(event) => setFilters({ ...filters, grouped: event.target.checked })} />
          Group repeated pairs
        </label>
      </div>
      <p className="experiment-count" role="status">
        {rows.length ? `${filters.grouped ? 'Pairs' : 'Experiments'} shown: ${rows.length}` : 'No matching experiments.'}
      </p>
      {!rows.length && <button type="button" className="journal-element-btn" onClick={() => setFilters(defaults)}>Reset experiment filters</button>}
      <ol className="experiment-list" aria-label="Experiment results">
        {rows.map(({ entry, first, second, result, retry, count }) => {
          const requiredEra = entry.outcome === 'locked' ? entry.lockedEraId : undefined
          return (
            <li key={entry.id} className="experiment-row" data-outcome={entry.outcome}>
              <div>
                <span className="experiment-pair">{inspect(first)} + {inspect(second)}</span>
                <span className="experiment-outcome">
                  {entry.outcome === 'no-reaction' ? 'No reaction'
                    : entry.outcome === 'locked'
                      ? retry ? 'Ready to retry' : `Requires ${catalog.eras.find((era) => era.id === requiredEra)?.name ?? 'a later age'}`
                      : <>{entry.outcome === 'discovery' ? 'Discovery: ' : 'Known: '}{result ? inspect(result) : 'element'}</>}
                </span>
                {count > 1 && <small>{count} attempts · {filters.order === 'newest' ? 'latest' : 'earliest'} shown</small>}
                {result && onViewHistory && (
                  <button type="button" className="journal-element-btn"
                    onClick={(event) => onViewHistory(result.id, event.currentTarget)}>
                    Open Atlas for {result.name}
                  </button>
                )}
              </div>
              {prepareButton(entry.inputs, requiredEra)}
            </li>
          )
        })}
      </ol>
    </>
  )
}
