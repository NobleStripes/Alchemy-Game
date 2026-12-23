import { runReport } from './lib/reportFormatting.ts'

await runReport('cards', async () => {
  const { cardAudit } = await import('./lib/cardAudit.ts')
  return cardAudit()
})
