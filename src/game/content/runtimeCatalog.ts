import { elements, recipes, eras, collections } from './index.ts'
import { historicalResearch } from './research.ts'
import { recipeReviews } from './recipeReviews.ts'
import { challenges } from './challenges.ts'
import rawKnowledgeCards from './knowledgeCards.json' with { type: 'json' }
import { createKnowledgeCardsSchema } from './knowledgeCards.ts'
import { createRecipeIndex } from '../engine/resolveCombination.ts'
import { indexOutgoingRecipes } from '../engine/elementStatus.ts'
import type { ElementDefinition, RecipeDefinition, EraDefinition, CollectionDefinition } from '../domain/types.ts'
import type { HistoricalResearchRecord, HistoricalResearchSource, KnowledgeCardContent } from './schema.ts'
import type { ChallengeDefinition } from './challenges.ts'

export interface RuntimeCatalog {
  readonly elements: readonly ElementDefinition[]
  readonly recipes: readonly RecipeDefinition[]
  readonly eras: readonly EraDefinition[]
  readonly collections: readonly CollectionDefinition[]
  readonly sources: readonly HistoricalResearchSource[]
  readonly histories: readonly HistoricalResearchRecord[]
  readonly recipeReviews: readonly (typeof recipeReviews.reviews)[number][]
  readonly challenges: readonly ChallengeDefinition[]
  readonly elementsById: ReadonlyMap<string, ElementDefinition>
  readonly elementsByEra: ReadonlyMap<string, readonly ElementDefinition[]>
  readonly elementsByCategory: ReadonlyMap<string, readonly ElementDefinition[]>
  readonly elementEraById: ReadonlyMap<string, string>
  readonly recipesById: ReadonlyMap<string, RecipeDefinition>
  readonly recipesByIngredient: ReadonlyMap<string, readonly RecipeDefinition[]>
  readonly recipesByResult: ReadonlyMap<string, readonly RecipeDefinition[]>
  readonly sourcesById: ReadonlyMap<string, HistoricalResearchSource>
  readonly terminalElementIds: ReadonlySet<string>
  readonly researchByElementId: ReadonlyMap<string, HistoricalResearchRecord>
  readonly knowledgeCardsByElementId: ReadonlyMap<string, KnowledgeCardContent>
  readonly challengesById: ReadonlyMap<string, ChallengeDefinition>
  readonly reviewsByRecipeId: ReadonlyMap<string, (typeof recipeReviews.reviews)[number]>
  readonly recipeIndex: ReadonlyMap<string, RecipeDefinition>
  readonly starterElementIds: readonly string[]
}

function groupBy<T>(items: readonly T[], key: (item: T) => string) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const id = key(item)
    const group = groups.get(id)
    if (group) group.push(item)
    else groups.set(id, [item])
  }
  return groups
}

/** A single immutable snapshot of all gameplay and educational content. */
export function createRuntimeCatalog(input: Pick<RuntimeCatalog,
  'elements' | 'recipes' | 'eras' | 'collections' | 'sources' | 'histories' | 'recipeReviews' | 'challenges'> & {
    knowledgeCards?: unknown
  },
): RuntimeCatalog {
  const { knowledgeCards = [] } = input
  const elementsById = new Map(input.elements.map((item) => [item.id, item]))
  const sourcesById = new Map(input.sources.map((source) => [source.id, source]))
  const cards = createKnowledgeCardsSchema(elementsById, sourcesById).parse(knowledgeCards)
  const recipesByIngredient = indexOutgoingRecipes(input.recipes)
  const recipesByResult = groupBy(input.recipes, (recipe) => recipe.result)
  return {
    elements: input.elements,
    recipes: input.recipes,
    eras: input.eras,
    collections: input.collections,
    sources: input.sources,
    histories: input.histories,
    recipeReviews: input.recipeReviews,
    challenges: input.challenges,
    elementsById,
    elementsByEra: groupBy(input.elements, (element) => element.era),
    elementsByCategory: groupBy(input.elements, (element) => element.category),
    elementEraById: new Map(input.elements.map((element) => [element.id, element.era])),
    recipesById: new Map(input.recipes.map((recipe) => [recipe.id, recipe])),
    recipesByIngredient,
    recipesByResult,
    sourcesById,
    terminalElementIds: new Set(input.elements
      .filter(({ id }) => recipesByResult.has(id) && !recipesByIngredient.has(id))
      .map(({ id }) => id)),
    researchByElementId: new Map(input.histories.map((item) => [item.elementId, item])),
    knowledgeCardsByElementId: new Map(cards.map((card) => [card.elementId, card])),
    challengesById: new Map(input.challenges.map((item) => [item.id, item])),
    reviewsByRecipeId: new Map(input.recipeReviews.map((item) => [item.recipeId, item])),
    recipeIndex: createRecipeIndex(input.recipes),
    starterElementIds: input.elements.filter((item) => item.starter).map((item) => item.id),
  }
}

export const coreRuntimeCatalog = createRuntimeCatalog({
  elements, recipes, eras, collections,
  sources: historicalResearch.sources,
  histories: historicalResearch.records,
  knowledgeCards: rawKnowledgeCards,
  recipeReviews: recipeReviews.reviews,
  challenges,
})

/** Shared core catalog; live consumers use their store's snapshot. */
export const runtimeCatalog = coreRuntimeCatalog
