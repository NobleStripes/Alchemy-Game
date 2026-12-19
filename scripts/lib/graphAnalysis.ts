import { collections, elements, eras, recipes } from '../../src/game/content/index.ts'
import { getGraphMetrics } from '../../src/game/engine/elementStatus.ts'
import { validateContent } from '../../src/game/engine/validateContent.ts'

export function analyzeGraph() {
  const { total, ingredients, terminal, unused } = getGraphMetrics(elements, recipes)
  return {
    summary: { elements: total, recipes: recipes.length, eras: eras.length, collections: collections.length,
      ingredients, terminal, unused },
    errors: validateContent(elements, recipes, eras, collections),
  }
}
