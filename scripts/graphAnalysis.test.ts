import { expect, it } from 'vitest'
import { coreRuntimeCatalog as core, createRuntimeCatalog } from '../src/game/content/runtimeCatalog.ts'
import { alternateDependencies, downstream } from './lib/dependencies.ts'
import { depthReport, discoveryDepth } from './lib/discoveryDepth.ts'
import { removalAnalysis } from './lib/removalAnalysis.ts'
import { graphReport } from './lib/graphReport.ts'

function fixture(routes: [string, string, string, string][]) {
  return createRuntimeCatalog({
    elements: ['a', 'b', 'tool', 'bridge', 'grant', 'finish', 'loop'].map((id) => ({
      ...core.elements[0], id, starter: id === 'a' || id === 'b',
      era: ['grant', 'finish'].includes(id) ? 'late' : 'early',
    })),
    eras: [
      { ...core.eras[0], id: 'early', landmarkIds: [], discoveryGoal: 2 },
      { ...core.eras[0], id: 'late', unlockRequires: ['bridge'], grants: ['grant'], landmarkIds: ['finish'], discoveryGoal: 2 },
    ],
    recipes: routes.map(([id, a, b, result]) => ({ id, inputs: [a, b], result, flavor: '' })),
    sources: [], histories: [], recipeReviews: [], challenges: [], collections: [],
  })
}

const graph = fixture([
  ['tool-route', 'a', 'a', 'tool'],
  ['bridge-route', 'tool', 'b', 'bridge'],
  ['late-route', 'a', 'b', 'finish'],
  ['second-route', 'grant', 'grant', 'finish'],
  ['cycle', 'loop', 'loop', 'loop'],
  ['repeat', 'finish', 'b', 'bridge'],
])

it('accounts for result gates and free grants, distinguishing unseeded cycles from depth zero', () => {
  const { discoveries, ages, shortcuts } = depthReport(graph)
  expect(discoveries).toEqual(expect.arrayContaining([
    { id: 'a', era: 'early', ungated: 0, gated: 0 },
    { id: 'grant', era: 'late', ungated: 0, gated: 2 },
    { id: 'finish', era: 'late', ungated: 1, gated: 3 },
    { id: 'loop', era: 'early', ungated: null, gated: null },
  ]))
  expect(ages[1]).toEqual({ id: 'late', ungatedMean: 0.5, gatedMean: 2.5 })
  expect(shortcuts).toEqual([])
  expect(alternateDependencies(graph).find((row) => row.result === 'bridge')?.notFirstDiscovery).toEqual(['repeat'])
})

it('propagates a later shorter route through a seeded cycle and deduplicates downstream paths', () => {
  const catalog = fixture([
    ['long-start', 'a', 'a', 'tool'],
    ['long-end', 'tool', 'a', 'bridge'],
    ['cycle', 'bridge', 'tool', 'loop'],
    ['back', 'loop', 'a', 'tool'],
    ['shortcut', 'b', 'b', 'bridge'],
  ])
  expect(discoveryDepth(catalog, true).depths.get('loop')).toBe(2)
  expect(depthReport(catalog).shortcuts).toContainEqual({
    result: 'bridge', faster: 'shortcut', slower: 'long-end', depth: 1, bypassedLevels: 1,
  })
  expect(downstream(catalog, 'tool')).toEqual(['bridge', 'loop'])
})

it('distinguishes a shared ancestor from disjoint routes even when an intermediate has alternatives', () => {
  const catalog = fixture([
    ['shared', 'a', 'a', 'tool'],
    ['independent', 'b', 'b', 'tool'],
    ['via-tool', 'tool', 'tool', 'bridge'],
    ['via-a', 'a', 'b', 'bridge'],
    ['one', 'bridge', 'a', 'loop'],
    ['two', 'bridge', 'b', 'loop'],
  ])
  const rows = alternateDependencies(catalog)
  expect(rows.find((row) => row.result === 'tool')?.independentPairs).toEqual(['shared + independent'])
  expect(rows.find((row) => row.result === 'bridge')).toMatchObject({ independentPairs: [], shared: [] })
  expect(rows.find((row) => row.result === 'loop')?.shared).toContain('bridge')
})

it('separates indirect gate losses, mandatory nodes and lost completions in still-open ages', () => {
  const { baseline, removals } = removalAnalysis(graph)
  expect(removals.find((r) => r.id === 'tool')).toMatchObject({
    role: 'crafted', critical: true, blockedAges: ['late'], blockedMilestones: ['finish'],
    lostDiscoveries: ['bridge', 'finish', 'grant', 'tool'],
  })
  expect(removals.find((r) => r.id === 'bridge')?.role).toBe('explicit requirement')
  expect(removals.find((r) => r.id === 'grant')).toMatchObject({
    blockedAges: [], lostCompletions: ['late'], lostRecipes: ['second-route'], lostDiscoveries: ['grant'],
  })
  expect(baseline.reachable.has('grant')).toBe(true)
  expect(removals.find((r) => r.id === 'loop')?.lostDiscoveries).toEqual([])
})

it('agrees with baseline reachability and keeps brainstorming candidates out of validation failures', () => {
  const report = graphReport()
  expect(report.errors).toEqual([])
  expect(report.lists.terminalIdeas).toHaveLength(36)
  expect(report.lists.singleUseIdeas).toHaveLength(83)
  expect(report.sections.discoveries.filter((row) => row.gated !== null)).toHaveLength(report.summary.reachable)
  expect(report.sections.removals).toHaveLength(core.elements.length)
})
