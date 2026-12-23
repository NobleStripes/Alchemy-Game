import { baselineResearchField, withBaselineDescriptions } from './elementBaseline'
import { describe, expect, it } from 'vitest'
import rawElements from './elements.json'
import rawRecipes from './recipes.json'
import rawEras from './eras.json'
import rawCollections from './collections.json'
import rawResearch from './research.json'
import rawCraftResearch from './craftResearch.json'
import rawCards from './knowledgeCards.json'
import rawReviews from './recipeReviews.json'
import { elements, recipes, eras, collections } from './index.ts'
import { challenges } from './challenges.ts'
import { historicalResearch } from './research.ts'
import { recipeReviews } from './recipeReviews.ts'
import { createChallengeReducer, createChallengeState } from '../engine/challengeRules.ts'
import { createRuntimeCatalog, runtimeCatalog } from './runtimeCatalog.ts'

describe('shared core runtime catalog', () => {
  it('indexes only supplied definitions, retaining self-pairs once and alternate routes in author order', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((id) => ({ ...elements[0], id, era: 'early' }))
    const source = { ...historicalResearch.sources[0], id: 'synthetic' }
    const catalog = createRuntimeCatalog({
      elements: [b, a, { ...c, era: 'late' }], eras: [], collections: [],
      sources: [source], histories: [], recipeReviews: [], challenges: [],
      recipes: [
        { ...recipes[0], id: 'self', inputs: ['a', 'a'], result: 'c' },
        { ...recipes[0], id: 'other', inputs: ['b', 'a'], result: 'c' },
      ],
    })
    expect(catalog.recipesByIngredient.get('a')).toEqual(catalog.recipes)
    expect(catalog.recipesByIngredient.get('b')).toEqual([catalog.recipes[1]])
    expect(catalog.recipesByResult.get('c')).toEqual(catalog.recipes)
    expect(catalog.recipesById.get('self')).toBe(catalog.recipes[0])
    expect(catalog.elementsByCategory.get(a.category)).toEqual(catalog.elements)
    expect(catalog.elementsByEra.get('early')).toEqual([b, a])
    expect(catalog.elementEraById.get('c')).toBe('late')
    expect(catalog.terminalElementIds).toEqual(new Set(['c']))
    expect([...catalog.sourcesById.values()]).toEqual([source])
  })

  it.each([
    ['235 elements', rawElements.slice(0, 235), 'c1685e2b627827a98d306c172f3912429307a55f4b3fd1986d0468847d423d36'],
    ['311 recipes', rawRecipes.slice(0, 311), 'eb94b33aff5970059560a08ed3d7364e8ecba0b7038606ccc753426519611bc7'],
    ['311 reviews', { ...rawReviews, reviews: rawReviews.reviews.slice(0, 311) }, '79ced1b5f390bbbb9689798e77aba2f098225c881f17dd02f9ecf8b3f6662da5'],
    ['235 craft appendix', { ...rawCraftResearch, sources: rawCraftResearch.sources.slice(0, 64), records: rawCraftResearch.records.slice(0, 85) }, '581a6d817bf7935709e36073a8a1c74405b8c361cce4d1a38cfcea007678bab1'],
    ['21 cards', rawCards.slice(0, 21), '986f9090ebb6628796794c448be29c44f9f2adec7bb9f2a1eac990a7303810bf'],
    ['elements', withBaselineDescriptions(rawElements.slice(0, 225)), '39382d3b955d65761293c86dbe1529fbb212465721c27e84fcff9186a9dd1b6a'],
    ['recipes', rawRecipes.slice(0, 291), 'a6afd9fcf77ad19a8e5735ef03bfec45add65a73ebf6f791c9bec09bce57cffe'],
    ['eras', rawEras, '3d526226733e65e43b32c5bea4722fc0ab3629b90a152164b04f59edb4c63884'],
    ['collections', rawCollections, '455170eb41f0df382c01538f7d174950fbaacc2d877a3f089fdcbbb79f7665fe'],
    ['research', rawResearch, '860d7c46ac27d0514e6a20ea6b74b9717295ae9658eadd97159ec399a7ed6677'],
    ['recipe reviews', { ...rawReviews, reviews: rawReviews.reviews.slice(0, 291) }, 'a786e2dd23da5552072c20b4ad21174ad5f5743e73755f09deb1fe461e9f0e4e'],
  ])('preserves exact base %s definitions', async (_name, definitions, fingerprint) => {
    const baseline = JSON.stringify(definitions, _name === 'research' ? baselineResearchField : undefined)
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(baseline))
    expect(Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')).toBe(fingerprint)
  })
  it('gives every new discovery a cited card, history and onward route without changing age requirements', () => {
    const additions = elements.slice(235).map(({ id }) => id)
    expect(historicalResearch.records.slice(182).map(({ elementId }) => elementId)).toEqual(additions)
    expect(runtimeCatalog.knowledgeCardsByElementId.size).toBe(36)
    for (const id of additions) {
      expect(runtimeCatalog.knowledgeCardsByElementId.get(id)?.uncertainty?.sourceIds.length).toBeGreaterThan(0)
      expect(runtimeCatalog.recipesByIngredient.get(id)?.length).toBeGreaterThan(0)
      expect(eras.some((era) => era.landmarkIds.includes(id) || era.grants.includes(id))).toBe(false)
    }
    for (const recipe of recipes.slice(311)) {
      expect(runtimeCatalog.recipeReviews.find((review) => review.recipeId === recipe.id)?.sourceIds.length).toBeGreaterThan(0)
    }
  })

  it('retains every core gameplay, research, review, and challenge definition', () => {
    expect(elements).toHaveLength(250)
    expect(recipes).toHaveLength(341)
    expect(eras).toHaveLength(5)
    expect(historicalResearch.records).toHaveLength(197)
    expect(runtimeCatalog.elements).toEqual(elements)
    expect(runtimeCatalog.recipes).toEqual(recipes)
    expect(runtimeCatalog.eras).toEqual(eras)
    expect(runtimeCatalog.collections).toEqual(collections)
    expect(runtimeCatalog.histories).toEqual(historicalResearch.records)
    expect(runtimeCatalog.sources).toEqual(historicalResearch.sources)
    expect(runtimeCatalog.recipeReviews).toEqual(recipeReviews.reviews)
    expect(runtimeCatalog.challenges).toEqual(challenges)
    expect(runtimeCatalog.elementsById.size).toBe(elements.length)
    expect(runtimeCatalog.recipeIndex.size).toBe(recipes.length)
    expect([...runtimeCatalog.elementsById.values()]).toEqual(elements)
    expect([...runtimeCatalog.researchByElementId.values()]).toEqual(historicalResearch.records)
    expect([...runtimeCatalog.reviewsByRecipeId.values()]).toEqual(recipeReviews.reviews)
    expect([...runtimeCatalog.challengesById.values()]).toEqual(challenges)
    expect(runtimeCatalog.starterElementIds).toEqual(elements.filter((element) => element.starter).map((element) => element.id))
  })

  it('builds a self-contained synthetic catalog without altering core indexes', () => {
    const item = { ...elements.find((x) => x.id === 'rock')!, id: 'synthetic-stone', name: 'Synthetic Stone' }
    const invented = { id: 'synthetic-combination', inputs: ['ember', 'tide'] as [string, string], result: 'synthetic-stone', flavor: 'Test only.' }
    const catalog = createRuntimeCatalog({
      elements: [...elements, item], recipes: [invented], eras, collections: [],
      sources: [], histories: [], recipeReviews: [], challenges: [],
    })
    expect(catalog.elementsById.get(item.id)?.name).toBe('Synthetic Stone')
    expect(catalog.recipeIndex.get('ember::tide')?.result).toBe(item.id)
    expect(runtimeCatalog.elementsById.has(item.id)).toBe(false)
  })

  it('allows the challenge reducer to resolve formulas using a supplied catalog', () => {
    const item = { ...elements.find((x) => x.id === 'rock')!, id: 'synthetic-result', name: 'Synthetic Result' }
    const invented = { id: 'synthetic-route', inputs: ['ember', 'tide'] as [string, string], result: item.id, flavor: 'Test.' }
    const catalog = createRuntimeCatalog({
      elements: [...elements, item], recipes: [invented], eras, collections: [],
      sources: [], histories: [], recipeReviews: [], challenges: [],
    })
    const challenge = {
      id: 'synthetic-lab', name: 'Test', starterIds: ['ember', 'tide'], targetId: item.id,
      allowedResultEraIds: ['first-light'], minimumAttempts: 1,
    }
    const reduce = createChallengeReducer(challenge, catalog)
    let state = createChallengeState(challenge)
    state = reduce(state, { type: 'place', slot: 'first', elementId: 'ember' })
    state = reduce(state, { type: 'place', slot: 'second', elementId: 'tide' })
    state = reduce(state, { type: 'combine' })
    expect(state.completed).toBe(true)
    expect(state.result?.resultId).toBe(item.id)
    expect(runtimeCatalog.recipeIndex.get('ember::tide')?.result).not.toBe(item.id)
  })
})
