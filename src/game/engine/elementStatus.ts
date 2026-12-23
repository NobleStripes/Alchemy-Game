import type { ElementDefinition, RecipeDefinition } from '../domain/types.ts'

export function indexOutgoingRecipes(recipes: readonly RecipeDefinition[]) {
  const outgoing = new Map<string, RecipeDefinition[]>()
  for (const recipe of recipes) {
    for (const id of new Set(recipe.inputs)) {
      const uses = outgoing.get(id)
      if (uses) uses.push(recipe)
      else outgoing.set(id, [recipe])
    }
  }
  return outgoing
}

export function getExhaustedElements(
  recipes: readonly RecipeDefinition[],
  unlockedElements: Set<string>,
): Set<string> {
  const ingredients = new Set(recipes.flatMap((recipe) => recipe.inputs))
  return new Set(recipes
    .map((recipe) => recipe.result)
    .filter((id) => unlockedElements.has(id) && !ingredients.has(id)))
}

export function getTemporarilyExhaustedElements(
  recipes: readonly RecipeDefinition[] | ReadonlyMap<string, readonly RecipeDefinition[]>,
  discoveredElements: ReadonlySet<string>,
  performedRecipes: ReadonlySet<string>,
  unlockedEras: ReadonlySet<string>,
  elementEras: ReadonlyMap<string, string>,
): Set<string> {
  const outgoing = 'get' in recipes ? recipes : indexOutgoingRecipes(recipes)
  const exhausted = new Set<string>()
  for (const id of discoveredElements) {
    let allAvailableUsesPerformed = false
    for (const recipe of outgoing.get(id) ?? []) {
      const era = elementEras.get(recipe.result)
      if (!era || !unlockedEras.has(era)) continue
      if (!performedRecipes.has(recipe.id)) {
        allAvailableUsesPerformed = false
        break
      }
      allAvailableUsesPerformed = true
    }
    if (allAvailableUsesPerformed) exhausted.add(id)
  }
  return exhausted
}

export function getGraphMetrics(elements: ElementDefinition[], recipes: RecipeDefinition[]) {
  const ingredients = new Set(recipes.flatMap((recipe) => recipe.inputs))
  const terminal = getExhaustedElements(recipes, new Set(elements.map((element) => element.id)))
  return {
    total: elements.length,
    ingredients: elements.filter((element) => ingredients.has(element.id)).length,
    terminal: terminal.size,
    unused: elements.filter((element) => !ingredients.has(element.id) && !terminal.has(element.id)).length,
  }
}
