import type { ReactNode } from 'react'
import type { CardStatement } from '../../game/content/schema'
import type { KnowledgeCardData } from './knowledgeCardTypes'

const headings = {
  'natural-material': 'How it is gathered and used',
  'natural-phenomenon': 'How it happens',
  object: 'How it is made',
  technology: 'How it works',
  institution: 'How it is organized',
  intellectual: 'How the idea developed',
  biological: 'How it grows or develops',
}

export function KnowledgeCardProcess({ statements, passage, template }: {
  template: KnowledgeCardData['template']
  statements: readonly CardStatement[]
  passage: (statement: CardStatement) => ReactNode
}) {
  if (!statements.length) return null

  return (
    <details>
      <summary>{template ? headings[template] : 'Process or use'}</summary>
      {statements.length === 1 ? passage(statements[0]) : (
        <ol>{statements.map((statement, index) => <li key={index}>{passage(statement)}</li>)}</ol>
      )}
    </details>
  )
}