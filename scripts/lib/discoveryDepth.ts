import type { RuntimeCatalog } from '../../src/game/content/runtimeCatalog.ts'

// A gate is a prerequisite, not an experiment. Grants arrive at the depth of their gate.
export function discoveryDepth(catalog: RuntimeCatalog, gated: boolean, omittedResult?: string) {
  const depths = new Map<string, number>()
  const gates = new Map<string, number>()
  const missing = Infinity
  const depth = (id: string) => depths.get(id) ?? missing
  for (const id of catalog.starterElementIds) if (id !== omittedResult) depths.set(id, 0)
  let changed = true
  function improve(id: string, value: number) {
    if (id !== omittedResult && value < depth(id)) {
      depths.set(id, value)
      changed = true
    }
  }
  function recipeDepth(recipe: RuntimeCatalog['recipes'][number]) {
    const era = catalog.elementEraById.get(recipe.result)
    const gate = gated ? gates.get(era ?? '') ?? missing : 0
    return 1 + Math.max(gate, ...recipe.inputs.map(depth))
  }
  while (changed) {
    changed = false
    for (const [index, era] of catalog.eras.entries()) {
      const gate = !gated || !index ? 0 : Math.max(0, ...era.unlockRequires.map(depth))
      gates.set(era.id, gate)
      for (const id of era.grants) improve(id, gate)
    }
    for (const recipe of catalog.recipes) improve(recipe.result, recipeDepth(recipe))
  }
  return { depths, recipeDepth }
}

export function depthReport(catalog: RuntimeCatalog) {
  const ungated = discoveryDepth(catalog, false).depths
  const gated = discoveryDepth(catalog, true).depths
  const discoveries = [...catalog.elementsById.keys()].sort().map((id) => ({
    id, era: catalog.elementEraById.get(id)!, ungated: ungated.get(id) ?? null, gated: gated.get(id) ?? null,
  }))
  const ages = catalog.eras.map(({ id }) => {
    const members = discoveries.filter((item) => item.era === id)
    function mean(field: 'ungated' | 'gated') {
      const values = members.map((item) => item[field]).filter((value) => value !== null)
      return values.length ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)) : null
    }
    return { id, ungatedMean: mean('ungated'), gatedMean: mean('gated') }
  })
  const ranked = discoveries.filter((item) => item.gated !== null && item.gated > 0)
  const shallowest = [...ranked].sort((a, b) => a.gated! - b.gated!).slice(0, 10)
  const deepest = [...ranked].sort((a, b) => b.gated! - a.gated!).slice(0, 10)
  const shortcuts = []
  for (const [result, routes] of catalog.recipesByResult) {
    if (routes.length < 2) continue
    // A route that already needs its own result cannot be a first discovery.
    const { recipeDepth } = discoveryDepth(catalog, true, result)
    const candidates = routes.map((recipe) => ({ id: recipe.id, depth: recipeDepth(recipe) }))
      .filter((item) => Number.isFinite(item.depth)).sort((a, b) => a.depth - b.depth)
    if (candidates.length < 2) continue
    const [fastest, ...rest] = candidates
    for (const slower of rest) {
      if (slower.depth > fastest.depth) shortcuts.push({
        result, faster: fastest.id, slower: slower.id, depth: fastest.depth, bypassedLevels: slower.depth - fastest.depth,
      })
    }
  }
  shortcuts.sort((a, b) => b.bypassedLevels - a.bypassedLevels)
  return { discoveries, ages, shallowest, deepest, shortcuts }
}
