import { expect, it } from 'vitest'
import { researchByElementId } from '../src/game/content/research.ts'
import { articleHash, cardAudit } from './lib/cardAudit.ts'

const article = researchByElementId.get('steam')!
const card = {
  elementId: article.elementId,
  template: 'natural-phenomenon',
  overview: { text: 'A short summary.', sourceIds: ['usgs-condensation'] },
  reviewedHistoryHash: articleHash(article),
}

it('flags changed and removed articles without refreshing the reviewed fingerprint', () => {
  const histories = new Map(researchByElementId)
  expect(cardAudit([card], histories).lists.changedArticles).toEqual([])
  histories.set('steam', { ...article, historicalUncertainty: ['Revised interpretation.'] })
  const changed = cardAudit([card], histories)
  expect(changed.lists.changedArticles).toEqual(['steam'])
  expect(changed.sections.reviews[0].currentHash).not.toBe(card.reviewedHistoryHash)
  histories.delete('steam')
  expect(cardAudit([card], histories).warnings).toContainEqual(expect.stringContaining('article removed'))
})

it('distinguishes permitted fallback coverage from editorial review warnings', () => {
  const report = cardAudit([{ ...card, overview: { ...card.overview, text: 'word '.repeat(41) } }])
  expect(report.lists.missingSummaries).toContain('mist')
  expect(report.lists.missingSummaries).not.toContain('steam')
  expect(report.lists.missingQualifications).toEqual(['steam'])
  expect(report.warnings).toContainEqual(expect.stringContaining('overview has 41 words'))
  expect(report.sections.byTemplate).toContainEqual({ template: 'natural-phenomenon', count: 1 })
  expect(report.summary.researchedFallbacks + report.summary.gameplayFallbacks).toBe(report.summary.fallbackCards)
})
