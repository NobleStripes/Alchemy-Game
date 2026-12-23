import { runReport } from './lib/reportFormatting.ts'

await runReport('catalog', async () => {
  const { catalogMetrics } = await import('./lib/catalogMetrics.ts')
  return catalogMetrics()
})
