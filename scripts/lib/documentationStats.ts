import { coreRuntimeCatalog as catalog } from '../../src/game/content/runtimeCatalog.ts'
import { researchMetrics } from './researchMetrics.ts'

const start = '<!-- catalog-stats:start -->'
const end = '<!-- catalog-stats:end -->'

export function updateStats(text: string) {
  const first = text.indexOf(start)
  const last = text.indexOf(end)
  if (first < 0 || last <= first || first !== text.lastIndexOf(start) || last !== text.lastIndexOf(end)) {
    throw new Error('README.md must contain exactly one ordered pair of catalog-stats markers.')
  }
  const { histories, missingHistories } = researchMetrics().summary
  const block = [
    start, '', '| Metric | Count |', '|---|---:|',
    `| Elements | ${catalog.elements.length} |`,
    `| Recipes | ${catalog.recipes.length} |`,
    `| Historical entries | ${histories} |`,
    `| Missing histories | ${missingHistories} |`, '', end,
  ].join(text.includes('\r\n') ? '\r\n' : '\n')
  return text.slice(0, first) + block + text.slice(last + end.length)
}
