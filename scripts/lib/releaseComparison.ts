import { isDeepStrictEqual } from 'node:util'
import type { Snapshot } from './releaseSnapshot.ts'

export function difference(left: string[], right: string[]) {
  const known = new Set(right)
  return left.filter((id) => !known.has(id)).sort()
}

export function compareReleases(before: Snapshot, after: Snapshot) {
  const changes: Record<string, string[]> = {}
  function compare<T>(kind: string, a: Record<string, T>, b: Record<string, T>, fields: Record<string, (item: T) => unknown>) {
    changes[`added${kind}Ids`] = difference(Object.keys(b), Object.keys(a))
    changes[`removed${kind}Ids`] = difference(Object.keys(a), Object.keys(b))
    for (const [field, read] of Object.entries(fields)) {
      changes[field] = Object.keys(b).sort().flatMap((id) => {
        if (!Object.hasOwn(a, id)) return []
        const old = read(a[id])
        const next = read(b[id])
        return isDeepStrictEqual(old, next) ? [] : [`${id}: ${JSON.stringify(old)} -> ${JSON.stringify(next)}`]
      })
    }
  }
  compare('Element', before.elements, after.elements, {
    renamedElements: (element) => element.name, changedAges: (element) => element.era,
  })
  compare('Recipe', before.recipes, after.recipes, {
    changedPairs: (recipe) => recipe.pair, changedResults: (recipe) => recipe.result,
    changedClassifications: (recipe) => recipe.classification,
  })
  compare('Age', before.ages, after.ages, { changedGates: (age) => age })
  compare('Source', before.sources, after.sources, { changedVerification: (status) => status })
  changes.addedHistoryIds = difference(after.historyIds, before.historyIds)
  changes.removedHistoryIds = difference(before.historyIds, after.historyIds)
  const retained = Object.keys(after.elements).filter((id) => Object.hasOwn(before.elements, id)).sort()
  changes.newlyTerminal = retained.filter((id) => after.elements[id].terminal && !before.elements[id].terminal)
  changes.newlyUseful = retained.filter((id) => after.elements[id].ingredient && !before.elements[id].ingredient)
  changes.changedFingerprints = Object.keys(after.fingerprints).filter((key) =>
    after.fingerprints[key] !== before.fingerprints[key]).sort()
  changes.changedTotals = Object.keys(after.totals).sort().filter((key) => before.totals[key] !== after.totals[key])
    .map((key) => `${key}: ${before.totals[key]} -> ${after.totals[key]}`)
  return changes
}
