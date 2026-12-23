import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'
import { baselineHistories, compareHistories, previousRelease } from './historyChanges.ts'
import { researchMetrics } from './researchMetrics.ts'
import { sourceAudit } from './sourceAudit.ts'

function counts(values: string[]) {
  const totals = new Map<string, number>()
  for (const key of values) totals.set(key, (totals.get(key) ?? 0) + 1)
  return [...totals.keys()].sort().map((group) => ({ group, count: totals.get(group)! }))
}

function coverage(groups: typeof catalog.elementsByEra) {
  return [...groups].map(([group, elements]) => {
    const missing = elements.filter(({ id }) => !catalog.researchByElementId.has(id)).map(({ id }) => id).sort()
    const researched = elements.length - missing.length
    return { group, elements: elements.length, researched, coverage: `${(100 * researched / elements.length).toFixed(1)}%`,
      gaps: missing.length, missing }
  })
}

export function recipeAudit(reviews: typeof catalog.recipeReviews) {
  const rows = reviews.map(({ recipeId, classification, caution, sourceIds }) => {
    const result = catalog.recipesById.get(recipeId)!.result
    const issues: string[] = []
    if (classification === 'material-process') {
      if (!sourceIds.length) issues.push('Material process without a citation')
      else if (sourceIds.every((id) => {
        const receipt = catalog.sourcesById.get(id)!.verification
        return receipt.status === 'verified' && receipt.accessLevel === 'abstract-only'
      })) issues.push('Material process supported only by abstracts')
    }
    if (classification === 'symbolic' && (caution.split(/\s+/).length < 8 ||
      !/\b(not|neither|symbol\w*|abstract\w*|represent\w*|evok\w*|stands? for|rather than|gameplay|metaphor\w*|association\w*)\b/i.test(caution))) {
      issues.push('Check whether the symbolic abstraction is explicit')
    }
    return { recipeId, result, age: catalog.elementEraById.get(result)!, classification, caution, sourceIds, issues }
  })
  const uncitedRecipes = rows.filter(({ sourceIds }) => !sourceIds.length)
  return {
    uncitedRecipes,
    uncitedByClassification: counts(uncitedRecipes.map((row) => row.classification)),
    uncitedByAge: counts(uncitedRecipes.map((row) => row.age)),
    recipeReview: rows.filter(({ issues }) => issues.length),
  }
}

export function researchAudit(baseline = previousRelease) {
  const metrics = researchMetrics()
  const changes = compareHistories(baselineHistories(baseline), catalog.histories)
  const sources = sourceAudit(catalog)
  const recipes = recipeAudit(catalog.recipeReviews)
  const backlog: { element: string, age: string, issue: string, priority: string, status: string }[] = []
  function queue(id: string, issue: string, priority: 'High' | 'Medium' | 'Low') {
    const item = catalog.elementsById.get(id)
    const age = catalog.eras.find((era) => era.id === item?.era)?.name
    backlog.push({ element: item ? `${item.name} (${id})` : id, age: age ?? '-', issue, priority, status: 'Pending' })
  }
  const missingHistories = metrics.lists.missingHistoryIds.map((id) => {
    const { name, era, category } = catalog.elementsById.get(id)!
    queue(id, 'Missing history', 'High')
    return { id, name, era, category }
  })
  for (const change of changes.historyChanges) {
    if (change.change !== 'added') queue(change.id, `History ${change.change}: ${change.fields.join(', ')}`, 'High')
  }
  for (const row of sources.pendingSources) {
    for (const id of row.leads.length ? row.leads : [row.id]) queue(id, `Pending source: ${row.id}`, 'Medium')
  }
  for (const row of sources.limitedEvidence) {
    queue(row.id, `Review evidence: ${row.singleSource ? 'single source' : 'includes abstracts'} (${row.claimSources.join(', ')})`, 'Medium')
  }
  for (const row of recipes.recipeReview) queue(row.result, `${row.recipeId}: ${row.issues.join(', ')}`, 'Medium')
  const disputedEvidence = catalog.histories.flatMap((record) => record.archaeologicalEvidence
    .filter(({ interpretation }) => interpretation === 'disputed')
    .map((evidence) => ({ id: record.elementId, evidence: evidence.text, sources: evidence.sourceIds,
      disclosures: record.historicalUncertainty })))
  for (const row of disputedEvidence) queue(row.id, 'Review disputed interpretation and disclosures', 'Medium')
  const chronology = catalog.histories.flatMap((record) => {
    if (!record.approximateDates.length) queue(record.elementId, 'Check whether chronology is applicable', 'Low')
    return record.approximateDates.map(({ bounds, ...date }) => ({
      id: record.elementId, ...date,
      startYear: bounds?.startYear ?? null, endYear: bounds?.endYear ?? null,
      approximate: bounds?.approximate ?? null, placement: record.agePlacement.status,
      placementExplanation: record.agePlacement.text, placementSources: record.agePlacement.sourceIds,
    }))
  })
  for (const row of sources.bibliography) {
    const affected = row.histories.length ? `; histories: ${row.histories.join(', ')}` : ''
    queue(row.id, `Bibliographic metadata: ${row.missing.join(', ')}${affected}`, 'Low')
  }
  for (const row of sources.duplicateUrls) queue(row.ids.join(', '), `Possible duplicate URL: ${row.url}`, 'Low')
  for (const row of sources.unreferencedSources) queue(row.id, 'Unreferenced source', 'Low')
  const changed = (kind: string) => changes.historyChanges.filter((row) => row.change === kind).length
  return {
    summary: {
      ...metrics.summary, elements: catalog.elementsById.size,
      historiesWithoutDates: catalog.histories.length - new Set(chronology.map((entry) => entry.id)).size,
      coveragePercent: Number((100 * catalog.researchByElementId.size / catalog.elementsById.size).toFixed(1)),
      addedHistories: changed('added'), removedHistories: changed('removed'), changedHistories: changed('modified'),
      sources: catalog.sourcesById.size, sharedSources: sources.sharedSources.length,
      unreferencedSources: sources.unreferencedSources.length, duplicateUrls: sources.duplicateUrls.length,
      missingMetadata: sources.bibliography.length, limitedEvidence: sources.limitedEvidence.length,
      recipes: catalog.recipesById.size, uncitedRecipes: recipes.uncitedRecipes.length,
      recipeReviewItems: recipes.recipeReview.length, backlog: backlog.length,
    },
    warnings: metrics.warnings,
    lists: { ...metrics.lists, baseline: [baseline] },
    sections: {
      byAge: coverage(catalog.elementsByEra), byCategory: coverage(catalog.elementsByCategory),
      missingHistories, ...changes,
      bySourceType: counts(catalog.sources.map((source) => source.sourceType)),
      byInstitution: counts(catalog.sources.map((source) => source.institution)),
      ...sources, ...recipes, chronology, disputedEvidence, backlog,
    },
  }
}
