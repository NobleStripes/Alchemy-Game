import type { RuntimeCatalog } from '../../src/game/content/runtimeCatalog.ts'
import type { RecipeDefinition } from '../../src/game/domain/types.ts'
import { discoveryDepth } from './discoveryDepth.ts'

export function downstream(catalog: RuntimeCatalog, id: string) {
  const seen = new Set([id])
  for (const input of seen) {
    for (const recipe of catalog.recipesByIngredient.get(input) ?? []) seen.add(recipe.result)
  }
  seen.delete(id)
  return [...seen].sort()
}

// Build one finite derivation without consuming the target itself. Gates are examined
// separately by the removal simulations, so grants are roots here.
function support(catalog: RuntimeCatalog, route: RecipeDefinition, banned: ReadonlySet<string>) {
  const parents = new Map<string, readonly string[]>()
  const allowed = (id: string) => id !== route.result && !banned.has(id)
  for (const id of [...catalog.starterElementIds, ...catalog.eras.flatMap((era) => era.grants)]) {
    if (allowed(id)) parents.set(id, [])
  }
  while (!route.inputs.every((id) => parents.has(id))) {
    const before = parents.size
    for (const { inputs, result } of catalog.recipes) {
      if (allowed(result) && !parents.has(result) && inputs.every((id) => parents.has(id))) parents.set(result, inputs)
    }
    if (parents.size === before) return null
  }
  const used = new Set(route.inputs)
  for (const id of used) for (const input of parents.get(id)!) used.add(input)
  return used
}

function disjoint(catalog: RuntimeCatalog, a: RecipeDefinition, b: RecipeDefinition, allowedShared: ReadonlySet<string>,
  excludeA = new Set<string>(), excludeB = new Set<string>()): boolean {
  const left = support(catalog, a, excludeA)
  const right = support(catalog, b, excludeB)
  if (!left || !right) return false
  for (const id of left) {
    if (!right.has(id) || allowedShared.has(id)) continue
    // Any independent pair must avoid this shared node on at least one side.
    return disjoint(catalog, a, b, allowedShared, new Set([...excludeA, id]), excludeB) ||
      disjoint(catalog, a, b, allowedShared, excludeA, new Set([...excludeB, id]))
  }
  return true
}

export function alternateDependencies(catalog: RuntimeCatalog) {
  const rows = []
  const roots = new Set([...catalog.starterElementIds, ...catalog.eras.flatMap((era) => era.grants)])
  for (const [result, routes] of catalog.recipesByResult) {
    if (routes.length < 2) continue
    const { recipeDepth } = discoveryDepth(catalog, true, result)
    const viable = routes.filter((route) => Number.isFinite(recipeDepth(route)))
    const witness = viable.length > 1 ? support(catalog, viable[0], new Set())! : []
    const shared = [...witness].filter((id) =>
      viable.every((route) => !support(catalog, route, new Set([id])))).sort()
    const independentPairs: string[] = []
    const distinctCraftChains: string[] = []
    if (shared.every((id) => roots.has(id))) {
      for (const [i, a] of viable.entries()) {
        for (const b of viable.slice(i + 1)) {
          const pair = `${a.id} + ${b.id}`
          if (disjoint(catalog, a, b, roots)) distinctCraftChains.push(pair)
          if (!shared.length && disjoint(catalog, a, b, new Set())) independentPairs.push(pair)
        }
      }
    }
    rows.push({
      result, routes: viable.map((route) => route.id),
      notFirstDiscovery: routes.filter((route) => !viable.includes(route)).map((route) => route.id),
      shared, independentPairs, distinctCraftChains,
    })
  }
  return rows
}
