import type { RuntimeCatalog } from '../content/runtimeCatalog'

// Pass only the age delta for unlock notices, or all unlocked ages for remaining uses.
export function getNewUseIds(
  catalog: Pick<RuntimeCatalog, 'recipesByIngredient' | 'elementEraById'>,
  discoveredIds: readonly string[],
  performedRecipeIds: readonly string[],
  eraIds: readonly string[],
): string[] {
  const performed = new Set(performedRecipeIds)
  const ages = new Set(eraIds)
  return discoveredIds.filter((id) => catalog.recipesByIngredient.get(id)?.some((recipe) => {
    const era = catalog.elementEraById.get(recipe.result)
    return era !== undefined && ages.has(era) && !performed.has(recipe.id)
  }))
}
