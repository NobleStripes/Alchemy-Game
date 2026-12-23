import { describe, expect, it } from 'vitest'
import { createRuntimeCatalog, runtimeCatalog } from './runtimeCatalog'

const steamCard = {
  elementId: 'steam',
  template: 'natural-phenomenon',
  overview: { text: 'Water vapor is invisible.', sourceIds: ['usgs-condensation'] },
}

describe('Knowledge Card catalog data', () => {
  it('accepts partial coverage without affecting any recipe lookup or outcome', () => {
    const { knowledgeCardsByElementId, ...input } = runtimeCatalog
    const bare = createRuntimeCatalog(input)
    const edited = createRuntimeCatalog({ ...input, knowledgeCards: [steamCard] })

    expect(knowledgeCardsByElementId.get('steam')?.curiosity?.sourceIds).toEqual(['usgs-condensation'])
    expect(bare.knowledgeCardsByElementId.size).toBe(0)
    expect(edited.knowledgeCardsByElementId.get('steam')).toEqual(steamCard)
    expect(edited.knowledgeCardsByElementId.has('mist')).toBe(false)
    expect(edited.recipeIndex).toEqual(bare.recipeIndex)
    expect(edited.recipesByIngredient).toEqual(bare.recipesByIngredient)
  })

  it.each([
    ['unknown element', [{ ...steamCard, elementId: 'not-an-element' }], 'Unknown Knowledge Card element'],
    ['duplicate element', [steamCard, steamCard], 'Duplicate Knowledge Card record'],
    ['unknown template', [{ ...steamCard, template: 'unknown' }], 'Invalid option'],
    ['blank statement', [{ ...steamCard, overview: { ...steamCard.overview, text: ' ' } }], 'Too small'],
    ['uncited statement', [{ ...steamCard, overview: { ...steamCard.overview, sourceIds: [] } }], 'Too small'],
  ])('rejects %s', (_name, knowledgeCards, message) => {
    expect(() => createRuntimeCatalog({ ...runtimeCatalog, knowledgeCards })).toThrow(message)
  })

  it.each(['overview', 'highlights', 'process', 'significance', 'curiosity', 'uncertainty'] as const)(
    'rejects an unknown source in %s with its field path',
    (field) => {
      const statement = { ...steamCard.overview, sourceIds: ['not-a-source'] }
      const isList = field === 'highlights' || field === 'process'
      const knowledgeCards = [{ ...steamCard, [field]: isList ? [statement] : statement }]

      expect(() => createRuntimeCatalog({ ...runtimeCatalog, knowledgeCards })).toThrow(
        expect.objectContaining({
          issues: expect.arrayContaining([expect.objectContaining({
            path: [0, field, ...(isList ? [0] : []), 'sourceIds', 0],
            message: 'Unknown Knowledge Card source: not-a-source.',
          })]),
        }),
      )
    },
  )

  it('rejects an existing pending research source as support for a statement', () => {
    const pending = runtimeCatalog.sources.find((source) => source.verification.status === 'pending')!
    const knowledgeCards = [{ ...steamCard, overview: { ...steamCard.overview, sourceIds: [pending.id] } }]
    expect(() => createRuntimeCatalog({ ...runtimeCatalog, knowledgeCards })).toThrow('Unverified source')
  })
})
