import { expect, it } from 'vitest'
import { coreRuntimeCatalog as catalog } from '../src/game/content/runtimeCatalog.ts'
import { compareHistories } from './lib/historyChanges.ts'
import { recipeAudit } from './lib/researchAudit.ts'
import { claimSources, sourceAudit } from './lib/sourceAudit.ts'

it('reports removed, added and changed histories, including changes to claim qualifiers and disclosures', () => {
  const lens = catalog.researchByElementId.get('lens')!
  const revised = structuredClone(lens)
  revised.approximateDates[0].regions = ['Other region']
  revised.approximateDates[0].sourceIds = ['other-source']
  revised.agePlacement.text = 'Different placement'
  revised.historicalUncertainty = ['Changed disclosure']
  const removed = catalog.researchByElementId.get('writing')!
  const added = catalog.researchByElementId.get('metal')!
  const result = compareHistories([lens, removed], [revised, added])
  expect(result.historyChanges).toEqual(expect.arrayContaining([
    { id: lens.elementId, change: 'modified', fields: ['agePlacement', 'approximateDates', 'historicalUncertainty'] },
    { id: removed.elementId, change: 'removed', fields: [] },
    { id: added.elementId, change: 'added', fields: [] },
  ]))
  expect(result.changedClaims.find(({ field }) => field === 'approximateDates')?.after).toContain('other-source')
})

it('keeps further research and recipe-only citations out of claim counts but not out of usage', () => {
  const [a, b, c] = catalog.sources
  const record = { ...catalog.histories[0], furtherResearch: [{ question: 'Lead', sourceIds: ['lead'] }] }
  const sources = [
    { ...a, id: 'lead', url: 'https://example.org/item/#one' },
    { ...b, id: 'review', url: 'https://example.org/item#two' },
    { ...c, id: 'unused' },
  ]
  const audit = sourceAudit({ ...catalog, sources, histories: [record],
    recipeReviews: [{ ...catalog.recipeReviews[0], sourceIds: ['review'] }] })
  expect(claimSources(record).has('lead')).toBe(false)
  expect(audit.unreferencedSources.map(({ id }) => id)).toEqual(['unused'])
  expect(audit.duplicateUrls).toContainEqual({ url: 'example.org/item', ids: ['lead', 'review'] })
})

it('distinguishes uncited symbolic combinations from material claims and thin explanations', () => {
  const audit = recipeAudit([
    { ...catalog.recipeReviews[0], classification: 'symbolic', sourceIds: [],
      caution: 'This pairing represents a metaphor, not a physical process.' },
    { ...catalog.recipeReviews[1], classification: 'material-process', sourceIds: [] },
    { ...catalog.recipeReviews[2], classification: 'symbolic', sourceIds: [], caution: 'Just because.' },
  ])
  expect(audit.uncitedRecipes).toHaveLength(3)
  expect(audit.recipeReview.map((row) => row.recipeId)).toEqual(catalog.recipeReviews.slice(1, 3).map((row) => row.recipeId))
})
