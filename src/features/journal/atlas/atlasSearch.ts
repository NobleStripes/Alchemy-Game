import type { HistoricalResearchRecord } from '../../../game/content/research'
import type { RuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { dateLabels, evidenceLabels } from './atlasLabels'

export function visibleRelationships(record: HistoricalResearchRecord, discovered: ReadonlySet<string>) {
  return record.relatedDiscoveries.filter((link) => discovered.has(link.elementId))
}

export function citedSources(record: HistoricalResearchRecord, discovered: ReadonlySet<string>) {
  return new Set([
    ...record.historicalOverview.sourceIds,
    ...record.manufactureOrUse.sourceIds,
    ...record.agePlacement.sourceIds,
    ...record.historicalSignificance.sourceIds,
    ...record.approximateDates.flatMap((entry) => entry.sourceIds),
    ...record.archaeologicalEvidence.flatMap((entry) => entry.sourceIds),
    ...record.independentDevelopments.flatMap((entry) => entry.sourceIds),
    ...visibleRelationships(record, discovered)
      .flatMap((link) => link.sourceIds),
  ])
}

export function entrySources(record: HistoricalResearchRecord, discovered: ReadonlySet<string>, catalog: RuntimeCatalog) {
  const citedIds = citedSources(record, discovered)
  return catalog.sources.filter((source) => citedIds.has(source.id))
}

function historicalSearchText(record: HistoricalResearchRecord, discovered: ReadonlySet<string>, catalog: RuntimeCatalog) {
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
    ...visibleRelationships(record, discovered)
      .flatMap((link) => [catalog.elementsById.get(link.elementId)!.name, link.explanation]),
    ...[...citedSources(record, discovered)].flatMap((id) => {
      const source = catalog.sourcesById.get(id)
      return source ? [source.title, source.institution, ...source.authors] : []
    }),
  ].join(' ')
}

export function normalizeSearchText(text: string) {
  return text.normalize('NFD')
    .toLowerCase()
    .replace(/\p{M}+/gu, '')
    .replace(/\u03c2/g, '\u03c3')
    .replace(/['\u2018\u2019\u02bb\u02bc\u02bf\u02be`]/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function createAtlasIndex(catalog: RuntimeCatalog, discovered: ReadonlySet<string>) {
  return catalog.elements
    .filter((element) => discovered.has(element.id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((element) => {
      const record = catalog.researchByElementId.get(element.id)
      const notes = record ? historicalSearchText(record, discovered, catalog) : ''
      return { element, text: normalizeSearchText(`${element.name} ${notes}`) }
    })
}

export function searchHistories(query: string, index: ReturnType<typeof createAtlasIndex>) {
  const normalized = normalizeSearchText(query)
  if (!normalized && query.trim()) return []
  const terms = normalized.split(' ')
  return index.filter(({ text }) => terms.every((term) => text.includes(term))).map(({ element }) => element)
}
