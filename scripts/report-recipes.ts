import { runReport } from './lib/reportFormatting.ts'

await runReport('recipes', async () => {
  const { recipeMetrics } = await import('./lib/recipeMetrics.ts')
  return recipeMetrics()
})
