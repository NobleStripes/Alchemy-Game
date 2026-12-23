import { readFile } from 'node:fs/promises'
import { z } from 'zod'
import { runReport } from './lib/reportFormatting.ts'
import { compareReleases, difference } from './lib/releaseComparison.ts'

const ids = z.array(z.string().min(1))
const baselineSchema = z.object({
  schemaVersion: z.literal(1), report: z.literal('catalog'), errors: z.array(z.string()).length(0),
  lists: z.object({ elementIds: ids, recipeIds: ids }),
})

await runReport('compare', async (baseline) => {
  const { releaseSnapshot, snapshotSchema } = await import('./lib/releaseSnapshot.ts')
  const current = releaseSnapshot()
  const raw: unknown = JSON.parse(await readFile(baseline ?? new URL('../docs/baselines/catalog-235-311-182.json', import.meta.url), 'utf8'))
  const legacy = baselineSchema.safeParse(raw)
  if (!legacy.success) {
    const lists = compareReleases(snapshotSchema.parse(raw), current)
    const changed = Object.values(lists).filter((rows) => rows.length).length
    return { summary: { changedGroups: changed }, lists }
  }
  const previous = legacy.data.lists
  const elements = Object.keys(current.elements)
  const recipes = Object.keys(current.recipes)
  const lists = {
    addedElementIds: difference(elements, previous.elementIds),
    removedElementIds: difference(previous.elementIds, elements),
    addedRecipeIds: difference(recipes, previous.recipeIds),
    removedRecipeIds: difference(previous.recipeIds, recipes),
  }
  return {
    summary: Object.fromEntries(Object.entries(lists).map(([key, values]) => [key, values.length])),
    lists, warnings: ['Legacy catalog report: comparing ID membership only.'],
  }
})
