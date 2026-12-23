import { runReport } from './lib/reportFormatting.ts'

await runReport('graph', async () => {
  const { graphReport } = await import('./lib/graphReport.ts')
  return graphReport()
})
