import { createHash } from 'node:crypto'
import { z } from 'zod'
import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'
import { recipeReviewEntrySchema } from '../../src/game/content/schema.ts'
import { pairKey } from '../../src/game/engine/resolveCombination.ts'
import { SAVE_VERSION } from '../../src/game/state/saveVersion.ts'
import { catalogMetrics } from './catalogMetrics.ts'
import { researchMetrics } from './researchMetrics.ts'

const id = z.string().min(1)
const ids = z.array(id).refine((items) => new Set(items).size === items.length)
export const snapshotSchema = z.object({
  schemaVersion: z.literal(1),
  kind: z.literal('catalog-release'),
  totals: z.record(id, z.number().int().nonnegative()),
  elements: z.record(id, z.object({ name: id, era: id, terminal: z.boolean(), ingredient: z.boolean() })),
  recipes: z.record(id, z.object({ pair: id, result: id, classification: recipeReviewEntrySchema.shape.classification })),
  ages: z.record(id, z.object({ unlockRequires: ids, grants: ids, landmarkIds: ids, discoveryGoal: z.number().int() })),
  historyIds: ids,
  sources: z.record(id, z.enum(['verified', 'pending'])),
  fingerprints: z.record(id, z.string().regex(/^[a-f0-9]{64}$/)),
})

export type Snapshot = z.infer<typeof snapshotSchema>

function fingerprint(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}

export function releaseSnapshot(): Snapshot {
  const { summary, errors, lists } = catalogMetrics()
  if (errors.length) throw new Error(errors.join('\n'))
  const { elements, recipes, eras, histories, sources, collections, challenges, recipeReviews } = catalog
  const normalizedRecipes = recipes.map((recipe) => ({ ...recipe, inputs: [...recipe.inputs].sort() }))
  return snapshotSchema.parse({
    schemaVersion: 1,
    kind: 'catalog-release',
    totals: { ...summary, ...researchMetrics().summary, saveVersion: SAVE_VERSION },
    elements: Object.fromEntries(lists.elementIds.map((key) => {
      const { name, era } = catalog.elementsById.get(key)!
      return [key, { name, era, terminal: catalog.terminalElementIds.has(key), ingredient: catalog.recipesByIngredient.has(key) }]
    })),
    recipes: Object.fromEntries(lists.recipeIds.map((key) => {
      const { inputs, result } = catalog.recipesById.get(key)!
      return [key, { pair: pairKey(...inputs), result, classification: catalog.reviewsByRecipeId.get(key)!.classification }]
    })),
    ages: Object.fromEntries(eras.map(({ id, unlockRequires, grants, landmarkIds, discoveryGoal }) =>
      [id, { unlockRequires, grants, landmarkIds, discoveryGoal }])),
    historyIds: histories.map((record) => record.elementId).sort(),
    sources: Object.fromEntries([...catalog.sourcesById.keys()].sort().map((key) =>
      [key, catalog.sourcesById.get(key)!.verification.status])),
    fingerprints: Object.fromEntries(Object.entries({
      elements, recipes: normalizedRecipes, eras, collections, challenges, histories, sources, recipeReviews,
    }).map(([key, value]) => [key, fingerprint(value)])),
  })
}
