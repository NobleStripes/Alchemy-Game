import { isCollectionComplete } from '../../game/engine/collectionRules'
import { isEraChallengeComplete } from '../../game/engine/insightRules'
import { useGameStore } from '../../game/state/useGameStore'

export function AgeSummaries() {
  const catalog = useGameStore((state) => state.catalog)
  const discovered = useGameStore((state) => state.discoveredIds)
  const performed = useGameStore((state) => state.discoveredRecipeIds)
  const read = useGameStore((state) => state.readHistoricalElementIds)
  const unlocked = useGameStore((state) => state.unlockedEraIds)
  const counts = useGameStore((state) => state.newUseCounts)
  return catalog.eras.map((era, index) => {
    const next = catalog.eras[index + 1]
    const advanced = next && unlocked.includes(next.id)
    if (!unlocked.includes(era.id) || (!advanced && !isEraChallengeComplete(era, discovered, catalog.elements))) return null
    const elements = catalog.elementsByEra.get(era.id) ?? []
    const found = elements.filter(({ id }) => discovered.includes(id))
    const histories = found.filter(({ id }) => catalog.researchByElementId.has(id))
    const collections = catalog.collections.filter((collection) => collection.era === era.id)
    const formulas = performed.filter((id) => {
      const recipe = catalog.recipesById.get(id)
      return recipe && catalog.elementEraById.get(recipe.result) === era.id
    })
    const required = new Set([...era.landmarkIds, ...(next?.unlockRequires ?? [])])
    const remaining = elements.filter(({ id }) => !discovered.includes(id) && !required.has(id))
    return (
      <details className="guide-section" key={era.id}>
        <summary>{era.name} progress summary</summary>
        <p>Discoveries: {found.length}/{elements.length} · Formulas performed: {formulas.length}</p>
        <p>Optional collections: {collections.filter((item) => isCollectionComplete(item, discovered)).length}/{collections.length}</p>
        <p>Historical entries: {histories.length} available, {histories.filter(({ id }) => read.includes(id)).length} read</p>
        <p>Optional discoveries remaining: {remaining.length}</p>
        {advanced && (
          <p>Ingredients gaining new uses in {next.name}: {counts[next.id] ?? 'not recorded this session'}</p>
        )}
      </details>
    )
  })
}
