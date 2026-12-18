import type { HistoricalResearchRecord } from '../content/research'
import type { RuntimeCatalog } from '../content/runtimeCatalog'
import type { ElementDefinition } from '../domain/types'

export const dateLabels = {
  'dated-evidence': 'Dated evidence',
  'earliest-known-evidence': 'Earliest known evidence, not an invention date',
  'regional-development': 'Regional development',
  'widespread-adoption': 'Widespread adoption',
  undated: 'Undated',
}
export const evidenceLabels = {
  attested: 'Documented evidence',
  hypothesis: 'Hypothesis',
  disputed: 'Contested interpretation',
}
function citedSources(record: HistoricalResearchRecord, discoveredIds: readonly string[]) {
  return new Set([
    ...record.historicalOverview.sourceIds,
    ...record.manufactureOrUse.sourceIds,
    ...record.agePlacement.sourceIds,
    ...record.historicalSignificance.sourceIds,
    ...record.approximateDates.flatMap((entry) => entry.sourceIds),
    ...record.archaeologicalEvidence.flatMap((entry) => entry.sourceIds),
    ...record.independentDevelopments.flatMap((entry) => entry.sourceIds),
    ...record.relatedDiscoveries
      .filter((link) => discoveredIds.includes(link.elementId))
      .flatMap((link) => link.sourceIds),
  ])
}

export function entrySources(record: HistoricalResearchRecord, discoveredIds: readonly string[], catalog: RuntimeCatalog) {
  const citedIds = citedSources(record, discoveredIds)
  return catalog.sources.filter((source) => citedIds.has(source.id))
}

function historicalSearchText(record: HistoricalResearchRecord, discoveredIds: readonly string[], catalog: RuntimeCatalog) {
  return [
    record.historicalOverview.text,
    record.manufactureOrUse.text,
    record.historicalSignificance.text,
    record.agePlacement.text,
    ...record.associatedRegions,
    ...record.approximateDates.flatMap((entry) => [
      entry.dateRange, dateLabels[entry.dateType], ...entry.regions, entry.note,
    ]),
    ...record.archaeologicalEvidence.flatMap((entry) => [
      entry.text, evidenceLabels[entry.interpretation], entry.evidenceType,
    ]),
    ...record.independentDevelopments.flatMap((entry) => [...entry.regions, entry.text]),
    ...record.historicalUncertainty,
    ...record.gameplaySimplifications,
    ...record.relatedDiscoveries
      .filter((link) => discoveredIds.includes(link.elementId))
      .flatMap((link) => [catalog.elementsById.get(link.elementId)!.name, link.explanation]),
    ...[...citedSources(record, discoveredIds)].flatMap((id) => {
      const source = catalog.sourcesById.get(id)
      return source ? [source.title, source.institution, ...source.authors] : []
    }),
  ].join(' ')
}

export function searchHistories(
  query: string, discovered: readonly ElementDefinition[], discoveredIds: readonly string[], catalog: RuntimeCatalog,
) {
  const searchTerms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return discovered
    .filter((element) => {
      if (searchTerms.length === 0) return true
      const research = catalog.researchByElementId.get(element.id)
      const text = [
        element.name,
        research ? historicalSearchText(research, discoveredIds, catalog) : '',
      ].join(' ').toLowerCase()
      return searchTerms.every((term) => text.includes(term))
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}
