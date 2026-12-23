import { z } from 'zod'
import { knowledgeCardContentSchema, type HistoricalResearchSource } from './schema.ts'

export function createKnowledgeCardsSchema(
  elementsById: ReadonlyMap<string, unknown>,
  sourcesById: ReadonlyMap<string, HistoricalResearchSource>,
) {
  return z.array(knowledgeCardContentSchema).superRefine((records, ctx) => {
    const seen = new Set<string>()
    records.forEach((card, index) => {
      if (!elementsById.has(card.elementId)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'elementId'],
          message: `Unknown Knowledge Card element: ${card.elementId}.`,
        })
      }
      if (seen.has(card.elementId)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'elementId'],
          message: `Duplicate Knowledge Card record: ${card.elementId}.`,
        })
      }
      seen.add(card.elementId)

      function checkSources(sourceIds: string[], path: (string | number)[]) {
        sourceIds.forEach((id, sourceIndex) => {
          const source = sourcesById.get(id)
          if (source?.verification.status !== 'verified') {
            ctx.addIssue({
              code: 'custom',
              path: [index, ...path, 'sourceIds', sourceIndex],
              message: source
                ? `Unverified source cannot support a Knowledge Card statement: ${id}.`
                : `Unknown Knowledge Card source: ${id}.`,
            })
          }
        })
      }

      for (const field of ['overview', 'significance', 'curiosity', 'uncertainty'] as const) {
        const statement = card[field]
        if (statement) checkSources(statement.sourceIds, [field])
      }
      for (const field of ['highlights', 'process'] as const) {
        card[field]?.forEach((statement, statementIndex) => {
          checkSources(statement.sourceIds, [field, statementIndex])
        })
      }
    })
  })
}
