import type { ReactNode } from 'react'
import type { CardStatement } from '../../game/content/schema'

export function KnowledgeCardCuriosity({ statement, passage }: {
  statement: CardStatement
  passage: (statement: CardStatement) => ReactNode
}) {
  return <aside><h4>Did you know?</h4>{passage(statement)}</aside>
}