import { useRef, useState } from 'react'
import type { RuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { useGameStore } from '../../../game/state/useGameStore'
import { classificationLabels, groupRelationships, relationshipLabels } from './relationshipLabels'
import './connections.css'

function immediateRelationships(catalog: RuntimeCatalog, discovered: ReadonlySet<string>, current: string) {
  return catalog.histories.flatMap(({ elementId: from, relatedDiscoveries }) => {
    if (!discovered.has(from)) return []
    return relatedDiscoveries.flatMap((link) => {
      const to = link.elementId
      if (from === to || (from !== current && to !== current) || !discovered.has(to)) return []
      const other = catalog.elementsById.get(from === current ? to : from)
      if (!other) return []
      return [{ ...link, from, other, direction: from === current ? 'Outgoing' : 'Incoming' }]
    })
  })
}

export function ConnectionsBrowser({ discovered, onSelect }: {
  discovered: ReadonlySet<string>
  onSelect: (id: string) => void
}) {
  const catalog = useGameStore((state) => state.catalog)
  const choices = catalog.elements.filter(({ id }) => discovered.has(id)).sort((a, b) => a.name.localeCompare(b.name))
  const [start, setStart] = useState('')
  const [expanded, setExpanded] = useState('')
  const [direction, setDirection] = useState('')
  const [category, setCategory] = useState('')
  const [evidence, setEvidence] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const origin = choices.find(({ id }) => id === start) ?? choices[0]
  const current = choices.find(({ id }) => id === expanded) ?? origin
  const links = current ? immediateRelationships(catalog, discovered, current.id) : []
  const filtered = links.filter((link) =>
    (!direction || direction === link.direction) &&
    (!category || category === (link.category ?? 'uncategorized')) &&
    (!evidence || evidence === link.relationship))

  // Replace the neighborhood rather than recursively expanding reciprocal links.
  function explore(id: string) {
    setExpanded(id)
    heading.current?.focus()
  }

  return (
    <section className="atlas-connections">
      <h2>Connections</h2>
      <p>These article links are not performed crafting formulas. Gameplay associations are not evidence of historical transmission.</p>
      <p>Outgoing links come from the current article. Incoming links show what other articles say about it.</p>
      <div className="atlas-filters connection-filters">
        <label>Starting discovery
          <select value={origin?.id ?? ''} onChange={(event) => {
            setStart(event.target.value)
            setExpanded('')
          }}>
            {choices.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>Direction
          <select value={direction} onChange={(event) => setDirection(event.target.value)}>
            <option value="">Both directions</option>
            <option>Incoming</option>
            <option>Outgoing</option>
          </select>
        </label>
        <label>Relationship category
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {Object.entries(relationshipLabels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>Evidence classification
          <select value={evidence} onChange={(event) => setEvidence(event.target.value)}>
            <option value="">All classifications</option>
            {Object.entries(classificationLabels).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>
      {current && <>
        <h3 tabIndex={-1} ref={heading}>Connections for {current.name}</h3>
        <div className="atlas-tools">
          <button type="button" onClick={() => onSelect(current.id)}>Open {current.name}</button>
          {current !== origin && (
            <button type="button" onClick={() => explore('')}>Return to origin: {origin.name}</button>
          )}
        </div>
      </>}
      <p role="status">{!links.length ? 'No connections between discoveries yet.'
        : !filtered.length ? 'No connections match these filters.'
          : `${filtered.length} ${filtered.length === 1 ? 'relationship' : 'relationships'}`}</p>
      {groupRelationships(filtered).map(([label, claims]) => (
        <div key={label}>
          <h4>{label}</h4>
          <ul aria-label={`${label} relationships`} className="connection-list">
            {[...new Set(claims.map(({ other }) => other))].map((other) => (
              <li key={other.id}>
                <div className="atlas-tools">
                  <button type="button" onClick={() => explore(other.id)}>Expand {other.name}</button>
                  <button type="button" onClick={() => onSelect(other.id)}>Open {other.name}</button>
                </div>
                {claims.filter((claim) => claim.other === other).map((claim) => (
                  <div key={claim.from}>
                    <strong>{claim.direction}: {catalog.elementsById.get(claim.from)?.name} to {catalog.elementsById.get(claim.elementId)?.name}</strong>
                    <span className="history-indicator">{classificationLabels[claim.relationship]}</span>
                    <p>{claim.explanation}</p>
                    {claim.sourceIds.map((id) => {
                      const source = catalog.sourcesById.get(id)
                      return source?.verification.status === 'verified' && (
                        <a key={id} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
                      )
                    })}
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
