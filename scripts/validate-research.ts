import { runReport } from './lib/reportFormatting.ts'

await runReport('validate:research', async () => {
  // Loading the runtime catalog validates research, recipe reviews and Knowledge Cards.
  const { researchMetrics } = await import('./lib/researchMetrics.ts')
  const { summary, warnings } = researchMetrics()
  return { summary, warnings }
})
