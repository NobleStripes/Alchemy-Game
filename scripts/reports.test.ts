import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { coreRuntimeCatalog, createRuntimeCatalog } from '../src/game/content/runtimeCatalog.ts'
import { individuallyOptional } from './lib/graphAnalysis.ts'
import { catalogMetrics } from './lib/catalogMetrics.ts'

function run(script: string, ...args: string[]) {
  return spawnSync(process.execPath, ['--import', 'tsx', `scripts/${script}.ts`, ...args], { encoding: 'utf8' })
}

it('exports reproducible catalog snapshots, compares sorted ID changes and refuses overwrites', () => {
  const dir = mkdtempSync(join(tmpdir(), 'atlas-reports-'))
  try {
    const path = join(dir, 'nested folder', 'baseline.json')
    const args = ['--format', 'json', '--output', path]
    const result = run('report-catalog', ...args)
    expect(result.status, result.stderr).toBe(0)
    const raw = readFileSync(path, 'utf8')
    expect(run('report-catalog', '--format', 'json').stdout).toBe(raw)
    const report = JSON.parse(raw)
    const added = report.lists.elementIds.shift()
    report.lists.recipeIds.push('old-z', 'old-a')
    writeFileSync(path, JSON.stringify(report))
    const comparison = run('compare-catalog', '--format', 'json', '--baseline', path)
    expect(comparison.status, comparison.stderr).toBe(0)
    expect(JSON.parse(comparison.stdout).lists).toEqual({
      addedElementIds: [added], removedElementIds: [], addedRecipeIds: [], removedRecipeIds: ['old-a', 'old-z'],
    })
    expect(run('report-catalog', ...args).status).toBe(1)
    expect(readFileSync(path, 'utf8')).toBe(JSON.stringify(report))
  } finally {
    rmSync(dir, { recursive: true })
  }
}, 30000)

it('rejects an incompatible baseline with machine-readable errors', () => {
  const result = run('compare-catalog', '--baseline', 'package.json', '--format', 'json')
  expect(result.status).toBe(1)
  const report = JSON.parse(result.stdout)
  expect(report.errors.length).toBeGreaterThan(0)
  expect(report.warnings).toEqual([])
})

it('matches the current graph and counts ingredient uses once per formula, not per slot or result', () => {
  const { summary, tables } = catalogMetrics()
  expect(summary).toMatchObject({ elements: 250, recipes: 341, terminal: 36, singleUse: 83, unused: 0 })
  expect(tables.ages.map((age) => [age.elements, age.recipes, age.reachable])).toEqual([
    [43, 53, 43], [60, 87, 60], [64, 102, 64], [32, 35, 32], [51, 64, 51],
  ])
  for (const row of tables.ingredientUsage) {
    const uses = coreRuntimeCatalog.recipes.filter((recipe) => recipe.inputs.includes(row.id))
    expect(row.outgoingRecipes).toBe(uses.length)
    expect(row.resultCount).toBe(new Set(uses.map((recipe) => recipe.result)).size)
    expect(row.crossAgeUses).toBe(uses.filter((recipe) => coreRuntimeCatalog.elementsById.get(recipe.result)?.era !== row.era).length)
  }
})

it('does not label a prerequisite optional just because its own age has a low goal', () => {
  const base = coreRuntimeCatalog
  const catalog = createRuntimeCatalog({
    ...base,
    elements: ['start', 'bridge', 'spare', 'finish'].map((id) => ({
      ...base.elements[0], id, starter: id === 'start', era: id === 'finish' ? 'late' : 'early',
    })),
    eras: [
      { ...base.eras[0], id: 'early', landmarkIds: [], discoveryGoal: 1 },
      { ...base.eras[0], id: 'late', unlockRequires: ['start'], landmarkIds: ['finish'], discoveryGoal: 1 },
    ],
    recipes: [
      { ...base.recipes[0], id: 'first', inputs: ['start', 'start'], result: 'bridge' },
      { ...base.recipes[0], id: 'second', inputs: ['bridge', 'start'], result: 'finish' },
      { ...base.recipes[0], id: 'third', inputs: ['bridge', 'bridge'], result: 'spare' },
    ],
  })
  expect(individuallyOptional(catalog)).toEqual(new Set(['spare']))
})

it('writes the complete report set with filtered Markdown rows matching JSON', () => {
  const dir = mkdtempSync(join(tmpdir(), 'catalog-inventory-'))
  try {
    const result = run('report-catalog', '--output-dir', dir)
    expect(result.status, result.stderr).toBe(0)
    const read = (file: string) => readFileSync(join(dir, file), 'utf8')
    const { summary } = JSON.parse(read('catalog-summary.json'))
    expect(readdirSync(dir)).toHaveLength(7)
    for (const [file, count] of Object.entries({
      'catalog-summary': summary.eras, 'ingredient-usage': summary.elements,
      'terminal-elements': summary.terminal, 'single-use-ingredients': summary.singleUse,
      'alternate-recipes': summary.multipleRouteResults, 'cross-age-recipes': summary.crossAgeRecipes,
    })) {
      expect(read(`${file}.md`).split('\n').filter((line) => line.startsWith('|')).length - 2).toBe(count)
    }
  } finally {
    rmSync(dir, { recursive: true })
  }
})
