import type { RuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { accessLabels, dateLabels, evidenceLabels, evidenceTypeLabels, placementLabels } from './atlasLabels'
import { classificationLabels, relationshipLabels } from './relationshipLabels'
import { entrySources, visibleRelationships } from './atlasSearch'
import { citation } from './bibliography'

function plain(text: string) {
  return text.replace(/\s*[\r\n]+\s*/g, ' ').replace(/[\\[\]*_`<>]/g, '\\$&')
}

function articleMarkdown(catalog: RuntimeCatalog, discovered: ReadonlySet<string>, id: string) {
  const element = catalog.elementsById.get(id)
  const record = catalog.researchByElementId.get(id)
  if (!discovered.has(id) || !element || !record) throw new Error('Historical article unavailable.')

  const visible = new Set([...discovered].filter((key) => catalog.elementsById.has(key)))
  const sources = entrySources(record, visible, catalog)
  const numbers = new Map(sources.map((source, index) => [source.id, index + 1]))
  function cited(text: string, ids: string[]) {
    return plain(text) + ids.map((key) => {
      const number = numbers.get(key)
      if (!number) throw new Error('A cited source is unavailable.')
      return ` [${number}]`
    }).join('')
  }

  const model = record.agePlacement.status === 'historical-model'
  const era = catalog.eras.find((entry) => entry.id === element.era)?.name ?? element.era
  const blocks = [
    `# ${plain(element.name)}`,
    `Stable ID: \`${id}\` · Exported: ${new Date().toISOString().slice(0, 10)} (UTC)`,
    `Gameplay age: ${plain(era)} · ${plain(element.category)}`,
    '## Historical overview',
    cited(record.historicalOverview.text, record.historicalOverview.sourceIds),
    '## Historical dates and geography',
    record.associatedRegions.length
      ? `Regions: ${plain(record.associatedRegions.join('; '))}.`
      : 'No geographical associations are recorded for this entry.',
  ]
  if (record.approximateDates.length) {
    blocks.push(
      'BCE means Before the Common Era; CE means Common Era. “c.” means approximately.',
      'Dates describe particular evidence or regional histories, not universal invention dates.',
      record.approximateDates.map((date) => {
        const context = [date.dateRange, dateLabels[date.dateType], ...date.regions].join(' · ')
        return `- ${plain(context)}: ${cited(date.note, date.sourceIds)}`
      }).join('\n'),
    )
  } else blocks.push('No sourced dates are recorded for this entry.')

  blocks.push(
    model ? '## Concept and use' : '## Manufacture and use',
    cited(record.manufactureOrUse.text, record.manufactureOrUse.sourceIds),
    '## Why it mattered',
    cited(record.historicalSignificance.text, record.historicalSignificance.sourceIds),
    model ? '## Intellectual-history evidence' : '## Archaeological context',
  )
  if (model) blocks.push('Philosophical texts attest the historical theory, not its scientific validity. Textual evidence is distinct from excavated artifacts.')
  blocks.push(record.archaeologicalEvidence.map((entry) =>
    `- ${evidenceLabels[entry.interpretation]} · ${evidenceTypeLabels[entry.evidenceType]}: ${cited(entry.text, entry.sourceIds)}`,
  ).join('\n') || 'No material evidence is established in this research record.')

  if (record.independentDevelopments.length) {
    blocks.push('## Independent regional developments', record.independentDevelopments.map((entry) =>
      `- ${plain(entry.regions.join('; '))}: ${cited(entry.text, entry.sourceIds)}`,
    ).join('\n'))
  }
  blocks.push(
    '## Gameplay interpretation',
    'Symbolic combinations: gameplay abstractions. These notes are not recipe hints or historical manufacturing instructions.',
    placementLabels[record.agePlacement.status],
    cited(record.agePlacement.text, record.agePlacement.sourceIds),
    record.gameplaySimplifications.map((text) => `- ${plain(text)}`).join('\n'),
    '## Historical uncertainty',
    record.historicalUncertainty.map((text) => `- ${plain(text)}`).join('\n'),
  )
  const related = visibleRelationships(record, visible)
  if (related.length) {
    blocks.push('## Related discoveries', 'Connections between topics, not combination instructions.', related.map((link) => {
      const name = catalog.elementsById.get(link.elementId)!.name
      const category = relationshipLabels[link.category ?? 'uncategorized']
      return `- ${plain(name)} · ${category} · ${classificationLabels[link.relationship]}: ${cited(link.explanation, link.sourceIds)}`
    }).join('\n'))
  }
  blocks.push('## Sources and references', sources.map((source, index) => {
    const access = source.verification
    if (access.status !== 'verified') throw new Error('A cited source is pending verification.')
    const consulted = access.accessedUrl === source.url ? '' : ` [Consulted source](<${access.accessedUrl}>)`
    return `${index + 1}. ${citation(source, true)} ${accessLabels[access.accessLevel]}. Checked ${access.checkedOn}. ${plain(access.locator)}${consulted}`
  }).join('\n'))
  return blocks.join('\n\n') + '\n'
}

export function downloadArticle(catalog: RuntimeCatalog, discovered: ReadonlySet<string>, id: string): void {
  const markdown = articleMarkdown(catalog, discovered, id)
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }))
  try {
    link.href = url
    link.download = `unwritten-atlas-${id}.md`
    document.body.append(link)
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}
