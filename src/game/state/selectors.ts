import type { RuntimeCatalog } from '../content/runtimeCatalog'
import { getTemporarilyExhaustedElements } from '../engine/elementStatus'
import type { GameState } from './gameStateTypes'

// Key by an immutable progress array, not the whole Zustand snapshot or a global last store.
function derive<T extends readonly string[][], R>(
  inputs: (state: GameState) => readonly [string[], ...T],
  compute: (catalog: RuntimeCatalog, first: string[], ...rest: T) => R,
) {
  const cache = new WeakMap<string[], { catalog: RuntimeCatalog, rest: T, value: R }>()
  return (state: GameState) => {
    const [first, ...rest] = inputs(state)
    const cached = cache.get(first)
    if (cached?.catalog === state.catalog && rest.every((part, i) => part === cached.rest[i])) {
      return cached.value
    }
    const value = compute(state.catalog, first, ...rest)
    cache.set(first, { catalog: state.catalog, rest, value })
    return value
  }
}

export const selectDiscoveredElements = derive(
  (s) => [s.discoveredIds],
  (catalog, ids) => {
    const discovered = new Set(ids)
    return catalog.elements.filter((element) => discovered.has(element.id))
  },
)

export const selectUnlockedEras = derive(
  (s) => [s.unlockedEraIds],
  (catalog, ids) => catalog.eras.filter((era) => ids.includes(era.id)),
)

export const selectAvailableRecipes = derive(
  (s) => [s.discoveredIds, s.unlockedEraIds],
  (catalog, ids, unlocked) => {
    const discovered = new Set(ids)
    return catalog.recipes.filter((recipe) =>
      unlocked.includes(catalog.elementEraById.get(recipe.result) ?? '') &&
      recipe.inputs.every((id) => discovered.has(id)))
  },
)

export const selectPerformedRecipes = derive(
  (s) => [s.discoveredRecipeIds],
  (catalog, ids) => {
    const performed = new Set(ids)
    return catalog.recipes.filter((recipe) => performed.has(recipe.id))
  },
)

export const selectTerminalElements = derive(
  (s) => [s.discoveredIds],
  (catalog, ids): ReadonlySet<string> => new Set(ids.filter((id) => catalog.terminalElementIds.has(id))),
)

export const selectTemporarilyExhaustedElements = derive(
  (s) => [s.discoveredIds, s.discoveredRecipeIds, s.unlockedEraIds],
  (catalog, ids, performed, unlocked): ReadonlySet<string> => getTemporarilyExhaustedElements(
    catalog.recipesByIngredient, new Set(ids), new Set(performed), new Set(unlocked), catalog.elementEraById,
  ),
)

export const selectFavoriteElements = derive(
  (s) => [s.favoriteIds, s.discoveredIds],
  (catalog, favorites, ids) => {
    const starred = new Set(favorites)
    const discovered = new Set(ids)
    return catalog.elements.filter(({ id }) => starred.has(id) && discovered.has(id))
  },
)

export const selectReadableHistories = derive(
  (s) => [s.discoveredIds],
  (catalog, ids) => {
    const discovered = new Set(ids)
    return catalog.histories.filter((record) => discovered.has(record.elementId))
  },
)

export const selectUnreadHistories = derive(
  (s) => [s.discoveredIds, s.readHistoricalElementIds],
  (catalog, ids, read) => {
    const unread = new Set(ids)
    for (const id of read) unread.delete(id)
    return catalog.histories.filter((record) => unread.has(record.elementId))
  },
)

export const selectEraProgress = derive(
  (s) => [s.discoveredIds],
  (catalog, ids) => {
    const found = new Set(ids)
    return new Map(catalog.eras.map(({ id }) => {
      const elements = catalog.elementsByEra.get(id) ?? []
      return [id, { total: elements.length, discovered: elements.filter((element) => found.has(element.id)) }]
    }))
  },
)
