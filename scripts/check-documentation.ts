import { readFile } from 'node:fs/promises'
import { runReport } from './lib/reportFormatting.ts'

await runReport('docs:check', async () => {
  const { researchMetrics } = await import('./lib/researchMetrics.ts')
  const { elements, recipes } = await import('../src/game/content/index.ts')
  const { histories, missingHistories, chronologyEntries, verifiedSources } = researchMetrics().summary
  const totals = `${elements.length} elements and ${recipes.length} recipes`
  const research = [`${chronologyEntries} chronology entries`, `${verifiedSources} verified sources`]
  const claims = {
    'README.md': [totals, `${histories} researched entries`, `${verifiedSources} verified sources`],
    'docs/development.md': [`${missingHistories} catalog elements`, `all ${recipes.length} formulas`],
    'docs/gameplay.md': [totals, `${histories} researched entries`],
    'docs/optional-content.md': [totals],
    'docs/research.md': [`${histories} of ${elements.length} elements`, `${missingHistories} elements`, ...research],
    'docs/catalog-plan.md': [`${elements.length} elements, ${recipes.length} recipes, ${histories} full histories`, ...research],
    'docs/educational-qa.md': [`${elements.length} discoveries, ${recipes.length} recipes and ${histories} full histories`, ...research],
  }
  const errors: string[] = []
  for (const [file, expected] of Object.entries(claims)) {
    const text = (await readFile(new URL(`../${file}`, import.meta.url), 'utf8')).replace(/\s+/g, ' ')
    for (const claim of expected) {
      if (!text.includes(claim)) errors.push(`${file}: expected "${claim}".`)
    }
  }
  return { summary: { documents: Object.keys(claims).length, claims: Object.values(claims).flat().length }, errors }
})
