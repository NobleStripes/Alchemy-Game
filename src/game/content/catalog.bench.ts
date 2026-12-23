import { bench, describe, expect } from 'vitest'
import { collections, elements, eras, recipes } from '.'
import { getExhaustedElements, getTemporarilyExhaustedElements } from '../engine/elementStatus'
import { createAtlasIndex, searchHistories } from '../../features/journal/atlas/atlasSearch'
import { coreRuntimeCatalog, createRuntimeCatalog } from './runtimeCatalog'
import { selectHintRecipe } from '../engine/hintRules'
import { createRecipeIndex, resolveCombination } from '../engine/resolveCombination'
import { validateContent } from '../engine/validateContent'

const options = { time: 200, warmupTime: 100, iterations: 50 }

for (const [name, elementCount, recipeCount] of [
  ['215 elements / 270 recipes', 215, 270],
  ['225 elements / 291 recipes', 225, 291],
] as const) {
  const catalog = elements.slice(0, elementCount)
  const graph = recipes.slice(0, recipeCount)
  const index = createRecipeIndex(graph)
  const discoveredIds = catalog.map((element) => element.id)
  const performedIds = graph.slice(0, Math.floor(graph.length / 2)).map((recipe) => recipe.id)
  const discovered = new Set(discoveredIds)
  const performed = new Set(performedIds)
  const unlocked = new Set(eras.map((era) => era.id))
  const elementEras = new Map(catalog.map((element) => [element.id, element.era]))

  describe(name, () => {
    bench('build pair index', () => { createRecipeIndex(graph) }, options)
    bench('resolve one existing pair', () => { resolveCombination('stone-tool', 'tree', index) }, options)
    bench('validate gated reachability', () => { validateContent(catalog, graph, eras, collections) }, options)
    bench('compute Hide Mastered status', () => {
      getTemporarilyExhaustedElements(graph, discovered, performed, unlocked, elementEras)
    }, options)
    bench('select contextual hint', () => {
      selectHintRecipe(graph, discoveredIds, performedIds, [], catalog, 'classical-antiquity')
    }, options)
  })
}

function benchmarkInput(size: number) {
  const input = {
    ...coreRuntimeCatalog,
    elements: [...elements], recipes: [...recipes], histories: [...coreRuntimeCatalog.histories],
  }
  for (let i = elements.length; i < size; i++) {
    const id = `bench-${i}`
    const previous = input.elements[i - 1].id
    input.elements.push({ ...elements[i % elements.length], id, name: `Sample ${i}`, starter: false })
    input.recipes.push({ id, inputs: [previous, i % 5 ? 'tide' : previous], result: id, flavor: 'Synthetic' })
    input.histories.push({ ...coreRuntimeCatalog.histories[i % coreRuntimeCatalog.histories.length], elementId: id })
  }
  return input
}

function scanningLookup<T>(items: readonly T[], key: (item: T) => string) {
  const lookup = new Map<string, T>()
  lookup.get = (id) => items.find((item) => key(item) === id)
  return lookup
}

for (const size of [elements.length, 500, 1000]) {
  const input = benchmarkInput(size)
  const catalog = createRuntimeCatalog(input)
  const { recipes: graph, elements: items, recipesByIngredient, elementEraById } = catalog
  const ids = items.map(({ id }) => id)
  const discovered = new Set(ids)
  const performed = new Set(graph.filter((_, i) => i % 2 === 0).map(({ id }) => id))
  const unlocked = new Set(catalog.eras.map(({ id }) => id))
  const pair = graph[Math.floor(graph.length / 2)].inputs
  const lookup = (a: string, b: string) => resolveCombination(a, b, catalog.recipeIndex)
  const scan = (a: string, b: string) => graph.find(({ inputs: [x, y] }) =>
    (x === a && y === b) || (x === b && y === a)) ?? null
  const outgoing = (id: string) => graph.filter((recipe) => recipe.inputs.includes(id))
  const terminal = () => new Set(ids.filter((id) => catalog.terminalElementIds.has(id)))
  const exhausted = () => getTemporarilyExhaustedElements(
    recipesByIngredient, discovered, performed, unlocked, elementEraById,
  )
  const scanExhausted = () => new Set(ids.filter((id) => {
    const uses = outgoing(id).filter((recipe) => unlocked.has(elementEraById.get(recipe.result)!))
    return uses.length > 0 && uses.every((recipe) => performed.has(recipe.id))
  }))

  describe(`${size} elements / ${graph.length} recipes`, () => {
    for (const { inputs: [a, b] } of graph) expect(lookup(b, a)).toBe(scan(b, a))
    for (const id of ids) expect(recipesByIngredient.get(id) ?? []).toEqual(outgoing(id))
    expect(terminal()).toEqual(getExhaustedElements(graph, discovered))
    expect(exhausted()).toEqual(scanExhausted())
    const scanningCatalog = {
      ...catalog,
      sourcesById: scanningLookup(catalog.sources, (source) => source.id),
      researchByElementId: scanningLookup(catalog.histories, (record) => record.elementId),
      elementsById: scanningLookup(items, (item) => item.id),
    }
    const search = () => searchHistories('water', createAtlasIndex(catalog, discovered))
    const scanSearch = () => searchHistories('water', createAtlasIndex(scanningCatalog, discovered))
    const index = createAtlasIndex(catalog, discovered)
    expect(search().length).toBeGreaterThan(0)
    expect(search()).toEqual(scanSearch())

    bench('build runtime catalog', () => { createRuntimeCatalog(input) }, options)
    bench('pair scan', () => { scan(...pair) }, options)
    bench('pair indexed', () => { lookup(...pair) }, options)
    bench('outgoing scan', () => { outgoing(pair[0]) }, options)
    bench('outgoing indexed', () => { recipesByIngredient.get(pair[0]) }, options)
    bench('terminal scan', () => { getExhaustedElements(graph, discovered) }, options)
    bench('terminal indexed', () => { terminal() }, options)
    bench('exhausted scan', () => { scanExhausted() }, options)
    bench('exhausted indexed', () => { exhausted() }, options)
    bench('history scan', () => { scanSearch() }, options)
    bench('history indexed', () => { search() }, options)
    bench('history cached query', () => { searchHistories('water', index) }, options)
    if (size === elements.length) {
      bench('build pair index', () => { createRecipeIndex(graph) }, options)
      bench('validate gated reachability', () => { validateContent(elements, recipes, eras, collections) }, options)
      bench('select contextual hint', () => {
        selectHintRecipe(graph, ids, [...performed], [], elementEraById, 'classical-antiquity')
      }, options)
    }
  })
}
