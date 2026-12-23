import type { HistoricalResearchRecord } from '../../../game/content/research'

export type Relationship = HistoricalResearchRecord['relatedDiscoveries'][number]

export const relationshipLabels = {
  material: 'Material',
  manufacturing: 'Manufacturing',
  technological: 'Technological',
  agricultural: 'Agricultural',
  architectural: 'Architectural',
  economic: 'Economic',
  administrative: 'Administrative',
  political: 'Political',
  intellectual: 'Intellectual',
  environmental: 'Environmental',
  cultural: 'Cultural',
  'regional-comparison': 'Regional comparison',
  uncategorized: 'Uncategorized',
} satisfies Record<NonNullable<Relationship['category']> | 'uncategorized', string>

export const classificationLabels = {
  documented: 'Documented relationship',
  'gameplay-abstraction': 'Gameplay association',
}

export function groupRelationships<T extends Relationship>(links: readonly T[]) {
  const groups = new Map<string, T[]>()
  for (const link of links) {
    const label = relationshipLabels[link.category ?? 'uncategorized']
    const group = groups.get(label)
    if (group) group.push(link)
    else groups.set(label, [link])
  }
  return [...groups]
}
