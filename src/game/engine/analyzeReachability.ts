import type { ElementDefinition, EraDefinition, RecipeDefinition } from '../domain/types.ts'

export function analyzeReachability(
  elements: readonly ElementDefinition[],
  recipes: readonly RecipeDefinition[],
  eras: readonly EraDefinition[],
  disabledId?: string,
) {
  const elementEra = new Map(elements.map(({ id, era }) => [id, era]))
  const reachable = new Set(elements.filter((item) => item.starter && item.id !== disabledId).map(({ id }) => id))
  const unlockedEras = new Set([eras[0]?.id].filter(Boolean))
  const reachableRecipes = new Set<string>()
  let changed = true
  while (changed) {
    changed = false
    for (const era of eras) {
      if (!unlockedEras.has(era.id) && era.unlockRequires.every((id) => reachable.has(id))) {
        unlockedEras.add(era.id)
        changed = true
      }
      if (!unlockedEras.has(era.id)) continue
      for (const id of era.grants) {
        if (id !== disabledId && !reachable.has(id)) {
          reachable.add(id)
          changed = true
        }
      }
    }
    for (const recipe of recipes) {
      if (recipe.result === disabledId || !unlockedEras.has(elementEra.get(recipe.result) ?? '') ||
        !recipe.inputs.every((id) => reachable.has(id))) continue
      reachableRecipes.add(recipe.id)
      if (!reachable.has(recipe.result)) {
        reachable.add(recipe.result)
        changed = true
      }
    }
  }

  const unreachable = new Set(elements.map(({ id }) => id).filter((id) => !reachable.has(id)))
  const blockedRequirements = new Map(eras.filter(({ id }) => !unlockedEras.has(id))
    .map((era) => [era.id, era.unlockRequires.filter((id) => !reachable.has(id))]))
  return { reachable, unlockedEras, reachableRecipes, unreachable, blockedRequirements }
}
