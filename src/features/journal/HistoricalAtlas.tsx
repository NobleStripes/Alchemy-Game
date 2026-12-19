import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react'
import { selectReadableHistories, selectUnreadHistories } from '../../game/state/selectors'
import { useGameStore } from '../../game/state/useGameStore'
import { AtlasArticle } from './atlas/AtlasArticle'
import { AtlasIndex } from './atlas/AtlasIndex'
import { createAtlasIndex, searchHistories } from './atlas/atlasSearch'

export interface HistoricalAtlasHandle {
  openEntry: (elementId: string) => void
}

export function HistoricalAtlas({ ref }: { ref?: Ref<HistoricalAtlasHandle> }) {
  const catalog = useGameStore((state) => state.catalog)
  const discoveredIds = useGameStore((state) => state.discoveredIds)
  const persistenceError = useGameStore((state) => state.persistenceError)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  useImperativeHandle(ref, () => ({
    openEntry(elementId) {
      setQuery('')
      setSelectedId(elementId)
    },
  }), [])
  const discovered = useMemo(() => new Set(discoveredIds), [discoveredIds])
  const index = useMemo(() => createAtlasIndex(catalog, discovered), [catalog, discovered])
  const matches = useMemo(() => searchHistories(query, index), [query, index])
  const selected = selectedId && discovered.has(selectedId) ? catalog.elementsById.get(selectedId) : undefined
  const readable = useGameStore(selectReadableHistories)
  const readCount = readable.length - useGameStore(selectUnreadHistories).length

  function selectEntry(id: string) {
    setSelectedId(id)
    if (id === selectedId) headingRef.current?.focus()
  }

  useEffect(() => {
    if (selected) headingRef.current?.focus()
  }, [selected])

  return (
    <section className="historical-atlas" aria-labelledby="encyclopedia-title">
      <h1 id="atlas-title" tabIndex={-1}>Atlas</h1>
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
      {persistenceError && <p className="save-error" role="alert">{persistenceError}</p>}
      <div className="atlas-browser">
        <AtlasIndex matches={matches} query={query} setQuery={setQuery} selectedId={selectedId} onSelect={selectEntry} />
        {selected ? (
          <AtlasArticle selected={selected} discovered={discovered} headingRef={headingRef} onSelect={selectEntry} />
        ) : <p className="journal-empty">Select a discovered entry to read its historical notes.</p>}
      </div>
    </section>
  )
}
