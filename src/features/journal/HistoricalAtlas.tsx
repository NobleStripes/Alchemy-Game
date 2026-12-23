import { useImperativeHandle, useMemo, useState, type Ref } from 'react'
import { selectReadableHistories, selectUnreadHistories } from '../../game/state/selectors'
import { useGameStore } from '../../game/state/useGameStore'
import { AtlasArticle } from './atlas/AtlasArticle'
import { ArticleTools, ArticleTopLink } from './atlas/ArticleTools'
import { AtlasIndex } from './atlas/AtlasIndex'
import { createAtlasIndex, searchHistories } from './atlas/atlasSearch'
import { AtlasFilterControls } from './atlas/AtlasFilterControls'
import { atlasOptions, filterAndSort } from './atlas/atlasFilters'
import { useAtlasReading } from './atlas/useAtlasReading'
import { BibliographyBrowser } from './atlas/BibliographyBrowser'
import { ChronologyBrowser } from './atlas/ChronologyBrowser'
import { ConnectionsBrowser } from './atlas/ConnectionsBrowser'

const views = ['Encyclopedia', 'Chronology', 'Bibliography', 'Connections'] as const
const browsers = { Chronology: ChronologyBrowser, Bibliography: BibliographyBrowser, Connections: ConnectionsBrowser }

export interface HistoricalAtlasHandle {
  openEntry: (elementId: string) => void
}

export function HistoricalAtlas({ ref }: { ref?: Ref<HistoricalAtlasHandle> }) {
  const session = useGameStore((state) => state.campaignSession)
  return <AtlasSession key={session} ref={ref} />
}

function AtlasSession({ ref }: { ref?: Ref<HistoricalAtlasHandle> }) {
  const catalog = useGameStore((state) => state.catalog)
  const discoveredIds = useGameStore((state) => state.discoveredIds)
  const persistenceError = useGameStore((state) => state.persistenceError)
  const readIds = useGameStore((state) => state.readHistoricalElementIds)
  const [view, setView] = useState<typeof views[number]>('Encyclopedia')
  const [bookmarks, setBookmarks] = useState<string[]>([])
  const [size, setSize] = useState('standard')
  const [spacious, setSpacious] = useState(false)
  const [wide, setWide] = useState(false)
  const discovered = useMemo(() => new Set(discoveredIds), [discoveredIds])
  const index = useMemo(() => createAtlasIndex(catalog, discovered), [catalog, discovered])
  const options = useMemo(() => atlasOptions(index.map(({ element }) => element), catalog), [index, catalog])
  const { browse, setBrowse, selectedId, open, headingRef, recent, clearRecent, back, forward } = useAtlasReading(discovered)
  const { query, filters, sort } = browse
  const matches = useMemo(() => filterAndSort(searchHistories(query, index), catalog, filters, sort, readIds, bookmarks, recent),
    [query, index, catalog, filters, sort, readIds, bookmarks, recent])
  const selected = selectedId && discovered.has(selectedId) ? catalog.elementsById.get(selectedId) : undefined
  const readable = useGameStore(selectReadableHistories)
  const readCount = readable.length - useGameStore(selectUnreadHistories).length

  const queue = matches.filter(({ id }) => catalog.researchByElementId.has(id))
  const unread = queue.filter(({ id }) => !readIds.includes(id))
  const position = queue.findIndex(({ id }) => id === selectedId)
  const previous = queue[position - 1]
  const next = queue.slice(position + 1).find(({ id }) => !readIds.includes(id))
    ?? unread.find(({ id }) => id !== selectedId)
  const bookmarked = selected && bookmarks.includes(selected.id)

  function selectEntry(id: string, fromGuide = false) {
    if (!discovered.has(id) || !catalog.elementsById.has(id)) return
    setView('Encyclopedia')
    open(id, fromGuide)
  }
  useImperativeHandle(ref, () => ({ openEntry: (id) => selectEntry(id, true) }))

  const Browser = view === 'Encyclopedia' ? null : browsers[view]

  return (
    <section className="historical-atlas" aria-labelledby="atlas-title">
      <h1 id="atlas-title" tabIndex={-1}>Atlas</h1>
      <div className="atlas-tools" role="group" aria-label="Atlas views">
        {views.map((name) => (
          <button type="button" key={name} aria-pressed={view === name} onClick={() => setView(name)}>{name}</button>
        ))}
      </div>
      {persistenceError && <p className="save-error" role="alert">{persistenceError}</p>}
      {Browser ? <Browser discovered={discovered} onSelect={selectEntry} /> : <>
      <h2 id="encyclopedia-title">Historical Encyclopedia</h2>
      <p className="detail-desc">
        Optional historical notes, separate from formulas and hints. Browse discoveries from any age.
        Undiscovered entries stay hidden; not every discovery has researched notes yet.
      </p>
      <p className="detail-desc">Historical explanations are always free. Insight reveals recipe leads, not facts.</p>
      <p className="detail-desc">
        The four classical elements are a documented model of ancient Greek natural philosophy,
        not inventions of the game. Origins combinations are symbolic gameplay, not literal natural history.
      </p>
      <p className="atlas-discovery-count">
        {index.length} discovered encyclopedia {index.length === 1 ? 'entry' : 'entries'}.
      </p>
      <p className="detail-desc">
        Optional reading: {readCount}/{readable.length} discovered researched entries marked as read.
        Reading is never required for rewards.
      </p>
      {recent.length > 0 && (
        <details className="guide-section">
          <summary>Recently viewed</summary>
          <div className="atlas-tools">
            {recent.map((id) => discovered.has(id) && catalog.elementsById.has(id) && (
              <button key={id} type="button" onClick={() => selectEntry(id)}>Reopen {catalog.elementsById.get(id)?.name}</button>
            ))}
            <button type="button" onClick={clearRecent}>Clear recently viewed</button>
          </div>
        </details>
      )}
      <div className="atlas-browser">
        <AtlasIndex matches={matches} query={query} setQuery={(query) => setBrowse({ ...browse, query })}
          selectedId={selectedId} onSelect={selectEntry}>
          <AtlasFilterControls {...options} eras={catalog.eras} filters={filters} change={(filters) => setBrowse({ ...browse, filters })}
            sort={sort} setSort={(sort) => setBrowse({ ...browse, sort })} />
        </AtlasIndex>
        <div className="atlas-reader" data-size={size} data-spacious={spacious} data-wide={wide}>
          <div className="atlas-tools" role="group" aria-label="Reading controls">
            <button type="button" disabled={!back} onClick={back}>Back</button>
            <button type="button" disabled={!forward} onClick={forward}>Forward</button>
            <button type="button" disabled={!previous} onClick={() => selectEntry(previous.id)}>Previous entry</button>
            <button type="button" disabled={!next} onClick={() => next && selectEntry(next.id)}>Next unread entry</button>
            {selected && catalog.researchByElementId.has(selected.id) && (
              <button type="button" aria-pressed={bookmarked}
                onClick={() => setBookmarks(bookmarked ? bookmarks.filter((id) => id !== selected.id) : [...bookmarks, selected.id])}>
                {bookmarked ? 'Remove bookmark' : 'Bookmark article'}
              </button>
            )}
          </div>
          <p className="detail-desc" aria-live="polite">{unread.length} unread in results. {!next && 'No other unread entries.'}</p>
          {selected ? (
            <>
              <details className="reader-preferences guide-section">
                <summary>Reading preferences</summary>
                <div className="atlas-tools">
                  <label>Article text size
                    <select value={size} onChange={(event) => setSize(event.target.value)}>
                      <option value="standard">Standard</option>
                      <option value="large">Large</option>
                      <option value="largest">Extra large</option>
                    </select>
                  </label>
                  <label><input type="checkbox" checked={spacious} onChange={(event) => setSpacious(event.target.checked)} /> More line spacing</label>
                  <label><input type="checkbox" checked={wide} onChange={(event) => setWide(event.target.checked)} /> Wider article</label>
                </div>
              </details>
              {catalog.researchByElementId.has(selected.id) && (
                <ArticleTools key={selected.id} id={selected.id} discovered={discovered} />
              )}
              <AtlasArticle selected={selected} discovered={discovered} headingRef={headingRef} onSelect={selectEntry} />
              <ArticleTopLink />
            </>
          ) : <p className="journal-empty">Select a discovered entry to read its historical notes.</p>}
        </div>
      </div>
      </>}
    </section>
  )
}
