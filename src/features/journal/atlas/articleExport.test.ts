// @vitest-environment jsdom

import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { coreRuntimeCatalog as catalog, createRuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { downloadArticle } from './articleExport'

const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:article')
const revokeObjectURL = vi.fn()
const discovered = new Set(['writing', 'clay'])

beforeEach(() => {
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createObjectURL
    static revokeObjectURL = revokeObjectURL
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

it('downloads only visible article content with numbered citations and access limitations', async () => {
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  downloadArticle(catalog, discovered, 'writing')
  expect(click.mock.contexts[0]).toMatchObject({ download: 'unwritten-atlas-writing.md', href: 'blob:article' })
  const blob = createObjectURL.mock.calls[0][0]
  expect(blob.type).toContain('text/markdown')
  const markdown = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(blob)
  })
  const record = catalog.researchByElementId.get('writing')!
  expect(markdown).toMatch(/^# Writing\n\nStable ID: `writing` · Exported: \d{4}-\d{2}-\d{2}/)
  for (const text of [
    record.manufactureOrUse.text, record.historicalSignificance.text, record.agePlacement.text,
    ...record.approximateDates.map((date) => date.note),
    ...record.archaeologicalEvidence.map((entry) => entry.text),
    ...record.independentDevelopments.map((entry) => entry.text),
    ...record.historicalUncertainty, ...record.gameplaySimplifications,
    record.relatedDiscoveries.find((link) => link.elementId === 'clay')!.explanation,
  ]) expect(markdown).toContain(text)
  expect(markdown).toContain('Symbolic combinations: gameplay abstractions')
  const source = catalog.sourcesById.get('writing-origins')!
  if (source.verification.status !== 'verified') throw new Error('Expected a verified fixture')
  const number = markdown.split('\n').find((line) => line.includes(source.url))!.split('.')[0]
  expect(markdown).toContain(`${record.historicalOverview.text} [${number}]`)
  expect(markdown).toContain('Selected passages reviewed')
  expect(markdown).toContain(source.verification.locator)
  expect(markdown).toContain(source.verification.accessedUrl)
  expect(markdown).not.toContain(record.relatedDiscoveries.find((link) => link.elementId === 'quill')!.explanation)
  expect(markdown).not.toContain(catalog.sourcesById.get('ba-reed-pen')!.url)
  expect(markdown).not.toContain(record.furtherResearch[0].question)
  await vi.waitFor(() => expect(revokeObjectURL).toHaveBeenCalledWith('blob:article'))
})

it('rejects unavailable, undiscovered, unresearched and pending content before creating a download', () => {
  expect(() => downloadArticle(catalog, new Set(['unknown']), 'unknown')).toThrow(/unavailable/)
  expect(() => downloadArticle(catalog, new Set(), 'writing')).toThrow(/unavailable/)
  const missing = createRuntimeCatalog({ ...catalog, histories: [] })
  expect(() => downloadArticle(missing, discovered, 'writing')).toThrow(/unavailable/)
  const pending = createRuntimeCatalog({
    ...catalog,
    sources: catalog.sources.map((source) => source.id === 'writing-origins'
      ? { ...source, verification: { status: 'pending', attemptedOn: '2026-01-01', reason: 'Not reviewed' } }
      : source),
  })
  expect(() => downloadArticle(pending, discovered, 'writing')).toThrow(/pending/)
  expect(createObjectURL).not.toHaveBeenCalled()
})

it('cleans up the link and object URL while propagating browser errors', () => {
  vi.useFakeTimers()
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => { throw new Error('Blocked') })
  expect(() => downloadArticle(catalog, discovered, 'writing')).toThrow('Blocked')
  expect(document.querySelector('a[download]')).toBeNull()
  vi.runAllTimers()
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:article')
})
