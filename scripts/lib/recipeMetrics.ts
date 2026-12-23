import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'

export function recipeMetrics() {
  const selfCombinationIds = catalog.recipes.filter(({ inputs }) => inputs[0] === inputs[1])
    .map(({ id }) => id).sort()
  const multipleRouteResultIds = [...catalog.recipesByResult].filter(([, routes]) => routes.length > 1)
    .map(([id]) => id).sort()
  const classifications = new Map<string, number>()
  for (const { classification } of catalog.recipeReviews) {
    classifications.set(classification, (classifications.get(classification) ?? 0) + 1)
  }
  return {
    summary: {
      recipes: catalog.recipes.length,
      results: catalog.recipesByResult.size,
      selfCombinations: selfCombinationIds.length,
      multipleRouteResults: multipleRouteResultIds.length,
      ...Object.fromEntries([...classifications.keys()].sort().map((key) => [key, classifications.get(key)!])),
    },
    lists: { selfCombinationIds, multipleRouteResultIds },
  }
}
