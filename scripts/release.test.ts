import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { updateStats } from './lib/documentationStats.ts'
import { compareReleases } from './lib/releaseComparison.ts'
import { releaseSnapshot, snapshotSchema } from './lib/releaseSnapshot.ts'
import { formatReport } from './lib/reportFormatting.ts'
import type { Report } from './lib/reportTypes.ts'

const start = '<!-- catalog-stats:start -->'
const end = '<!-- catalog-stats:end -->'
const raw = readFileSync(new URL('../docs/baselines/catalog-235-311-182.json', import.meta.url), 'utf8')
const baseline = snapshotSchema.parse(JSON.parse(raw))

it.each(['\n', '\r\n'])('updates only marked statistics with stable line endings %j', (eol) => {
  const prefix = `# Manual heading  ${eol}${start}`
  const suffix = `${end}${eol}Handwritten 167-history checkpoint.`
  const updated = updateStats(`${prefix}${eol}outdated${eol}${suffix}`)
  expect(updated.startsWith(prefix)).toBe(true)
  expect(updated.endsWith(suffix)).toBe(true)
  expect(updated).toContain(`${eol}| Historical entries | 197 |${eol}| Missing histories | 53 |`)
  expect(updateStats(updated)).toBe(updated)
})

it.each(['', start, end, end + start, start + start + end, start + end + end, start + end + start + end])(
  'rejects missing, reversed or duplicate marker boundaries: %s', (text) => {
    expect(() => updateStats(text)).toThrow(/exactly one ordered pair/)
  },
)

it('round-trips the documented baseline and produces deterministic JSON and Markdown', () => {
  expect(JSON.stringify(baseline, null, 2) + '\n').toBe(raw.replaceAll('\r\n', '\n'))
  const current = releaseSnapshot()
  const changes = compareReleases(baseline, current)
  expect(compareReleases(baseline, releaseSnapshot())).toEqual(changes)
  const data: Report = {
    schemaVersion: 1, report: 'compare', summary: current.totals, lists: changes, warnings: [], errors: [],
    sections: { examples: [{ id: 'example', text: 'two | columns\nsecond line' }] },
  }
  const markdown = formatReport(data, 'markdown')
  expect(markdown).toContain('two \\| columns<br>second line')
  expect(formatReport(structuredClone(data), 'markdown')).toBe(markdown)
  expect(JSON.parse(formatReport(data, 'json'))).toEqual(data)
})

it('reports changes under retained IDs separately from additions and removals', () => {
  const next = structuredClone(baseline)
  next.elements.ember.name = 'New Fire'
  next.elements.tide.era = 'stone-age'
  next.elements.ember.terminal = true
  next.elements.ember.ingredient = false
  next.elements['wax-tablet'].ingredient = true
  next.elements['new-element'] = next.elements.gale
  delete next.elements.gale
  next.recipes['first-vapor'].pair = 'stone::tide'
  next.recipes['first-vapor'].result = 'clay'
  next.recipes['first-vapor'].classification = 'symbolic'
  next.recipes['new-recipe'] = next.recipes['heated-water']
  delete next.recipes['heated-water']
  next.ages['stone-age'].unlockRequires.push('steam')
  next.historyIds = [...next.historyIds.filter((id) => id !== 'ember'), 'new-element']
  next.sources['bm-scribal-palette'] = 'verified'
  next.fingerprints.collections = '0'.repeat(64)
  const changes = compareReleases(baseline, next)
  expect(changes).toMatchObject({
    addedElementIds: ['new-element'], removedElementIds: ['gale'],
    addedRecipeIds: ['new-recipe'], removedRecipeIds: ['heated-water'],
    addedHistoryIds: ['new-element'], removedHistoryIds: ['ember'],
    renamedElements: ['ember: "Fire" -> "New Fire"'],
    changedAges: ['tide: "first-light" -> "stone-age"'],
    changedPairs: ['first-vapor: "ember::tide" -> "stone::tide"'],
    changedResults: ['first-vapor: "steam" -> "clay"'],
    changedClassifications: ['first-vapor: "material-process" -> "symbolic"'],
    changedGates: [expect.stringContaining('stone-age:')],
    changedVerification: ['bm-scribal-palette: "pending" -> "verified"'],
    newlyTerminal: ['ember'], newlyUseful: ['wax-tablet'], changedFingerprints: ['collections'],
  })
})
