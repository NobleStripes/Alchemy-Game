import { expect, it } from 'vitest'
import { coreRuntimeCatalog as catalog } from '../../../game/content/runtimeCatalog'
import { atlasOptions, emptyFilters, filterAndSort, type Filters, type Sort } from './atlasFilters'

function results(ids: string[], filters: Partial<Filters>, sort: Sort = 'ascending') {
  const elements = catalog.elements.filter(({ id }) => ids.includes(id))
  return filterAndSort(elements, catalog, { ...emptyFilters, ...filters }, sort,
    ['ember'], ['lens'], ['tide', 'ember']).map(({ id }) => id)
}

it('uses only discovered regional labels and merges equivalent sites, not geographical neighbours', () => {
  const elements = catalog.elements.filter(({ id }) => ['academy', 'stoa', 'lens'].includes(id))
  const { regions } = atlasOptions(elements, catalog)
  expect(regions).toEqual(['Athens', 'Greek-speaking Mediterranean', 'Nimrud, Assyria (present-day Iraq)'])
  expect(results(['academy', 'stoa'], { region: 'Athens' })).toEqual(['academy', 'stoa'])
  expect(results(['writing', 'clay', 'lens'], { region: 'Mesopotamia' })).toEqual(['clay'])
  expect(results(['writing', 'clay', 'lens'], { region: 'China' })).toEqual(['clay', 'writing'])
})

it('matches any documented interpretation and combines it with independent constraints', () => {
  const ids = ['metal', 'lens', 'heat']
  expect(results(ids, { evidence: 'attested' })).toEqual(['lens', 'metal'])
  expect(results(ids, { evidence: 'disputed', category: 'craft', age: 'iron-age', bookmarked: true })).toEqual(['lens'])
  expect(results(ids, { evidence: 'hypothesis' })).toEqual(['metal'])
  expect(results(ids, { research: 'awaiting', chronology: 'none' })).toEqual(['heat'])
  expect(results(ids, { reading: 'unread', research: 'awaiting' })).toEqual([])
})

it('orders recently viewed, unread and dated results ahead of missing records', () => {
  const ids = ['ember', 'heat', 'tide']
  expect(results(ids, {}, 'unread')).toEqual(['tide', 'ember', 'heat'])
  expect(results(ids, {}, 'recent')).toEqual(['tide', 'ember', 'heat'])
  expect(results(ids, {}, 'descending')).toEqual(['tide', 'heat', 'ember'])
  expect(results(['house', 'cave-painting', 'heat', 'lens', 'metal'], {}, 'earliest'))
    .toEqual(['metal', 'lens', 'cave-painting', 'heat', 'house'])
})
