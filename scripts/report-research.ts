import { runReport } from './lib/reportFormatting.ts'

await runReport('research', async (baseline) => {
  const { researchAudit } = await import('./lib/researchAudit.ts')
  return researchAudit(baseline)
})
