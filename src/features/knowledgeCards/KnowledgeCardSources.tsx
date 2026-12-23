import { SourceReference } from '../journal/SourceReference'
import type { KnowledgeCardData } from './knowledgeCardTypes'

export function KnowledgeCardSources({ sourceIds, sourcesById }: { sourceIds: string[] } &
  Pick<KnowledgeCardData, 'sourcesById'>) {
  if (!sourceIds.length) return null

  return (
    <details>
      <summary>Sources ({sourceIds.length})</summary>
      <ol>
        {sourceIds.map((id) => {
          const source = sourcesById.get(id)
          return <li key={id}>{source ? <SourceReference source={source} /> : `Source unavailable (${id})`}</li>
        })}
      </ol>
    </details>
  )
}