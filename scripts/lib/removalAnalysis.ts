import type { RuntimeCatalog } from '../../src/game/content/runtimeCatalog.ts'
import { analyzeReachability } from '../../src/game/engine/analyzeReachability.ts'
import { isEraChallengeComplete } from '../../src/game/engine/insightRules.ts'

function completion(catalog: RuntimeCatalog, disabledId?: string) {
  const graph = analyzeReachability(catalog.elements, catalog.recipes, catalog.eras, disabledId)
  const ids = [...graph.reachable]
  const completed = new Set(catalog.eras.filter((era) =>
    graph.unlockedEras.has(era.id) && isEraChallengeComplete(era, ids, catalog.elements)).map((era) => era.id))
  return { ...graph, completed }
}

function lost(before: ReadonlySet<string>, after: ReadonlySet<string>) {
  return [...before].filter((id) => !after.has(id)).sort()
}

export function removalAnalysis(catalog: RuntimeCatalog) {
  const baseline = completion(catalog)
  const milestones = new Set(catalog.eras.flatMap((era) => era.landmarkIds))
  const required = new Set([...milestones, ...catalog.eras.flatMap((era) => era.unlockRequires)])
  const automatic = new Set([...catalog.starterElementIds, ...catalog.eras.flatMap((era) => era.grants)])
  const removals = [...catalog.elementsById.keys()].sort().map((id) => {
    const after = completion(catalog, id)
    const lostDiscoveries = lost(baseline.reachable, after.reachable)
    const lostRecipes = lost(baseline.reachableRecipes, after.reachableRecipes)
    const blockedAges = lost(baseline.unlockedEras, after.unlockedEras)
    const lostCompletions = lost(baseline.completed, after.completed)
    const blockedMilestones = lostDiscoveries.filter((item) => milestones.has(item))
    const critical = blockedAges.length > 0 || lostCompletions.length > 0 || blockedMilestones.length > 0
    const role = required.has(id) ? 'explicit requirement' : automatic.has(id) ? 'automatic' : 'crafted'
    return {
      id, role, critical, discoveryLoss: lostDiscoveries.length, recipeLoss: lostRecipes.length,
      blockedAges, lostCompletions, blockedMilestones, lostDiscoveries, lostRecipes,
    }
  })
  removals.sort((a, b) => b.discoveryLoss - a.discoveryLoss)
  return { baseline, removals }
}
