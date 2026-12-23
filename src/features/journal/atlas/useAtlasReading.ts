import { useLayoutEffect, useRef, useState } from 'react'
import { emptyFilters, type Filters, type Sort } from './atlasFilters'

interface BrowseState {
  query: string
  filters: Filters
  sort: Sort
}

interface Visit extends BrowseState {
  id: string
  scroll?: number
}

const initial: BrowseState = { query: '', filters: emptyFilters, sort: 'ascending' }

function scrollContainer(heading: HTMLElement) {
  const page = heading.closest('.atlas-page')
  return page && getComputedStyle(page).overflowY === 'auto' ? page : document.scrollingElement
}

export function useAtlasReading(discovered: ReadonlySet<string>) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [browse, setBrowse] = useState(initial)
  const [visits, setVisits] = useState<Visit[]>([])
  const [position, setPosition] = useState(-1)
  const [recent, setRecent] = useState<string[]>([])
  const current = visits[position]
  const selectedId = current?.id ?? null

  function rememberScroll() {
    const heading = headingRef.current
    if (!heading || heading.closest('[hidden]')) return
    const scroll = scrollContainer(heading)?.scrollTop
    setVisits((entries) => entries.map((entry, i) => i === position ? { ...entry, scroll } : entry))
  }

  function viewed(id: string) {
    setRecent((ids) => [id, ...ids.filter((item) => item !== id && discovered.has(item))].slice(0, 20))
  }

  function open(id: string, fromGuide = false) {
    if (!discovered.has(id)) return
    const state = fromGuide ? { ...browse, query: '' } : browse
    setBrowse(state)
    viewed(id)
    const next = selectedId === id ? position : position + 1
    if (next !== position) rememberScroll()
    setVisits((entries) => [
      ...entries.slice(0, next), { ...state, id },
      ...(next === position ? entries.slice(next + 1) : []),
    ])
    setPosition(next)
  }

  function move(delta: number) {
    const target = visits[position + delta]
    if (!target || !discovered.has(target.id)) return
    rememberScroll()
    setPosition(position + delta)
    setBrowse({ query: target.query, filters: target.filters, sort: target.sort })
    viewed(target.id)
  }

  useLayoutEffect(() => {
    const heading = headingRef.current
    if (!heading || !current) return
    heading.focus({ preventScroll: current.scroll !== undefined })
    const container = scrollContainer(heading)
    if (container && current.scroll !== undefined) container.scrollTop = current.scroll
  }, [current])

  return {
    browse, setBrowse, selectedId, open, headingRef, recent, clearRecent: () => setRecent([]),
    back: position > 0 ? () => move(-1) : undefined,
    forward: position < visits.length - 1 ? () => move(1) : undefined,
  }
}
