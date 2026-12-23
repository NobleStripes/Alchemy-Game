import type { RuntimeCatalog } from '../../../game/content/runtimeCatalog'
import type { ElementDefinition } from '../../../game/domain/types'
import { chronologyStatus, earliestEvidence } from './chronology'

export const emptyFilters = {
  age: '', category: '', region: '', evidence: '', chronology: '', reading: '', research: '', bookmarked: false,
}
export type Filters = typeof emptyFilters

export const sortLabels = {
  ascending: 'Alphabetical A-Z', descending: 'Alphabetical Z-A', age: 'Gameplay age',
  unread: 'Unread first', recent: 'Recently viewed', category: 'Category', earliest: 'Earliest documented evidence',
}
export type Sort = keyof typeof sortLabels

// Only equivalent site names. Do not expand geographic hierarchies or split compound labels.
const regionAliases = new Map([
  ['Athens, Greece', 'Athens'],
  ['Malqata, Thebes, Egypt', 'Malqata, Egypt'],
  ['Sion, Valais, Switzerland', 'Sion, Switzerland'],
])

export function regionKey(label: string) {
  return regionAliases.get(label) ?? label
}

export function atlasOptions(elements: readonly ElementDefinition[], catalog: RuntimeCatalog) {
  const regions = new Set<string>()
  const categories = new Set<string>()
  for (const element of elements) {
    categories.add(element.category)
    for (const label of catalog.researchByElementId.get(element.id)?.associatedRegions ?? []) {
      regions.add(regionKey(label))
    }
  }
  return { regions: [...regions].sort(), categories: [...categories].sort() }
}

export function filterAndSort(
  elements: readonly ElementDefinition[], catalog: RuntimeCatalog, filters: Filters, sort: Sort,
  readIds: readonly string[], bookmarks: readonly string[], recent: readonly string[],
) {
  const read = new Set(readIds)
  const records = catalog.researchByElementId
  const matches = elements.filter(({ id, era, category }) => {
    const record = records.get(id)
    return (!filters.age || era === filters.age)
      && (!filters.category || category === filters.category)
      && (!filters.region || record?.associatedRegions.some((label) => regionKey(label) === filters.region))
      && (!filters.evidence || record?.archaeologicalEvidence.some((item) => item.interpretation === filters.evidence))
      && (!filters.chronology || chronologyStatus(record) === filters.chronology)
      && (!filters.research || (record ? 'researched' : 'awaiting') === filters.research)
      && (!filters.reading || (record && (read.has(id) ? 'read' : 'unread') === filters.reading))
      && (!filters.bookmarked || (record && bookmarks.includes(id)))
  })
  const rank = new Map(recent.map((id, index) => [id, index]))
  function order({ id, era }: ElementDefinition) {
    switch (sort) {
      case 'age': return catalog.eras.findIndex((age) => age.id === era)
      case 'unread': return !records.has(id) ? 2 : Number(read.has(id))
      case 'recent': return rank.get(id) ?? recent.length
      case 'earliest': return earliestEvidence(records.get(id)) ?? Infinity
      default: return 0
    }
  }
  return matches.map((element) => ({ element, value: order(element) }))
    .sort(({ element: a, value: left }, { element: b, value: right }) => {
      const primary = sort === 'category' ? a.category.localeCompare(b.category) : left - right
      return primary || (sort === 'descending' ? -1 : 1) * a.name.localeCompare(b.name)
    })
    .map(({ element }) => element)
}
