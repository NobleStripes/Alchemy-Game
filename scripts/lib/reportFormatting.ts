import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { ZodError } from 'zod'
import type { Findings, Format, Report, Row } from './reportTypes.ts'

function table(rows: Row[], markdown: boolean) {
  if (!rows.length) return ['None.']
  const keys = Object.keys(rows[0])
  const line = (cells: string[]) => `| ${cells.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`
  const values = rows.map((row) => keys.map((key) => {
    const value = row[key]
    return Array.isArray(value) ? value.join(', ') : value === null ? 'unreachable' : String(value)
  }))
  if (!markdown) {
    return values.flatMap(([id, ...cells]) => [
      `\n${id}`, ...cells.map((cell, i) => `  ${keys[i + 1]}: ${cell || '-'}`),
    ])
  }
  return [
    line(keys),
    line(keys.map(() => '---')),
    ...values.map(line),
  ]
}

export function formatReport(report: Report, format: Format): string {
  if (format === 'json') return JSON.stringify(report, null, 2) + '\n'
  const markdown = format === 'markdown'
  const lines = [
    `${markdown ? '# ' : ''}${report.report} (schema v${report.schemaVersion})`,
    '',
    ...Object.entries(report.summary).map(([name, value]) => `- ${name}: ${value}`),
  ]
  if (report.tables) {
    lines.push('', markdown ? '## Ages' : 'Ages', ...table(report.tables.ages, markdown),
      '', 'Optional counts test one omission at a time, not simultaneous omissions.',
      'Cross-age uses count distinct ingredient/recipe pairs by ingredient age. Recipes are counted by result age.')
  }
  for (const [name, items] of Object.entries({
    ...(report.tables ? {} : report.lists), Warnings: report.warnings, Errors: report.errors,
  })) {
    if (!items.length) continue
    lines.push('', `${markdown ? '## ' : ''}${name}`, ...items.map((item) => `- ${item}`))
  }
  for (const [name, rows] of Object.entries(report.sections ?? {})) {
    lines.push('', `${markdown ? '## ' : ''}${name}`, ...table(rows, markdown))
  }
  return lines.join('\n') + '\n'
}

async function writeCatalogReports(directory: string, report: Report) {
  if (!report.tables) throw new Error('Catalog tables unavailable.')
  const { ingredientUsage, alternateRecipes, crossAgeRecipes } = report.tables
  const files = new Map([
    ['catalog-summary.json', formatReport(report, 'json')],
    ['catalog-summary.md', formatReport(report, 'markdown')],
  ])
  function add(name: string, title: string, rows: Row[]) {
    files.set(`${name}.md`, [`# ${title} (schema v${report.schemaVersion})`, '', ...table(rows, true), ''].join('\n'))
  }
  add('ingredient-usage', 'Ingredient usage', ingredientUsage)
  add('terminal-elements', 'Terminal elements', ingredientUsage.filter((row) => row.terminal))
  add('single-use-ingredients', 'Single-use ingredients', ingredientUsage.filter((row) => row.outgoingRecipes === 1))
  add('alternate-recipes', 'Results with multiple production routes', alternateRecipes)
  add('cross-age-recipes', 'Cross-age recipes', crossAgeRecipes)
  await mkdir(directory, { recursive: true })
  const existing = (await readdir(directory)).find((file) => files.has(file))
  if (existing) throw new Error(`Refusing to overwrite ${resolve(directory, existing)}. Choose a fresh output directory.`)
  for (const [file, text] of files) {
    await writeFile(resolve(directory, file), text, { flag: 'wx' })
  }
  console.error(`Wrote ${files.size} catalog reports to ${directory}`)
}

export async function runReport(name: string, collect: (baseline?: string) => Promise<Findings>) {
  const { values } = parseArgs({
    options: {
      format: { type: 'string', default: 'text' },
      output: { type: 'string' },
      'output-dir': { type: 'string' },
      baseline: { type: 'string' },
    },
  })
  const { format, output, baseline } = values
  const directory = values['output-dir']
  if (directory !== undefined && (!directory.trim() || name !== 'catalog' || output !== undefined || format !== 'text')) {
    throw new Error('Use report:catalog -- --output-dir <directory> without --output or --format.')
  }
  if (format !== 'text' && format !== 'markdown' && format !== 'json') {
    throw new Error('Use --format text, json or markdown.')
  }
  if (baseline !== undefined && name !== 'compare') throw new Error('--baseline requires report:compare.')
  const report: Report = {
    schemaVersion: 1, report: name, summary: {}, lists: {}, warnings: [], errors: [],
  }
  try {
    Object.assign(report, await collect(baseline))
  } catch (error) {
    if (error instanceof ZodError) {
      report.errors = error.issues.map((issue) => `${issue.path.join('.') || name}: ${issue.message}`)
    } else if (error instanceof Error) {
      report.errors = [error.message]
    } else {
      throw error
    }
  }
  if (report.errors.length) process.exitCode = 1
  if (directory && !report.errors.length) return writeCatalogReports(directory, report)
  const text = formatReport(report, format)
  if (output === undefined) {
    process.stdout.write(text)
  } else {
    const file = resolve(output)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, text, { flag: 'wx' })
    console.error(`Wrote ${file} (${report.errors.length} errors, ${report.warnings.length} warnings)`)
  }
}
