import { createHash } from 'node:crypto'
import { elementsById } from '../../src/game/content/index.ts'
import rawCards from '../../src/game/content/knowledgeCards.json' with { type: 'json' }
import { createKnowledgeCardsSchema } from '../../src/game/content/knowledgeCards.ts'
import { historicalResearch, researchByElementId } from '../../src/game/content/research.ts'
import { knowledgeCardContentSchema, type HistoricalResearchRecord } from '../../src/game/content/schema.ts'

const sources = new Map(historicalResearch.sources.map((source) => [source.id, source]))
const schema = createKnowledgeCardsSchema(elementsById, sources)
const words = (text?: string) => text?.trim().split(/\s+/).length ?? 0

export function articleHash(record: HistoricalResearchRecord) {
  return createHash('sha256').update(JSON.stringify(record)).digest('hex')
}

export function cardAudit(input: unknown = rawCards, histories = researchByElementId) {
  const cards = schema.parse(input)
  const ids = new Set(cards.map((card) => card.elementId))
  const missingSummaries = [...elementsById.keys()].filter((id) => !ids.has(id)).sort()
  const byTemplate = knowledgeCardContentSchema.shape.template.options.map((template) => ({
    template, count: cards.filter((card) => card.template === template).length,
  }))
  const warnings: string[] = []
  const changedArticles: string[] = []
  const missingQualifications: string[] = []
  const reviews = cards.map((card) => {
    const id = card.elementId
    const history = histories.get(id)
    const currentHash = history && articleHash(history)
    if (card.reviewedHistoryHash && currentHash !== card.reviewedHistoryHash) {
      changedArticles.push(id)
      warnings.push(`${id}: reviewed article ${history ? 'changed' : 'removed'}; review the card again.`)
    } else if (history && !card.reviewedHistoryHash) {
      warnings.push(`${id}: missing article review fingerprint.`)
    }
    if (history?.historicalUncertainty.length && !card.uncertainty) {
      missingQualifications.push(id)
      warnings.push(`${id}: no card-specific qualification; review the inherited historical uncertainty.`)
    }
    for (const [field, limit] of [['overview', 40], ['significance', 35], ['curiosity', 35], ['uncertainty', 30]] as const) {
      const length = words(card[field]?.text)
      if (length > limit) warnings.push(`${id}: ${field} has ${length} words (target at most ${limit}).`)
    }
    if (card.process && card.process.length > 5) warnings.push(`${id}: more than five process steps.`)
    const significance = words((card.significance ?? history?.historicalSignificance)?.text)
    const uncertainty = words(card.uncertainty?.text ?? history?.historicalUncertainty.join(' '))
    const visibleWords = words(card.overview.text) + words(card.curiosity?.text) +
      (significance <= 35 ? significance : 0) + (uncertainty <= 30 ? uncertainty : 0)
    if (visibleWords > 150) warnings.push(`${id}: ${visibleWords} words of visible prose (target at most 150).`)
    return { id, template: card.template, visibleWords, currentHash: currentHash ?? 'no article' }
  })
  return {
    summary: {
      dedicatedCards: cards.length, fallbackCards: missingSummaries.length,
      researchedFallbacks: missingSummaries.filter((id) => histories.has(id)).length,
      gameplayFallbacks: missingSummaries.filter((id) => !histories.has(id)).length,
      changedArticles: changedArticles.length, missingQualifications: missingQualifications.length,
    },
    lists: { missingSummaries, changedArticles, missingQualifications },
    sections: { byTemplate, reviews },
    warnings,
  }
}
