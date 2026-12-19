import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'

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
