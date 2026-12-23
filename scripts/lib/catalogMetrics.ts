import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'
import { analyzeReachability } from '../../src/game/engine/analyzeReachability.ts'
import { analyzeGraph, individuallyOptional } from './graphAnalysis.ts'
import { recipeMetrics } from './recipeMetrics.ts'

export function catalogMetrics() {
  const graph = analyzeGraph()
  const { selfCombinationIds, multipleRouteResultIds } = recipeMetrics().lists
  const { reachable } = analyzeReachability(catalog.elements, catalog.recipes, catalog.eras)
  const optional = graph.errors.length ? null : individuallyOptional(catalog)
  const elementIds = [...catalog.elementsById.keys()].sort()
  const recipeIds = [...catalog.recipesById.keys()].sort()
  const grantedIds = [...new Set(catalog.eras.flatMap((era) => era.grants))].sort()
  const ingredientUsage = elementIds.map((id) => {
    const { name, era, category } = catalog.elementsById.get(id)!
    const uses = catalog.recipesByIngredient.get(id) ?? []
    return {
      id, name, era, category,
      outgoingRecipes: uses.length,
      incomingRecipes: catalog.recipesByResult.get(id)?.length ?? 0,
      resultCount: new Set(uses.map(({ result }) => result)).size,
      crossAgeUses: uses.filter(({ result }) => catalog.elementEraById.get(result) !== era).length,
      terminal: catalog.terminalElementIds.has(id),
      hasHistory: catalog.researchByElementId.has(id),
    }
  })
  const ages = catalog.eras.map((era) => {
    const members = ingredientUsage.filter((item) => item.era === era.id)
    const histories = members.filter((item) => item.hasHistory).length
    return {
      id: era.id, name: era.name, elements: members.length,
      recipes: members.reduce((sum, item) => sum + item.incomingRecipes, 0),
      discoveryGoal: era.discoveryGoal, unlockRequires: era.unlockRequires, grants: era.grants,
      terminal: members.filter((item) => item.terminal).length,
      singleUse: members.filter((item) => item.outgoingRecipes === 1).length,
      histories, coverage: members.length ? `${(100 * histories / members.length).toFixed(1)}%` : 'n/a',
      crossAgeUses: members.reduce((sum, item) => sum + item.crossAgeUses, 0),
      reachable: members.filter(({ id }) => reachable.has(id)).length,
      individuallyOptional: optional ? members.filter(({ id }) => optional.has(id)).length : 'unknown',
    }
  })
  const routes = recipeIds.map((id) => {
    const { inputs, result } = catalog.recipesById.get(id)!
    return {
      id, inputs, result,
      inputEras: inputs.map((input) => catalog.elementEraById.get(input) ?? 'unknown'),
      resultEra: catalog.elementEraById.get(result) ?? 'unknown',
    }
  })
  const crossAgeRecipes = routes.filter(({ inputEras, resultEra }) => inputEras.some((era) => era !== resultEra))
  const alternateRecipes = multipleRouteResultIds.map((result) => ({
    result, recipeIds: catalog.recipesByResult.get(result)!.map(({ id }) => id).sort(),
  }))
  const singleUseIds = ingredientUsage.filter((item) => item.outgoingRecipes === 1).map(({ id }) => id)
  return {
    summary: {
      ...graph.summary,
      categories: catalog.elementsByCategory.size,
      starters: catalog.starterElementIds.length,
      granted: grantedIds.length,
      craftable: catalog.recipesByResult.size,
      singleUse: singleUseIds.length,
      multiUse: ingredientUsage.filter((item) => item.outgoingRecipes > 1).length,
      selfCombinations: selfCombinationIds.length,
      multipleRouteResults: multipleRouteResultIds.length,
      alternativeRoutes: alternateRecipes.reduce((sum, row) => sum + row.recipeIds.length - 1, 0),
      crossAgeRecipes: crossAgeRecipes.length,
      challenges: catalog.challenges.length,
      histories: catalog.histories.length,
      reviews: catalog.recipeReviews.length,
    },
    lists: {
      elementIds, recipeIds, grantedIds, singleUseIds, selfCombinationIds,
      starterIds: [...catalog.starterElementIds].sort(),
      individuallyOptionalIds: optional ? [...optional].sort() : [],
      terminalElementIds: [...catalog.terminalElementIds].sort(),
    },
    tables: { ages, ingredientUsage, alternateRecipes, crossAgeRecipes },
    errors: graph.errors,
  }
}
