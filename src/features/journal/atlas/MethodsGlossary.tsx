import { useState } from 'react'
import { useGameStore } from '../../../game/state/useGameStore'
import { accessLabels } from './atlasLabels'
import { historicalMethods } from './historicalMethods'
import './methodsGlossary.css'

function GlossaryEntries({ elementId }: { elementId: string }) {
  const { researchByElementId, sourcesById } = useGameStore((state) => state.catalog)
  const discovered = useGameStore((state) => state.discoveredIds)
  const relevant = (method: typeof historicalMethods[number]) =>
    method.example.elementId === elementId || method.related.includes(elementId)
  const entries = [...historicalMethods].sort((a, b) => Number(relevant(b)) - Number(relevant(a)))

  return (
    <>
      <p>
        Methods for interpreting evidence, not gameplay actions. Examples come from your discoveries.
        Method references: selected passages checked 2026-12-21.
      </p>
      <dl>
        {entries.map((method) => {
          const { term, definition, limitation, reference, example } = method
          const record = discovered.includes(example.elementId) && researchByElementId.get(example.elementId)
          const source = sourcesById.get(example.sourceId)
          return (
            <div key={term} className={relevant(method) ? 'method-relevant' : undefined}>
              <dt>{term}{relevant(method) && <span className="history-indicator">For this article</span>}</dt>
              <dd>
                <p>{definition}</p>
                <p><strong>Limit:</strong> {limitation}</p>
                <a href={reference.url} target="_blank" rel="noreferrer">{reference.passage}</a>
                {record && source?.verification.status === 'verified' && (
                  <p>
                    <strong>Example · {record.elementName}:</strong> {example.text}{' '}
                    <a href={source.url} target="_blank" rel="noreferrer">
                      Example source: {source.title}
                    </a> ({accessLabels[source.verification.accessLevel]}; checked {source.verification.checkedOn})
                    {source.url !== source.verification.accessedUrl && (
                      <> <a href={source.verification.accessedUrl} target="_blank" rel="noreferrer">Consulted copy</a></>
                    )}
                  </p>
                )}
              </dd>
            </div>
          )
        })}
      </dl>
    </>
  )
}

function ArticleGlossary({ elementId }: { elementId: string }) {
  const [open, setOpen] = useState(false)
  return (
    <details
      className="article-secondary methods-glossary"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary><h4>Historical methods glossary</h4></summary>
      {open && <GlossaryEntries elementId={elementId} />}
    </details>
  )
}

export function MethodsGlossary({ elementId }: { elementId: string }) {
  return <ArticleGlossary key={elementId} elementId={elementId} />
}
