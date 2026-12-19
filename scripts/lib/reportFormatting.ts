import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { ZodError } from 'zod'
import type { Findings, Format, Report } from './reportTypes.ts'

export function formatReport(report: Report, format: Format): string {
  if (format === 'json') return JSON.stringify(report, null, 2) + '\n'
  const markdown = format === 'markdown'
  const lines = [
    `${markdown ? '# ' : ''}${report.report} (schema v${report.schemaVersion})`,
    '',
    ...Object.entries(report.summary).map(([name, value]) => `- ${name}: ${value}`),
  ]
  for (const [name, items] of Object.entries({
    ...report.lists, Warnings: report.warnings, Errors: report.errors,
  })) {
    if (!items.length) continue
    lines.push('', `${markdown ? '## ' : ''}${name}`, ...items.map((item) => `- ${item}`))
  }
  return lines.join('\n') + '\n'
}

export async function runReport(name: string, collect: (baseline?: string) => Promise<Findings>) {
  const { values } = parseArgs({
    options: {
      format: { type: 'string', default: 'text' },
      output: { type: 'string' },
      baseline: { type: 'string' },
    },
  })
  const { format, output, baseline } = values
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
