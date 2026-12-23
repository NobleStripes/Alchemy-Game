import type { RuntimeCatalog } from '../../game/content/runtimeCatalog'
import { pairKey } from '../../game/engine/resolveCombination'
import type { ExperimentEntry } from '../../game/state/persistence'

export interface ExperimentFilters {
  outcome: ExperimentEntry['outcome'] | 'all' | 'retry'
  ingredient: string
  search: string
  order: 'newest' | 'oldest'
  grouped: boolean
}

export function experimentRows(
  history: readonly ExperimentEntry[],
  catalog: RuntimeCatalog,
  discoveries: ReadonlySet<string>,
  unlockedEraIds: readonly string[],
  filters: ExperimentFilters,
) {
  const query = filters.search.trim().toLocaleLowerCase()
  const rows = history.flatMap((entry) => {
    const retry = entry.outcome === 'locked' && !!entry.lockedEraId && unlockedEraIds.includes(entry.lockedEraId)
    if (filters.outcome === 'retry' ? !retry : filters.outcome !== 'all' && filters.outcome !== entry.outcome) return []
    if (filters.ingredient && !entry.inputs.includes(filters.ingredient)) return []

    const first = catalog.elementsById.get(entry.inputs[0])
    const second = catalog.elementsById.get(entry.inputs[1])
    if (!first || !second || !discoveries.has(first.id) || !discoveries.has(second.id)) return []
    const result = (entry.outcome === 'discovery' || entry.outcome === 'known') &&
      entry.resultId && discoveries.has(entry.resultId) ? catalog.elementsById.get(entry.resultId) : undefined
    if (query && ![first, second, result].some((element) => element?.name.toLocaleLowerCase().includes(query))) return []
    return [{ entry, first, second, result, retry, count: 1 }]
  })
  if (filters.order === 'newest') rows.reverse()
  if (!filters.grouped) return rows

  const pairs = new Map<string, typeof rows[number]>()
  for (const row of rows) {
    const key = pairKey(...row.entry.inputs)
    const representative = pairs.get(key)
    if (representative) representative.count++
    else pairs.set(key, row)
  }
  return [...pairs.values()]
}
