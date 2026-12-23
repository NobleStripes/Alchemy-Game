import { useState } from 'react'
import type { RuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { emptyFilters, sortLabels, type Filters, type Sort } from './atlasFilters'

export function AtlasFilterControls({ filters, change, sort, setSort, eras, categories, regions }: {
  filters: Filters
  change: (filters: Filters) => void
  sort: Sort
  setSort: (sort: Sort) => void
  eras: RuntimeCatalog['eras']
  categories: string[]
  regions: string[]
}) {
  const count = Object.values(filters).filter(Boolean).length
  const [expanded, setExpanded] = useState(false)
  function field(key: Exclude<keyof Filters, 'bookmarked'>, label: string, options: string[][]) {
    return (
      <label>{label}
        <select value={filters[key]} onChange={(event) => change({ ...filters, [key]: event.target.value })}>
          <option value="">All</option>
          {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>
    )
  }
  return (
    <div className="atlas-filters">
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>Filters ({count})</button>
      {expanded && <div>
        {field('age', 'Gameplay age', eras.map(({ id, name }) => [id, name]))}
        {field('category', 'Category', categories.map((name) => [name, name]))}
        {field('region', 'Region', regions.map((name) => [name, name]))}
        {field('evidence', 'Evidence', [['attested', 'Documented'], ['hypothesis', 'Hypothesis'], ['disputed', 'Disputed']])}
        {field('chronology', 'Chronology', [['dated', 'Dated'], ['undated', 'Undated'], ['none', 'No chronology']])}
        {field('reading', 'Reading status', [['read', 'Read'], ['unread', 'Unread']])}
        {field('research', 'Research status', [['researched', 'Researched'], ['awaiting', 'Awaiting research']])}
        <label><input type="checkbox" checked={filters.bookmarked}
          onChange={(event) => change({ ...filters, bookmarked: event.target.checked })} /> Bookmarked articles</label>
        <button type="button" disabled={!count} onClick={() => change(emptyFilters)}>Clear all filters</button>
      </div>}
      <label>Sort articles
        <select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
          {Object.entries(sortLabels).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>
    </div>
  )
}
