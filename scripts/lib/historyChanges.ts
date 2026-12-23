import { execFileSync } from 'node:child_process'
import { isDeepStrictEqual } from 'node:util'
import { historicalDatabaseSchema, type HistoricalResearchRecord } from '../../src/game/content/schema.ts'

export const previousRelease = '5d1776c279a7dc950d1fa66aa0440c80f2d78e23'

export function baselineHistories(sha: string) {
  if (!/^[a-f0-9]{7,40}$/i.test(sha)) throw new Error('Research baseline must be a local Git commit SHA.')
  return ['research', 'craftResearch'].flatMap((file) => {
    const text = execFileSync('git', ['show', `${sha}:src/game/content/${file}.json`], {
      encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, stdio: 'pipe',
    })
    return historicalDatabaseSchema.parse(JSON.parse(text)).records
  })
}

export function compareHistories(before: readonly HistoricalResearchRecord[], after: readonly HistoricalResearchRecord[]) {
  const old = new Map(before.map((record) => [record.elementId, record]))
  const current = new Map(after.map((record) => [record.elementId, record]))
  const historyChanges = []
  const changedClaims = []
  for (const id of [...new Set([...old.keys(), ...current.keys()])].sort()) {
    const a = old.get(id)
    const b = current.get(id)
    if (!a || !b) {
      historyChanges.push({ id, change: a ? 'removed' : 'added', fields: [] })
      continue
    }
    const fields = (Object.keys(a) as (keyof HistoricalResearchRecord)[])
      .filter((key) => !isDeepStrictEqual(a[key], b[key]))
    if (!fields.length) continue
    historyChanges.push({ id, change: 'modified', fields })
    for (const field of fields) {
      changedClaims.push({ id, field, before: JSON.stringify(a[field]), after: JSON.stringify(b[field]) })
    }
  }
  return { historyChanges, changedClaims }
}
