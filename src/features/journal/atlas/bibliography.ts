import type { HistoricalResearchSource } from '../../../game/content/research'
import type { RuntimeCatalog } from '../../../game/content/runtimeCatalog'
import type { ElementDefinition, RecipeDefinition } from '../../../game/domain/types'
import { citedSources, normalizeSearchText } from './atlasSearch'

interface Associations {
  articles: ElementDefinition[]
  recipes: RecipeDefinition[]
}

export function createBibliography(catalog: RuntimeCatalog, discovered: ReadonlySet<string>, performed: readonly RecipeDefinition[]) {
  const references = new Map<string, Associations>()
  function associations(id: string) {
    let value = references.get(id)
    if (!value) {
      value = { articles: [], recipes: [] }
      references.set(id, value)
    }
    return value
  }

  for (const id of discovered) {
    const element = catalog.elementsById.get(id)
    const record = catalog.researchByElementId.get(id)
    if (!element || !record) continue
    for (const sourceId of citedSources(record, discovered)) {
      associations(sourceId).articles.push(element)
    }
  }
  for (const recipe of performed) {
    if (![...recipe.inputs, recipe.result].every((id) => discovered.has(id) && catalog.elementsById.has(id))) continue
    const review = catalog.reviewsByRecipeId.get(recipe.id)
    for (const id of review?.sourceIds ?? []) associations(id).recipes.push(recipe)
  }

  return Array.from(references).flatMap(([id, links]) => {
    const source = catalog.sourcesById.get(id)
    if (source?.verification.status !== 'verified') return []
    const text = normalizeSearchText([source.title, ...source.authors, source.institution].join(' '))
    return [{ source, verification: source.verification, text, ...links }]
  }).sort((a, b) => a.source.title.localeCompare(b.source.title))
}

export function citation(source: HistoricalResearchSource, markdown = false) {
  const { title, authors, institution, publicationDate, url } = source
  const format = (text: string) => markdown ? text.replace(/[\\[\]*_`<>]/g, '\\$&') : text
  const credit = authors.length ? authors.join('; ') : `${institution} (author not recorded)`
  const publisher = authors.length && !authors.includes(institution) ? ` ${format(institution)}.` : ''
  const work = markdown ? `[${format(title)}](<${url}>)` : `“${title}”`
  return `${format(credit)}. (${publicationDate ?? 'n.d.'}). ${work}.${publisher}${markdown ? '' : ` ${url}`}`
}
