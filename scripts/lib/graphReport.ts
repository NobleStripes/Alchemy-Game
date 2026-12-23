import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'
import { alternateDependencies, downstream } from './dependencies.ts'
import { depthReport } from './discoveryDepth.ts'
import { analyzeGraph } from './graphAnalysis.ts'
import { removalAnalysis } from './removalAnalysis.ts'

export function graphReport() {
  const { errors } = analyzeGraph()
  const { baseline, removals } = removalAnalysis(catalog)
  const depths = depthReport(catalog)
  const alternatives = alternateDependencies(catalog).map((row) => ({
    ...row,
    gatedPrerequisites: removals.filter(({ id, lostDiscoveries }) =>
      id !== row.result && lostDiscoveries.includes(row.result)).map(({ id }) => id).sort(),
  }))
  const dependencies = [...catalog.recipesByIngredient].map(([id, uses]) => {
    const direct = [...new Set(uses.map((recipe) => recipe.result))].sort()
    const ages = [...new Set(direct.map((result) => catalog.elementEraById.get(result) ?? 'unknown'))]
    const categories = [...new Set(direct.map((result) => catalog.elementsById.get(result)?.category ?? 'unknown'))]
    const transitive = downstream(catalog, id)
    const branches = catalog.collections.filter((collection) => direct.every((result) =>
      collection.elementIds.includes(result))).map((collection) => collection.id)
    return {
      id, uses: uses.length, ages, categories, branches, downstreamCount: transitive.length,
      recipes: uses.map((recipe) => recipe.id), direct, transitive,
    }
  }).sort((a, b) => b.uses - a.uses)
  const critical = removals.filter((row) => row.critical)
  const bottlenecks = critical.map(({ id, role, discoveryLoss, recipeLoss, blockedAges, lostCompletions, blockedMilestones }) =>
    ({ id, role, discoveryLoss, recipeLoss, blockedAges, lostCompletions, blockedMilestones }))
  const optional = new Set(removals.filter((row) => !row.critical && row.role === 'crafted').map((row) => row.id))
  const singleUse = dependencies.filter((row) => row.uses === 1).map((row) => row.id).sort()
  const terminal = [...catalog.terminalElementIds].sort()
  const unused = catalog.elements.filter(({ id }) =>
    !catalog.recipesByIngredient.has(id) && !catalog.recipesByResult.has(id))
  const blockedCycles = [...baseline.unreachable].filter((id) => {
    const pending = new Set([id])
    for (const input of pending) {
      for (const { result } of catalog.recipesByIngredient.get(input) ?? []) {
        if (result === id) return true
        if (baseline.unreachable.has(result)) pending.add(result)
      }
    }
    return false
  })
  if (blockedCycles.length) errors.push(`Unseeded recipe cycles involve: ${blockedCycles.sort().join(', ')}.`)
  const review = [
    ...dependencies.filter((row) => row.uses >= 10).map((row) => `High usage: ${row.id} (${row.uses} recipes)`),
    ...depths.shortcuts.filter((row) => row.bypassedLevels >= 5)
      .map((row) => `Shortcut: ${row.faster} vs ${row.slower} (${row.bypassedLevels} levels)`),
    ...depths.discoveries.filter((row) => optional.has(row.id) && row.gated !== null && row.gated >= 22)
      .map((row) => `Long optional chain: ${row.id} (depth ${row.gated})`),
  ]
  return {
    summary: {
      reachable: baseline.reachable.size, unreachable: baseline.unreachable.size,
      unlockedAges: baseline.unlockedEras.size, completedAges: baseline.completed.size,
      terminal: terminal.length, singleUse: singleUse.length,
      critical: critical.length, indirectBottlenecks: critical.filter((row) => row.role === 'crafted').length,
      independentResults: alternatives.filter((row) => row.independentPairs.length).length,
      distinctCraftChains: alternatives.filter((row) => row.distinctCraftChains.length).length,
      sharedPrerequisites: alternatives.filter((row) => row.shared.length).length,
    },
    errors,
    warnings: unused.map(({ id }) => `Unused element: ${id}`),
    lists: {
      blockedRequirements: [...baseline.blockedRequirements].map(([id, missing]) => `${id}: ${missing.join(', ')}`),
      editorialReview: review,
      terminalIdeas: terminal, singleUseIdeas: singleUse,
      multiAgeIngredients: dependencies.filter((row) => row.ages.length >= 3).map((row) => row.id),
      singleCategoryIngredients: dependencies.filter((row) => row.categories.length === 1).map((row) => row.id),
      singleCollectionIngredients: dependencies.filter((row) => row.branches.length === 1)
        .map((row) => `${row.id}: ${row.branches[0]}`),
      indirectBottlenecks: critical.filter((row) => row.role === 'crafted').map((row) => row.id),
    },
    sections: {
      ages: depths.ages, shallowest: depths.shallowest, deepest: depths.deepest,
      shortcuts: depths.shortcuts, bottlenecks, alternatives, discoveries: depths.discoveries, dependencies, removals,
    },
  }
}
