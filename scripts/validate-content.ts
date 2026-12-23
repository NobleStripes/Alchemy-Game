import { runReport } from './lib/reportFormatting.ts'

await runReport('validate:content', async () => {
  const { analyzeGraph } = await import('./lib/graphAnalysis.ts')
  return analyzeGraph()
})
