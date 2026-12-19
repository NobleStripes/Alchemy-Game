import { expect, it } from 'vitest'
import { indexOutgoingRecipes } from './elementStatus'
import { getNewUseIds } from './newUses'

it('counts exhausted and still-active discoveries once, ignoring performed, earlier and future uses', () => {
  const catalog = {
    elementEraById: new Map([['one', 'early'], ['two', 'new'], ['three', 'future']]),
    recipesByIngredient: indexOutgoingRecipes([
      { id: 'old', inputs: ['spent', 'spent'], result: 'one', flavor: '' },
      { id: 'open', inputs: ['active', 'unchanged'], result: 'one', flavor: '' },
      { id: 'second', inputs: ['spent', 'active'], result: 'two', flavor: '' },
      { id: 'alternate', inputs: ['active', 'unknown'], result: 'two', flavor: '' },
      { id: 'done', inputs: ['done', 'done'], result: 'two', flavor: '' },
      { id: 'later', inputs: ['locked', 'locked'], result: 'three', flavor: '' },
    ]),
  }
  const discovered = ['spent', 'active', 'unchanged', 'done', 'locked']
  const performed = ['old', 'done']
  expect(getNewUseIds(catalog, discovered, performed, ['new'])).toEqual(['spent', 'active'])
  expect(getNewUseIds(catalog, discovered, performed, ['early', 'new'])).toEqual(['spent', 'active', 'unchanged'])
  expect(getNewUseIds(catalog, discovered, performed, [])).toEqual([])
})
