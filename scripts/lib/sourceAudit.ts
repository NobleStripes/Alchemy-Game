import type { RuntimeCatalog } from '../../src/game/content/runtimeCatalog.ts'
import type { HistoricalResearchRecord } from '../../src/game/content/schema.ts'

export function claimSources(record: HistoricalResearchRecord) {
  return new Set([
    record.historicalOverview, record.manufactureOrUse, record.historicalSignificance, record.agePlacement,
    ...record.approximateDates, ...record.archaeologicalEvidence, ...record.independentDevelopments,
    ...record.relatedDiscoveries,
  ].flatMap((claim) => claim.sourceIds))
}

function urlKey(value: string) {
  const url = new URL(value)
  url.hash = ''
  url.searchParams.sort()
  return url.host + url.pathname.replace(/\/$/, '') + url.search
}

export function sourceAudit(catalog: RuntimeCatalog) {
  const uses = catalog.histories.map((record) => ({
    id: record.elementId, claims: claimSources(record),
    leads: new Set(record.furtherResearch.flatMap((lead) => lead.sourceIds)),
  }))
  const urls = new Map<string, Set<string>>()
  const receipts = catalog.sources.map((source) => {
    const { id, title, url, verification } = source
    for (const address of verification.status === 'verified' ? [url, verification.accessedUrl] : [url]) {
      const key = urlKey(address)
      const ids = urls.get(key) ?? new Set<string>()
      ids.add(id)
      urls.set(key, ids)
    }
    const missing = []
    if (!source.authors.length) missing.push('named authors')
    if (!source.publicationDate) missing.push('publication date')
    return {
      id, title, url, institution: source.institution, type: source.sourceType, missing,
      access: verification.status === 'verified' ? verification.accessLevel : 'pending',
      date: verification.status === 'verified' ? verification.checkedOn : verification.attemptedOn,
      consulted: verification.status === 'verified' ? verification.accessedUrl : '',
      receipt: verification.status === 'verified' ? verification.locator : verification.reason,
      histories: uses.filter((use) => use.claims.has(id)).map((use) => use.id).sort(),
      leads: uses.filter((use) => use.leads.has(id)).map((use) => use.id).sort(),
      recipes: catalog.recipeReviews.filter((review) => review.sourceIds.includes(id)).map((review) => review.recipeId).sort(),
    }
  })
  const limitedEvidence = uses.flatMap(({ id, claims }) => {
    const abstracts = [...claims].filter((key) => {
      const verification = catalog.sourcesById.get(key)?.verification
      return verification?.status === 'verified' && verification.accessLevel === 'abstract-only'
    })
    if (claims.size > 1 && !abstracts.length) return []
    return [{ id, claimSources: [...claims].sort(), abstracts, singleSource: claims.size === 1 }]
  })
  return {
    pendingSources: receipts.filter((row) => row.access === 'pending'),
    accessReceipts: receipts.filter((row) => row.access !== 'pending'),
    bibliography: receipts.filter((row) => row.missing.length).map(({ id, title, institution, missing, histories, recipes }) =>
      ({ id, title, institution, missing, histories, recipes })),
    duplicateUrls: [...urls].filter(([, ids]) => ids.size > 1).map(([url, ids]) => ({ url, ids: [...ids].sort() })),
    sharedSources: receipts.filter((row) => row.histories.length > 1).map(({ id, histories }) => ({ id, histories })),
    unreferencedSources: receipts.filter((row) => !row.histories.length && !row.leads.length && !row.recipes.length),
    limitedEvidence,
  }
}
