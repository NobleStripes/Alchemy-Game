// @vitest-environment jsdom

import './testSupport'
import { expect, it } from 'vitest'
import { createGameStore, useGameStore } from './useGameStore'
import * as selectors from './selectors'

it('keeps subscription results stable across unrelated updates and independent stores', () => {
  const first = useGameStore.getState()
  const other = createGameStore().getState()
  const queries = Object.values(selectors)
  const before = queries.map((select) => select(first))
  queries.forEach((select) => select(other))
  first.selectElement('ember')
  queries.forEach((select, index) => expect(select(useGameStore.getState())).toBe(before[index]))
})

it('recomputes only affected queries as the shelf, formulas and reading markers change', () => {
  const initial = useGameStore.getState()
  const discovered = selectors.selectDiscoveredElements(initial)
  initial.toggleFavorite('ember')
  initial.toggleHistoricalRead('ember')
  const marked = useGameStore.getState()
  expect(selectors.selectDiscoveredElements(marked)).toBe(discovered)
  expect(selectors.selectFavoriteElements(marked).map(({ id }) => id)).toEqual(['ember'])
  expect(selectors.selectReadableHistories(marked).some((r) => r.elementId === 'ember')).toBe(true)
  expect(selectors.selectUnreadHistories(marked).some((r) => r.elementId === 'ember')).toBe(false)
  marked.transmuteWith('stone', 'tide')
  const clay = useGameStore.getState()
  expect(selectors.selectPerformedRecipes(clay).map(({ id }) => id)).toEqual(['yielding-earth'])
  expect(selectors.selectEraProgress(clay).get('first-light')?.discovered).toHaveLength(5)
  expect(selectors.selectAvailableRecipes(clay).some((r) => r.id === 'kiln-work')).toBe(false)
  const unlocked = { ...clay, unlockedEraIds: [...clay.unlockedEraIds, 'stone-age'] }
  expect(selectors.selectAvailableRecipes(unlocked).some((r) => r.id === 'kiln-work')).toBe(true)
  expect(selectors.selectUnlockedEras(unlocked).map(({ id }) => id)).toEqual(['first-light', 'stone-age'])
})
