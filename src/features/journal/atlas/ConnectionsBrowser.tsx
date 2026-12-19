import { useGameStore } from '../../../game/state/useGameStore'
import { visibleRelationships } from './atlasSearch'

export function ConnectionsBrowser({ discovered, onSelect }: {
  discovered: ReadonlySet<string>
  onSelect: (id: string) => void
}) {
  const catalog = useGameStore((state) => state.catalog)
  const groups = catalog.histories.flatMap((record) => {
    if (!discovered.has(record.elementId)) return []
    const links = visibleRelationships(record, discovered)
    return links.length ? [{ record, links }] : []
  })
  return (
    <section className="atlas-connections">
      <h2>Connections</h2>
      <p>Explore relationships cited in discovered articles. Gameplay associations are not evidence of historical transmission.</p>
      {!groups.length && <p>No connections between discoveries yet.</p>}
      {groups.map(({ record, links }) => (
        <details className="guide-section" key={record.elementId}>
          <summary>{record.elementName} ({links.length})</summary>
          <button type="button" onClick={() => onSelect(record.elementId)}>Open {record.elementName}</button>
          <ul>
            {links.map((link) => (
              <li key={link.elementId}>
                <button type="button" onClick={() => onSelect(link.elementId)}>
                  {catalog.elementsById.get(link.elementId)?.name}
                </button>
                <span className="history-indicator">{link.relationship === 'documented' ? 'Documented relationship' : 'Gameplay association'}</span>
                <p>{link.explanation}</p>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  )
}
