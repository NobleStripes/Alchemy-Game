import type { GameState } from './gameStateTypes'

export function recentIngredients(state: Pick<GameState, 'recentIngredientIds' | 'discoveredIds' | 'catalog'>, selectedIds: string[]): string[] {
  return [...new Set([...selectedIds].reverse().concat(state.recentIngredientIds))]
    .filter((id) => state.discoveredIds.includes(id) && state.catalog.elementsById.has(id))
    .slice(0, 8)
}
