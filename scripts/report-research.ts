import { runReport } from './lib/reportFormatting.ts'

await runReport('research', async () => {
  const { researchMetrics } = await import('./lib/researchMetrics.ts')
  return researchMetrics()
})
