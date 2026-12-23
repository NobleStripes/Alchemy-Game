import { runReport } from './lib/reportFormatting.ts'

await runReport('validate:cards', async () => {
  const { cardAudit } = await import('./lib/cardAudit.ts')
  const { summary, warnings } = cardAudit()
  return { summary, warnings }
})
