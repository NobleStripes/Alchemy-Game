import type { KnowledgeCardData } from './knowledgeCardTypes'

export function KnowledgeCardApplications({ applications, elementsById, progress, onNavigate }:
  Pick<KnowledgeCardData, 'applications' | 'elementsById' | 'progress'> & {
    onNavigate?: (id: string) => void
  }) {
  if (!progress) return null
  const name = (id: string) => elementsById.get(id)?.name ?? id
  const { total, available, waiting, future, terminal, exhausted, newUses } = progress

  return (
    <section>
      <h4>Your discoveries</h4>
      {newUses && <strong>New Uses</strong>}
      {terminal ? <p>Terminal: no recipe uses this discovery as an ingredient.</p> : (
        <>
          <p>{applications.length} of {total} applications discovered</p>
          {exhausted && <p>Exhausted for now: all applications in unlocked ages are recorded.</p>}
          {available > 0 && <p>Available now in unlocked ages: {available}</p>}
          {waiting > 0 && <p>Waiting for other discoveries in unlocked ages: {waiting}</p>}
          {future > 0 && <p>Reserved for later ages: {future}</p>}
        </>
      )}
      {applications.length > 0 && (
        <details>
          <summary>Recipe applications ({applications.length})</summary>
          <ul>
            {applications.map(({ id, inputs, result }) => {
              const formula = `${name(inputs[0])} + ${name(inputs[1])} → ${name(result)}`
              return (
                <li key={id}>
                  {onNavigate
                    ? <button type="button" onClick={() => onNavigate(result)}>{formula}</button>
                    : formula}
                </li>
              )
            })}
          </ul>
        </details>
      )}
    </section>
  )
}
