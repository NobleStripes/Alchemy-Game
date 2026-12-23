import { collections, elements, eras, recipes } from '../../src/game/content/index.ts'
import { getGraphMetrics } from '../../src/game/engine/elementStatus.ts'
import type { RuntimeCatalog } from '../../src/game/content/runtimeCatalog.ts'
import { isEraChallengeComplete } from '../../src/game/engine/insightRules.ts'
import { validateContent } from '../../src/game/engine/validateContent.ts'
import { analyzeReachability } from '../../src/game/engine/analyzeReachability.ts'

export function individuallyOptional(catalog: RuntimeCatalog) {
  const automatic = new Set([...catalog.starterElementIds, ...catalog.eras.flatMap((era) => era.grants)])
  const optional = new Set<string>()
  for (const id of catalog.recipesByResult.keys()) {
    if (automatic.has(id)) continue
    const { reachable, unlockedEras } = analyzeReachability(catalog.elements, catalog.recipes, catalog.eras, id)
    const ids = [...reachable]
    if (catalog.eras.every((era) => unlockedEras.has(era.id) && isEraChallengeComplete(era, ids, catalog.elements))) {
      optional.add(id)
    }
  }
  return optional
}

export function analyzeGraph() {
  const { total, ingredients, terminal, unused } = getGraphMetrics(elements, recipes)
  return {
    summary: { elements: total, recipes: recipes.length, eras: eras.length, collections: collections.length,
      ingredients, terminal, unused },
    errors: validateContent(elements, recipes, eras, collections),
  }
}
