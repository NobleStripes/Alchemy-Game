import { useEffect, useState } from 'react'
import { useGameStore } from '../../../game/state/useGameStore'
import { downloadArticle } from './articleExport'

function jumpTo(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (target instanceof HTMLDetailsElement) target.open = true
  const heading = target instanceof HTMLDetailsElement ? target.querySelector('summary') : target
  heading?.focus({ preventScroll: true })
  heading?.scrollIntoView?.({ block: 'start' })
}

export function ArticleTools({ id, discovered }: { id: string, discovered: ReadonlySet<string> }) {
  const catalog = useGameStore((state) => state.catalog)
  const [error, setError] = useState('')

  useEffect(() => {
    let collapsed: HTMLDetailsElement[] = []
    function expand() {
      if (collapsed.length || document.querySelector('#atlas-section[hidden]')) return
      collapsed = Array.from(document.querySelectorAll<HTMLDetailsElement>('.atlas-reader article details:not([open])'))
      for (const section of collapsed) section.open = true
    }
    function restore() {
      for (const section of collapsed) section.open = false
      collapsed = []
    }
    window.addEventListener('beforeprint', expand)
    window.addEventListener('afterprint', restore)
    return () => {
      window.removeEventListener('beforeprint', expand)
      window.removeEventListener('afterprint', restore)
    }
  }, [])

  function save() {
    try {
      downloadArticle(catalog, discovered, id)
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not export this article.')
    }
  }

  return (
    <>
      <div className="atlas-tools" role="group" aria-label="Article shortcuts">
        <button type="button" onClick={() => jumpTo('article-chronology')}>Jump to chronology</button>
        <button type="button" onClick={() => jumpTo('article-evidence')}>Jump to evidence</button>
        <button type="button" onClick={() => jumpTo('article-references')}>Jump to references</button>
        <button type="button" onClick={save}>Export Markdown</button>
        <button type="button" onClick={() => window.print()}>Print / Save PDF</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </>
  )
}

export function ArticleTopLink() {
  return <button type="button" className="journal-element-btn article-top"
    onClick={() => jumpTo('atlas-history-title')}>Return to article heading</button>
}
