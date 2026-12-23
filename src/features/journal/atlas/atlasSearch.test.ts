import { expect, it } from 'vitest'
import { coreRuntimeCatalog, createRuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { createAtlasIndex, searchHistories } from './atlasSearch'

const name = 'Ἐμπεδοκλῆς'
const element = { ...coreRuntimeCatalog.elements[0], name }
const record = coreRuntimeCatalog.researchByElementId.get(element.id)!
const catalog = createRuntimeCatalog({
  ...coreRuntimeCatalog,
  elements: [element],
  histories: [{
    ...record,
    historicalOverview: { ...record.historicalOverview, text: 'Rōma: Dīwān al-Khwārizmī, O’Neill’s, ʿAbbās.' },
    relatedDiscoveries: [],
  }],
})
const index = createAtlasIndex(catalog, new Set([element.id]))

it.each([
  'ΕΜΠΕΔΟΚΛΗΣ', 'εμπεδοκλησ', 'Roma', 'RO\u0304MA',
  '  khwarizmi,   diwan\tAL ', 'AL‑KHWARIZMI', 'al khwārizmī',
  "O'Neill's", 'oneills', 'Abbas', '  ',
])('matches %s without changing the original spelling', (query) => {
  expect(searchHistories(query, index).map((entry) => entry.name)).toEqual([name])
})

it('requires every word and does not turn punctuation alone into a match', () => {
  expect(searchHistories('roma nonexistentword', index)).toEqual([])
  expect(searchHistories('---', index)).toEqual([])
})
