import { useMemo, useRef, useState } from 'react'
import { selectPerformedRecipes } from '../../../game/state/selectors'
import { useGameStore } from '../../../game/state/useGameStore'
import { normalizeSearchText } from './atlasSearch'
import { accessLabels } from './atlasLabels'
import { citation, createBibliography } from './bibliography'
import './bibliography.css'

function typeLabel(type: string) {
  return type[0].toUpperCase() + type.slice(1).replaceAll('-', ' ')
}

function CopyButton({ label, text }: { label: string; text: string }) {
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Copied.')
    } catch {
      setMessage('Could not copy. Check clipboard permissions.')
    }
  }
  return (
    <span>
      <button className="journal-element-btn" type="button" disabled={!text} onClick={copy}>{label}</button>
      <span role="status">{message}</span>
    </span>
  )
}

export function BibliographyBrowser({ discovered, onSelect }: {
  discovered: ReadonlySet<string>
  onSelect: (id: string) => void
}) {
  const catalog = useGameStore((state) => state.catalog)
  const performed = useGameStore(selectPerformedRecipes)
  const entries = useMemo(() => createBibliography(catalog, discovered, performed), [catalog, discovered, performed])
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [date, setDate] = useState('')
  const [access, setAccess] = useState('')
  const [currentId, setCurrentId] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const heading = useRef<HTMLHeadingElement>(null)

  const normalized = normalizeSearchText(query)
  const terms = normalized.split(' ')
  const matches = entries.filter(({ source, verification, text }) =>
    (!type || source.sourceType === type) &&
    (!date || (source.publicationDate ?? 'unknown') === date) &&
    (!access || verification.accessLevel === access) &&
    (!query.trim() || (normalized && terms.every((word) => text.includes(word)))))
  const current = matches.find(({ source }) => source.id === currentId) ?? matches[0]
  const checked = entries.filter(({ source }) => selected.includes(source.id))
  const dates = [...new Set(entries.flatMap(({ source }) => source.publicationDate ? [source.publicationDate] : []))].sort()

  return (
    <section className="bibliography" aria-label="Bibliography">
      <p className="detail-desc">Verified references from discovered articles and performed recipes. Select sources to copy citations across searches.</p>
      <div className="bibliography-filters">
        <label className="history-search">
          Search title, author or institution
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="history-search">
          Source type
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">All types</option>
            {[...new Set(entries.map(({ source }) => source.sourceType))].sort().map((value) =>
              <option key={value} value={value}>{typeLabel(value)}</option>)}
          </select>
        </label>
        <label className="history-search">
          Publication date
          <select value={date} onChange={(event) => setDate(event.target.value)}>
            <option value="">All dates</option>
            <option value="unknown">Unknown</option>
            {dates.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="history-search">
          Access level
          <select value={access} onChange={(event) => setAccess(event.target.value)}>
            <option value="">All access levels</option>
            {Object.entries(accessLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="bibliography-actions">
        <span role="status">{matches.length} of {entries.length} sources</span>
        <CopyButton key={checked.map(({ source }) => source.id).join(',')} label={`Copy selected citations (${checked.length})`}
          text={checked.map(({ source }) => citation(source)).join('\n\n')} />
        <button className="journal-element-btn" type="button" disabled={!checked.length} onClick={() => setSelected([])}>Clear selection</button>
      </div>
      {!current ? <p className="journal-empty">{entries.length ? 'No matching sources.' : 'No verified references discovered yet.'}</p> : (
        <div className="atlas-browser">
          <aside className="atlas-sidebar" aria-label="Browse sources">
            <div className="history-index">
              {matches.map(({ source, articles }) => (
                <div key={source.id} className="bibliography-row">
                  <input type="checkbox" aria-label={`Select ${source.title}`} checked={selected.includes(source.id)}
                    onChange={(event) => setSelected(event.target.checked ? [...selected, source.id] : selected.filter((id) => id !== source.id))} />
                  <button type="button" className="journal-element-btn" data-selected={source.id === current.source.id}
                    aria-pressed={source.id === current.source.id} onClick={() => {
                      setCurrentId(source.id)
                      heading.current?.focus()
                    }}>{source.title} <small>{articles.length} discovered {articles.length === 1 ? 'article' : 'articles'}</small></button>
                </div>
              ))}
            </div>
          </aside>
          <article className="history-entry" aria-labelledby="source-title">
            <h3 id="source-title" tabIndex={-1} ref={heading}>{current.source.title}</h3>
            <p>Authors: {current.source.authors.join('; ') || 'Not recorded'}</p>
            <p>Institution: {current.source.institution}</p>
            <p>{typeLabel(current.source.sourceType)} · Publication date: {current.source.publicationDate ?? 'Unknown'}</p>
            <p>Source URL: <a href={current.source.url} target="_blank" rel="noreferrer">{current.source.url}</a></p>
            <div className="bibliography-actions" key={current.source.id}>
              <CopyButton label="Copy URL" text={current.source.url} />
              <CopyButton label="Copy citation" text={citation(current.source)} />
              <CopyButton label="Copy Markdown" text={citation(current.source, true)} />
            </div>
            <h4>Verification and limitations</h4>
            <p>Verified {current.verification.checkedOn} · {accessLabels[current.verification.accessLevel]}</p>
            <p>Consulted URL: <a href={current.verification.accessedUrl} target="_blank" rel="noreferrer">{current.verification.accessedUrl}</a></p>
            <p>Locator and limitations: {current.verification.locator}</p>
            <h4>Discovered articles ({current.articles.length})</h4>
            <div className="bibliography-actions">
              {current.articles.map(({ id, name }) => (
                <button className="journal-element-btn" key={id} type="button" onClick={() => onSelect(id)}>{name}</button>
              ))}
            </div>
            <h4>Performed recipes ({current.recipes.length})</h4>
            {!!current.recipes.length && <p>References support the background, not the exact formula. Choose a recipe to open its result.</p>}
            <div className="bibliography-actions">
              {current.recipes.map(({ id, inputs, result }) => (
                <button className="journal-element-btn" key={id} type="button" onClick={() => onSelect(result)}>
                  {inputs.map((input) => catalog.elementsById.get(input)!.name).join(' + ')} → {catalog.elementsById.get(result)!.name}
                </button>
              ))}
            </div>
          </article>
        </div>
      )}
    </section>
  )
}
