import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'
import { analyzeGraph } from './graphAnalysis.ts'

export function catalogMetrics() {
  const graph = analyzeGraph()
  return {
    summary: {
      ...graph.summary,
      starters: catalog.starterElementIds.length,
      challenges: catalog.challenges.length,
      histories: catalog.histories.length,
      reviews: catalog.recipeReviews.length,
    },
    lists: {
      elementIds: [...catalog.elementsById.keys()].sort(),
      recipeIds: [...catalog.recipesById.keys()].sort(),
      terminalElementIds: [...catalog.terminalElementIds].sort(),
    },
    errors: graph.errors,
  }
}
