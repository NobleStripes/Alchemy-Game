import { readFile } from 'node:fs/promises'
import { z } from 'zod'
import { runReport } from './lib/reportFormatting.ts'

const ids = z.array(z.string().min(1))
const baselineSchema = z.object({
  schemaVersion: z.literal(1), report: z.literal('catalog'), errors: z.array(z.string()).length(0),
  lists: z.object({ elementIds: ids, recipeIds: ids }),
})

await runReport('compare', async (baseline) => {
  const { catalogMetrics } = await import('./lib/catalogMetrics.ts')
  const current = catalogMetrics()
  const previous = baseline === undefined
    ? await import('../docs/baseline/fixtures/v7-full.json', { with: { type: 'json' } }).then(({ default: save }) => ({
      elementIds: save.discoveredIds, recipeIds: save.discoveredRecipeIds,
    }))
    : baselineSchema.parse(JSON.parse(await readFile(baseline, 'utf8'))).lists
  function difference(left: string[], right: string[]) {
    const known = new Set(right)
    return left.filter((id) => !known.has(id)).sort()
  }
  const lists = {
    addedElementIds: difference(current.lists.elementIds, previous.elementIds),
    removedElementIds: difference(previous.elementIds, current.lists.elementIds),
    addedRecipeIds: difference(current.lists.recipeIds, previous.recipeIds),
    removedRecipeIds: difference(previous.recipeIds, current.lists.recipeIds),
  }
  return {
    summary: Object.fromEntries(Object.entries(lists).map(([key, values]) => [key, values.length])),
    lists, errors: current.errors,
  }
})
