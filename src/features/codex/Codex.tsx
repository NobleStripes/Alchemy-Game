import { useDndContext, useDraggable } from '@dnd-kit/core'
import { ArrowUpDown, ChevronDown, EyeOff, Layers, Search, Star, X } from 'lucide-react'
import { useDeferredValue, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { ElementCategory } from '../../game/domain/types'
import { getNewUseIds } from '../../game/engine/newUses'
import {
  selectDiscoveredElements, selectEraProgress, selectFavoriteElements,
  selectTerminalElements, selectTemporarilyExhaustedElements,
} from '../../game/state/selectors'
import { useGameStore } from '../../game/state/useGameStore'
import { ElementIcon } from '../../components/ElementIcon'
import { createTileGesture } from './tileGesture'

function EraShelf({ eraId, children }: { eraId: string; children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    const node = ref.current
    return () => {
      if (node?.contains(document.activeElement) && !node.closest('[hidden]')) {
        document.getElementById('codex-title')?.focus()
      }
    }
  }, [])
  return <section ref={ref} className="era-shelf" aria-labelledby={`shelf-header-${eraId}`}>{children}</section>
}

interface ElementTileProps {
  elementId: string
  onSelected: (id: string) => void
  status?: 'Terminal' | 'Exhausted for now' | 'New Uses'
}

const statusHelp = {
  Terminal: 'No authored recipes use this element as an ingredient. You can still select it and read its history.',
  'Exhausted for now': 'All outgoing formulas in unlocked ages have been performed. Another age may expose new uses.',
  'New Uses': 'An unlocked age has new applications for this ingredient. Select to acknowledge.',
}

function ElementTile({ elementId, onSelected, status }: ElementTileProps) {
  const { elementsById } = useGameStore((state) => state.catalog)
  const element = elementsById.get(elementId)
  const elementEra = element?.era
  const firstSlotId = useGameStore((state) => state.firstSlotId)
  const secondSlotId = useGameStore((state) => state.secondSlotId)
  const favoriteIds = useGameStore((state) => state.favoriteIds)
  const toggleFavorite = useGameStore((state) => state.toggleFavorite)
  const { attributes, listeners, setNodeRef, isDragging } =
    useDraggable({ id: `element/${elementId}` })
  const [gesture] = useState(createTileGesture)
  const tileRef = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    const node = tileRef.current
    return () => {
      if (!node?.contains(document.activeElement) || node.closest('[hidden]')) return
      const header = document.getElementById(`shelf-header-${elementEra}`)
      if (header?.isConnected) header.focus()
      else document.getElementById('codex-title')?.focus()
    }
  }, [elementEra])

  if (!element) return null
  const isFavorite = favoriteIds.includes(element.id)
  const slotLabel =
    firstSlotId === element.id
      ? 'Slot 1'
      : secondSlotId === element.id
        ? 'Slot 2'
        : null

  function handleFavoriteClick(e: MouseEvent) {
    e.stopPropagation()
    toggleFavorite(elementId)
  }

  return (
    <div
      ref={(node) => { tileRef.current = node; setNodeRef(node) }}
      className="element-tile"
      aria-label={element.name}
      data-selected={Boolean(slotLabel)}
      data-category={element.category}
      data-dragging={isDragging}
      data-status={status}
      onClick={() => onSelected(element.id)}
      {...listeners}
      {...attributes}
      {...gesture}
      onPointerDown={(event) => {
        if (event.pointerType !== 'touch' && !(event.target as Element).closest('button')) {
          listeners?.onPointerDown?.(event)
        }
      }}
      aria-describedby={[attributes['aria-describedby'], status ? `element-status-${element.id}` : ''].filter(Boolean).join(' ')}
      aria-pressed={Boolean(slotLabel)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return
        if (event.key === 'Enter' && !isDragging) {
          event.preventDefault()
          onSelected(element.id)
        } else {
          listeners?.onKeyDown?.(event)
        }
      }}
    >
      <span className="element-sigil" data-category={element.category} aria-hidden="true">
        <ElementIcon element={element} />
      </span>
      <span className="element-copy">
        <strong>{element.name}</strong>
        <small>{element.category}</small>
        {status && <small id={`element-status-${element.id}`} className="element-status" title={statusHelp[status]}>{status}</small>}
      </span>
      {slotLabel && (
        <span className="slot-badge" aria-hidden="true">{slotLabel}</span>
      )}
      <button
        type="button"
        className="tile-fav-btn"
        data-active={isFavorite}
        onClick={handleFavoriteClick}
        aria-label={isFavorite ? `Unfavorite ${element.name}` : `Favorite ${element.name}`}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Star size={13} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    </div>
  )
}

interface CodexProps {
  onElementSelected?: () => void
}

type SortOrder = 'age' | 'alphabetical' | 'reverse' | 'category' | 'recent' | 'used'
type ShelfFilter = 'all' | 'new' | 'remaining' | 'terminal' | 'exhausted' | 'history' | 'unread'

export function Codex({ onElementSelected }: CodexProps) {
  const catalog = useGameStore((state) => state.catalog)
  const { elementsById, eras, researchByElementId } = catalog
  const elements = useGameStore(selectDiscoveredElements)
  const progress = useGameStore(selectEraProgress)
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<ElementCategory | 'all'>('all')
  const [selectedAge, setSelectedAge] = useState('all')
  const [starredOnly, setStarredOnly] = useState(false)
  const [compact, setCompact] = useState(false)
  const [sortOrder, setSortOrder] = useState<SortOrder>('age')
  const [filter, setFilter] = useState<ShelfFilter>('all')
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())
  const discoveredIds = useGameStore((state) => state.discoveredIds)
  const performed = useGameStore((state) => state.discoveredRecipeIds)
  const unlocked = useGameStore((state) => state.unlockedEraIds)
  const readIds = useGameStore((state) => state.readHistoricalElementIds)
  const newUseIds = useGameStore((state) => state.newUseIds)
  const dismissNewUses = useGameStore((state) => state.dismissNewUses)
  const newUses = useMemo(() => new Set(newUseIds), [newUseIds])
  const read = useMemo(() => new Set(readIds), [readIds])
  const remaining = useMemo(() => filter === 'remaining'
    ? new Set(getNewUseIds(catalog, discoveredIds, performed, unlocked)) : null,
  [catalog, discoveredIds, performed, unlocked, filter])
  const favorites = useGameStore(selectFavoriteElements)
  const recentIngredientIds = useGameStore((state) => state.recentIngredientIds)
  const selectElement = useGameStore((state) => state.selectElement)
  const hideFinalElements = useGameStore((state) => state.hideFinalElements)
  const collapsedShelves = useGameStore((state) => state.collapsedShelves)
  const toggleHideFinalElements = useGameStore((state) => state.toggleHideFinalElements)
  const toggleShelf = useGameStore((state) => state.toggleShelf)
  const { active } = useDndContext()
  const draggedId = typeof active?.id === 'string' && active.id.startsWith('element/')
    ? active.id.slice('element/'.length) : null
  const terminalIds = useGameStore(selectTerminalElements)
  const exhaustedIds = useGameStore(selectTemporarilyExhaustedElements)
  const searching = Boolean(query.trim())
  const showMastered = filter === 'terminal' || filter === 'exhausted'

  function chooseIngredient(id: string) {
    selectElement(id)
    onElementSelected?.()
  }

  const categories: Array<{ id: ElementCategory | 'all'; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'essence', label: 'Essence' },
    { id: 'matter', label: 'Matter' },
    { id: 'weather', label: 'Weather' },
    { id: 'life', label: 'Life' },
    { id: 'craft', label: 'Craft' },
    { id: 'society', label: 'Society' },
    { id: 'knowledge', label: 'Knowledge' },
    { id: 'transport', label: 'Transport' },
  ]

  const matchingElements = useMemo(() => {
    return elements.filter((element) => {
      if (element.id === draggedId) return true
      if (searching) {
        return element.name.toLowerCase().includes(deferredQuery) || element.category.includes(deferredQuery)
      }
      if (starredOnly && !favorites.includes(element)) return false
      if (selectedAge !== 'all' && element.era !== selectedAge) return false
      const { id } = element
      if (filter === 'terminal') return terminalIds.has(id)
      if (filter === 'exhausted') return exhaustedIds.has(id)
      if (hideFinalElements && (terminalIds.has(id) || exhaustedIds.has(id))) return false
      switch (filter) {
        case 'new': return newUses.has(id)
        case 'remaining': return remaining?.has(id)
        case 'history': return researchByElementId.has(id)
        case 'unread': return researchByElementId.has(id) && !read.has(id)
        default: return true
      }
    })
  }, [elements, favorites, starredOnly, selectedAge,
    filter, newUses, remaining, researchByElementId, read,
    deferredQuery, searching, hideFinalElements, terminalIds, exhaustedIds, draggedId])

  const visibleElements = useMemo(() => {
    const result = matchingElements.filter(
      (element) => searching || element.id === draggedId || selectedCategory === 'all' || element.category === selectedCategory,
    )
    if (sortOrder === 'recent' || sortOrder === 'used') {
      const order = sortOrder === 'used' ? recentIngredientIds : [...discoveredIds].reverse()
      const rank = new Map(order.map((id, index) => [id, index]))
      result.sort((a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length) || a.name.localeCompare(b.name))
    } else if (sortOrder === 'category') {
      result.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
    } else {
      result.sort((a, b) => sortOrder === 'reverse' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name))
    }

    return result
  }, [matchingElements, selectedCategory, sortOrder, discoveredIds, recentIngredientIds, searching, draggedId])

  const recentElements = recentIngredientIds
    .filter((id) => discoveredIds.includes(id))
    .map((id) => elementsById.get(id))
    .filter((element) => element !== undefined)
  const filterCount = [searching, selectedAge !== 'all', selectedCategory !== 'all',
    starredOnly, hideFinalElements, filter !== 'all'].filter(Boolean).length

  function clearFilters() {
    setQuery('')
    setSelectedAge('all')
    setSelectedCategory('all')
    setFilter('all')
    setStarredOnly(false)
    if (hideFinalElements) toggleHideFinalElements()
  }

  function renderTile({ id }: { id: string }) {
    return <ElementTile key={id} elementId={id} onSelected={chooseIngredient}
      status={terminalIds.has(id) ? 'Terminal' : exhaustedIds.has(id) ? 'Exhausted for now'
        : newUses.has(id) ? 'New Uses' : undefined} />
  }

  return (
    <aside className="codex" aria-labelledby="codex-title">
      <div className="codex-toolbar">
        <div className="section-heading">
          <div>
            <span className="panel-kicker">Your collection</span>
            <h2 id="codex-title" tabIndex={-1}>Element shelf</h2>
          </div>
          <span className="section-count">{discoveredIds.length} unlocked</span>
        </div>

        <div className="codex-search-row">
          <label className="search-field">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search discovered elements</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find an element"
            />
            {query && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </label>

          <div className="sort-control">
            <label htmlFor="sort-select" className="sr-only">Sort elements</label>
            <div className="sort-select-wrapper">
              <ArrowUpDown size={14} aria-hidden="true" />
              <select
                id="sort-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              >
                <option value="age">Gameplay age</option>
                <option value="alphabetical">A-Z</option>
                <option value="reverse">Z-A</option>
                <option value="recent">Discovery (newest first)</option>
                <option value="used">Most recently used</option>
                <option value="category">Category</option>
              </select>
            </div>
          </div>
        </div>

        <div className="codex-filter-row">
          <label className="age-filter">
            Age
            <select value={selectedAge} onChange={(event) => setSelectedAge(event.target.value)}>
              <option value="all">All Ages</option>
              {eras.map((era) => <option key={era.id} value={era.id}>{era.name}</option>)}
            </select>
          </label>
          <button
            type="button"
            className="category-tab"
            aria-pressed={starredOnly}
            data-active={starredOnly}
            onClick={() => setStarredOnly((current) => !current)}
          >
            <Star size={13} aria-hidden="true" />
            Starred
          </button>
        </div>

        <div className="category-tabs" role="tablist" aria-label="Element categories" tabIndex={0}>
          {categories.map((cat) => {
            const count =
              cat.id === 'all'
                ? matchingElements.length
                : matchingElements.filter((element) => element.category === cat.id).length

            if (cat.id !== 'all' && selectedCategory !== cat.id && !elements.some((element) => element.category === cat.id)) return null

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                className="category-tab"
                data-active={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span>{cat.label}</span>
                <span className="tab-count">{count}</span>
              </button>
            )
          })}
        </div>
        <div className="codex-filter-row">
          <label className="age-filter">
            <span className="sr-only">Element status</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value as ShelfFilter)}>
              <option value="all">All statuses</option>
              <option value="new">New Uses ({newUses.size})</option>
              <option value="remaining">Remaining uses</option>
              <option value="terminal">Terminal</option>
              <option value="exhausted">Exhausted for now</option>
              <option value="history">With history</option>
              <option value="unread">Unread history</option>
            </select>
          </label>
          <button type="button" className="category-tab mastered-toggle" aria-pressed={hideFinalElements} data-active={hideFinalElements}
            aria-describedby="mastered-help" onClick={toggleHideFinalElements}>
            <EyeOff size={14} aria-hidden="true" /> Hide Mastered
          </button>
        </div>
        <p id="mastered-help" className="shelf-help">{showMastered && hideFinalElements
          ? 'This status temporarily overrides Hide Mastered.'
          : 'Hides Terminal and Exhausted for now. Selection and history stay available.'}</p>
        {searching && <p className="shelf-help" role="status">Searching all discovered elements; filters and drawer collapse are temporarily bypassed.</p>}

        <div className="codex-results-row">
          <p className="codex-results-count" role="status" aria-label="Element filter results" aria-live="polite" aria-atomic="true">
            {visibleElements.length} of {discoveredIds.length} discovered elements · {filterCount} {filterCount === 1 ? 'filter' : 'filters'}
          </p>
          <button type="button" className="codex-clear-filters" onClick={clearFilters} disabled={!filterCount}>
            Reset filters
          </button>
        </div>
        <button
          type="button"
          className="category-tab codex-layout-toggle"
          aria-pressed={compact}
          aria-controls="codex-elements"
          data-active={compact}
          onClick={() => setCompact((current) => !current)}
        >
          Compact layout
        </button>
        {newUses.size > 0 && <button type="button" className="category-tab" onClick={() => dismissNewUses()}>
          Dismiss all New Uses ({newUses.size})
        </button>}
        {recentElements.length > 0 && (
          <section className="recent-ingredients" aria-labelledby="recent-ingredients-title">
            <h3 id="recent-ingredients-title">Recently used <small>Across all filters</small></h3>
            <div className="recent-ingredient-list">
              {recentElements.map((element) => (
                <button
                  key={element.id}
                  type="button"
                  className="category-tab"
                  aria-label={`Use recent ingredient ${element.name}`}
                  onClick={() => chooseIngredient(element.id)}
                >
                  <span aria-hidden="true"><ElementIcon element={element} /></span>
                  {element.name}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="codex-results" role="region" aria-label="Matching discovered elements" tabIndex={0}>
        <div id="codex-elements" className="era-shelves">
          {sortOrder !== 'age' ? (
            <div className="element-list" data-layout={compact ? 'compact' : 'tiles'}>
              {visibleElements.map(renderTile)}
            </div>
          ) : eras.map((era) => {
            const members = visibleElements.filter((element) => element.era === era.id)
            if (!members.length) return null
            const { discovered, total } = progress.get(era.id)!
            const count = discovered.length
            const expanded = searching || members.some((element) => element.id === draggedId) || !collapsedShelves.includes(era.id)
            return <EraShelf key={era.id} eraId={era.id}>
              <h3 className="shelf-heading">
                <button type="button" id={`shelf-header-${era.id}`} aria-expanded={expanded}
                  aria-controls={`shelf-body-${era.id}`} disabled={searching || Boolean(draggedId)}
                  onClick={() => toggleShelf(era.id)}>
                  <Layers size={16} aria-hidden="true" />
                  <span>{era.name}</span>{' '}
                  <small>{count}/{total} discovered{count === total ? ' · Collected' : ''}</small>
                  <ChevronDown size={16} aria-hidden="true" className={expanded ? '' : 'shelf-chevron-collapsed'} />
                </button>
              </h3>
              <div id={`shelf-body-${era.id}`} hidden={!expanded} className="element-list" data-layout={compact ? 'compact' : 'tiles'}>
                {expanded && members.map(renderTile)}
              </div>
            </EraShelf>
          })}
          {visibleElements.length === 0 && (
            <p className="empty-note">
              {query.trim()
                ? `No discovered element matches “${query.trim()}”. Try another name or category.`
                : filter === 'new' && !newUses.size
                  ? 'No unacknowledged new uses. Unlock another age to find more.'
                  : 'No discovered elements match these filters. Reset filters to show all discoveries.'}
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}