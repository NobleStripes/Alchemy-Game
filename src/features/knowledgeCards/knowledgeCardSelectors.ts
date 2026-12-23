import type { RuntimeCatalog } from '../../game/content/runtimeCatalog'
import type { KnowledgeCardData } from './knowledgeCardTypes'

export function cardSourceIds(card: KnowledgeCardData) {
  const entries = [
    card.overview, card.significance, card.curiosity, ...card.uncertainty,
    ...card.process, ...card.highlights, ...card.relatedDiscoveries,
    ...(card.history?.approximateDates ?? []),
    ...(card.history?.archaeologicalEvidence ?? []),
    ...(card.history?.independentDevelopments ?? []),
  ]
  return [...new Set(entries.flatMap((entry) => entry?.sourceIds ?? []))]
}

interface CardProgress {
  discovered: ReadonlySet<string>
  performed: ReadonlySet<string>
  unlocked: ReadonlySet<string>
  exhausted: ReadonlySet<string>
  newUses: boolean
}

export function selectKnowledgeCard(
  catalog: RuntimeCatalog,
  elementId: string,
  player?: CardProgress,
): KnowledgeCardData | undefined {
  const element = catalog.elementsById.get(elementId)
  if (!element || (player && !player.discovered.has(elementId))) return undefined

  const content = catalog.knowledgeCardsByElementId.get(elementId)
  const history = catalog.researchByElementId.get(elementId)
  const isVisible = (id: string) => player?.discovered.has(id) ?? false
  const relatedDiscoveries = (history?.relatedDiscoveries ?? []).filter((link) => isVisible(link.elementId))
  const outgoing = catalog.recipesByIngredient.get(elementId) ?? []
  const applications = outgoing.filter((recipe) => player?.performed.has(recipe.id) &&
    recipe.inputs.every(isVisible) && isVisible(recipe.result))
  let available = 0
  let future = 0
  if (player) {
    for (const recipe of outgoing) {
      if (player.performed.has(recipe.id)) continue
      if (!player.unlocked.has(catalog.elementEraById.get(recipe.result) ?? '')) future++
      else if (recipe.inputs.every(isVisible)) available++
    }
  }
  return {
    element,
    ageName: catalog.eras.find(({ id }) => id === element.era)?.name ?? element.era,
    template: content?.template,
    overview: content?.overview ?? history?.historicalOverview,
    highlights: content?.highlights ?? [],
    process: content?.process?.length ? content.process : history ? [history.manufactureOrUse] : [],
    significance: content?.significance ?? history?.historicalSignificance,
    curiosity: content?.curiosity,
    uncertainty: content?.uncertainty
      ? [content.uncertainty]
      : history?.historicalUncertainty.map((text) => ({ text, sourceIds: [] })) ?? [],
    history,
    relatedDiscoveries,
    applications,
    progress: player && {
      total: outgoing.length,
      available,
      future,
      waiting: outgoing.length - applications.length - available - future,
      terminal: catalog.terminalElementIds.has(elementId),
      exhausted: player.exhausted.has(elementId),
      newUses: player.newUses,
    },
    elementsById: catalog.elementsById,
    sourcesById: catalog.sourcesById,
  }
}