// @vitest-environment jsdom

import '../../../game/state/testSupport'
import '@testing-library/jest-dom/vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { coreRuntimeCatalog as core, createRuntimeCatalog } from '../../../game/content/runtimeCatalog'
import type { HistoricalResearchSource } from '../../../game/content/research'
import { useGameStore } from '../../../game/state/useGameStore'
import { BibliographyBrowser } from './BibliographyBrowser'

afterEach(cleanup)

const recipe = core.recipes[0]
const article = core.researchByElementId.get(recipe.inputs[0])!
const discovered = new Set([...recipe.inputs, recipe.result])
const study: HistoricalResearchSource = {
  id: 'study', title: 'An [example]', authors: ['Renée Doe'], institution: 'Archives',
  publicationDate: '2001-02-03', sourceType: 'peer-reviewed-study', url: 'https://example.org/study',
  verification: {
    status: 'verified', accessedUrl: 'https://example.org/abstract', checkedOn: '2025-01-01',
    accessLevel: 'abstract-only', locator: 'Opening paragraph.',
  },
}
const museum: HistoricalResearchSource = {
  ...study, id: 'museum', title: 'Tools', authors: [], institution: 'City Museum',
  publicationDate: null, sourceType: 'museum-collection', url: 'https://example.org/tools',
  verification: {
    status: 'verified', accessedUrl: 'https://example.org/tools', checkedOn: '2024-01-01',
    accessLevel: 'collection-record', locator: 'Object description.',
  },
}
const catalog = createRuntimeCatalog({
  ...core,
  sources: [
    study, museum, { ...study, id: 'link', title: 'Related only' },
    { ...study, id: 'pending', title: 'Unverified', verification: { status: 'pending', attemptedOn: '2025-01-01', reason: 'Unavailable' } },
  ],
  histories: [{
    ...article,
    historicalOverview: { ...article.historicalOverview, sourceIds: ['study', 'pending'] },
    historicalSignificance: { ...article.historicalSignificance, sourceIds: ['study'] },
    relatedDiscoveries: [{ elementId: recipe.result, sourceIds: ['link'], relationship: 'documented', explanation: 'Related' }],
  }],
  recipeReviews: [{ ...core.recipeReviews[0], recipeId: recipe.id, sourceIds: ['museum', 'study'] }],
})

function open(ids = discovered, performed = [recipe.id]) {
  useGameStore.setState({ catalog, discoveredRecipeIds: performed })
  const user = userEvent.setup()
  const onSelect = vi.fn()
  const view = render(<BibliographyBrowser discovered={ids} onSelect={onSelect} />)
  return { ...view, user, onSelect }
}

it('indexes only verified, visible references and updates performed and discovered associations', async () => {
  const { user, onSelect, rerender } = open(new Set(recipe.inputs), [])
  expect(screen.getByText('1 of 1 sources')).toBeVisible()
  expect(screen.getByText('Discovered articles (1)')).toBeVisible()
  expect(screen.getByText('Performed recipes (0)')).toBeVisible()
  expect(screen.queryByText('Unverified')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: article.elementName }))
  expect(onSelect).toHaveBeenCalledWith(article.elementId)
  rerender(<BibliographyBrowser discovered={discovered} onSelect={onSelect} />)
  expect(screen.getByText('Related only')).toBeVisible()
  expect(screen.queryByText('Tools')).not.toBeInTheDocument()
  act(() => useGameStore.setState({ discoveredRecipeIds: [recipe.id] }))
  expect(screen.getByText('3 of 3 sources')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Tools 0 discovered articles' }))
  expect(screen.getByRole('heading', { name: 'Tools' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: /→/ }))
  expect(onSelect).toHaveBeenLastCalledWith(recipe.result)
  await user.click(screen.getByLabelText('Select Tools'))
  rerender(<BibliographyBrowser discovered={new Set(recipe.inputs)} onSelect={onSelect} />)
  expect(screen.getByText('1 of 1 sources')).toBeVisible()
  expect(screen.getByText('Copy selected citations (0)')).toBeDisabled()
})

it('combines normalized search, publication date, type and access without treating verification as publication', async () => {
  const { user } = open()
  await user.type(screen.getByRole('searchbox'), 'example renee archives')
  await user.selectOptions(screen.getByLabelText('Publication date'), '2001-02-03')
  await user.selectOptions(screen.getByLabelText('Access level'), 'abstract-only')
  expect(screen.getByText('1 of 3 sources')).toBeVisible()
  expect(screen.getByText(/Verified 2025-01-01 · Abstract only/)).toBeVisible()
  expect(screen.getByText(/Opening paragraph/)).toBeVisible()
  expect(screen.getByRole('link', { name: study.url })).toHaveAttribute('href', study.url)
  expect(screen.getByRole('link', { name: 'https://example.org/abstract' })).toHaveAttribute('href', 'https://example.org/abstract')
  await user.selectOptions(screen.getByLabelText('Source type'), 'museum-collection')
  expect(screen.getByText('No matching sources.')).toBeVisible()
  await user.clear(screen.getByRole('searchbox'))
  await user.selectOptions(screen.getByLabelText('Publication date'), 'unknown')
  expect(screen.getByText('No matching sources.')).toBeVisible()
  await user.selectOptions(screen.getByLabelText('Access level'), 'collection-record')
  expect(screen.getByRole('heading', { name: 'Tools' })).toBeVisible()
})

it('copies original URLs, citations, escaped Markdown and multiple references, reporting clipboard failures', async () => {
  const { user } = open()
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
  await user.click(screen.getByText('Copy URL'))
  expect(write).toHaveBeenLastCalledWith(study.url)
  await user.click(screen.getByText('Copy citation'))
  expect(write).toHaveBeenLastCalledWith(expect.stringContaining('Renée Doe. (2001-02-03). “An [example]”. Archives.'))
  await user.click(screen.getByText('Copy Markdown'))
  expect(write).toHaveBeenLastCalledWith(expect.stringContaining('[An \\[example\\]](<https://example.org/study>)'))
  await user.click(screen.getByLabelText('Select An [example]'))
  await user.click(screen.getByLabelText('Select Tools'))
  await user.type(screen.getByRole('searchbox'), 'Tools')
  await user.click(screen.getByText('Copy selected citations (2)'))
  expect(write).toHaveBeenLastCalledWith(expect.stringContaining(`${study.url}\n\nCity Museum (author not recorded). (n.d.). “Tools”. ${museum.url}`))
  write.mockRejectedValueOnce(new Error('Denied'))
  await user.click(screen.getByText('Copy URL'))
  expect(await screen.findByText(/Could not copy/)).toBeVisible()
})
