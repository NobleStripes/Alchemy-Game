import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'

export function researchMetrics() {
  const pendingSourceIds = catalog.sources.filter((source) => source.verification.status === 'pending')
    .map(({ id }) => id).sort()
  const missingHistoryIds = catalog.elements.filter(({ id }) => !catalog.researchByElementId.has(id))
    .map(({ id }) => id).sort()
  const summary = {
    histories: catalog.researchByElementId.size,
    missingHistories: missingHistoryIds.length,
    chronologyEntries: catalog.histories.reduce((count, record) => count + record.approximateDates.length, 0),
    verifiedSources: catalog.sources.length - pendingSourceIds.length,
    pendingSources: pendingSourceIds.length,
    recipeReviews: catalog.recipeReviews.length,
  }
  const warnings = pendingSourceIds.map((id) => `Pending source: ${id}`)
  if (missingHistoryIds.length) warnings.push(`${missingHistoryIds.length} discoveries lack full histories.`)
  return { summary, lists: { pendingSourceIds, missingHistoryIds }, warnings }
}
