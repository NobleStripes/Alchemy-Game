import type { HistoricalResearchSource } from '../../../game/content/research'
import { SourceReference } from '../SourceReference'

export function AtlasBibliography({ sources }: { sources: readonly HistoricalResearchSource[] }) {
  return (
    <>
      <h4>Sources and references</h4>
      <ol className="history-sources">
        {sources.map((source) => (
          <li id={`history-source-${source.id}`} key={source.id} tabIndex={-1}>
            <SourceReference source={source} />
          </li>
        ))}
      </ol>
    </>
  )
}
