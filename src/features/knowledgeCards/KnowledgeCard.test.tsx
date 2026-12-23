// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it } from 'vitest'
import { createRuntimeCatalog, runtimeCatalog } from '../../game/content/runtimeCatalog'
import { KnowledgeCard } from './KnowledgeCard'
import { cardSourceIds, selectKnowledgeCard } from './knowledgeCardSelectors'

afterEach(cleanup)

const complete = {
  discovered: new Set(runtimeCatalog.elementsById.keys()),
  performed: new Set(runtimeCatalog.recipesById.keys()),
  unlocked: new Set(runtimeCatalog.eras.map(({ id }) => id)),
  exhausted: new Set<string>(),
  newUses: false,
}

it('provides every discovery with a card, resolving citations and rejecting hidden elements', () => {
  const hidden = { ...complete, discovered: new Set<string>() }
  for (const element of runtimeCatalog.elements) {
    expect(selectKnowledgeCard(runtimeCatalog, element.id, hidden)).toBeUndefined()
    const card = selectKnowledgeCard(runtimeCatalog, element.id, complete)!
    expect(card.element).toBe(element)
    const markup = renderToStaticMarkup(<KnowledgeCard card={card} />)
    expect(markup).toContain('Your discoveries')
    expect(markup.includes('Historical research is in progress.')).toBe(!card.history && !card.overview)
    for (const id of cardSourceIds(card)) expect(card.sourcesById.get(id)?.verification.status).toBe('verified')
    expect(card.applications).toEqual(runtimeCatalog.recipesByIngredient.get(element.id) ?? [])
  }
})

it('keeps steps, evidence and full references expandable alongside cited summaries', async () => {
  const user = userEvent.setup()
  const card = selectKnowledgeCard(runtimeCatalog, 'steam')!
  const source = runtimeCatalog.sourcesById.get('usgs-condensation')!
  const record = runtimeCatalog.researchByElementId.get('steam')!
  render(<KnowledgeCard card={card} />)

  expect(screen.getByRole('article', { name: 'Steam' })).toHaveAttribute('data-template', 'natural-phenomenon')
  expect(screen.getByText(card.overview!.text)).toBeVisible()
  expect(screen.getByText('Did you know?')).toBeVisible()
  expect(screen.getByText(card.curiosity!.text).querySelector('a')).toHaveAttribute('href', source.url)
  expect(screen.getByText(card.process[0].text)).not.toBeVisible()
  await user.click(screen.getByText('How it happens'))
  for (const step of card.process) expect(screen.getByText(step.text)).toBeVisible()
  await user.click(screen.getByText(/^Sources \(/))
  expect(screen.getByRole('link', { name: source.title })).toBeVisible()
  expect(screen.getByText(source.title).parentElement).toHaveTextContent(source.institution)
  expect(screen.getByText(card.significance!.text)).toBeVisible()
  expect(screen.getByText(card.uncertainty[0].text)).toBeVisible()
  expect(screen.getByText(record.approximateDates[0].note)).not.toBeVisible()
  await user.click(screen.getByText('Dates, geography and evidence'))
  expect(screen.getByText(record.approximateDates[0].note)).toBeVisible()
  expect(document.getElementById('article-chronology')).toBeNull()
  expect(document.getElementById('article-evidence')).toBeNull()
})

it('keeps long research passages intact while folding supporting text', async () => {
  const user = userEvent.setup()
  const card = selectKnowledgeCard(createRuntimeCatalog({ ...runtimeCatalog, knowledgeCards: [] }), 'ember')!
  const record = card.history!
  render(<KnowledgeCard card={card} />)
  expect(screen.getByText(record.historicalOverview.text)).toBeVisible()
  expect(screen.getByText(record.historicalSignificance.text)).not.toBeVisible()
  expect(screen.getByText(record.historicalUncertainty[0])).not.toBeVisible()
  await user.click(screen.getByText('Why it mattered'))
  await user.click(screen.getByText('Historical uncertainty'))
  expect(screen.getByText(record.historicalSignificance.text)).toBeVisible()
  for (const note of record.historicalUncertainty) expect(screen.getByText(note)).toBeVisible()
})

it('renders the full overview for research-only discoveries with catalog relationships and applications', async () => {
  const user = userEvent.setup()
  const card = selectKnowledgeCard(runtimeCatalog, 'mist', complete)!
  const record = runtimeCatalog.researchByElementId.get('mist')!
  const recipes = runtimeCatalog.recipesByIngredient.get('mist')!
  const name = (id: string) => runtimeCatalog.elementsById.get(id)!.name
  render(<KnowledgeCard card={card} />)

  expect(screen.getByText(record.historicalOverview.text)).toBeInTheDocument()
  await user.click(screen.getByText('Process or use'))
  expect(screen.getByText(record.manufactureOrUse.text)).toBeVisible()
  await user.click(screen.getByText('Related discoveries'))
  for (const link of record.relatedDiscoveries) {
    expect(screen.getByText(link.explanation)).toBeVisible()
  }
  await user.click(screen.getByText(/^Recipe applications/))
  for (const { inputs, result } of recipes) {
    expect(screen.getByText(`${name(inputs[0])} + ${name(inputs[1])} → ${name(result)}`)).toBeVisible()
  }
})

it('omits relationships and applications that would reveal undiscovered elements', () => {
  const card = selectKnowledgeCard(runtimeCatalog, 'mist', { ...complete, discovered: new Set(['mist']) })!
  render(<KnowledgeCard card={card} />)

  expect(screen.queryByText('Related discoveries')).not.toBeInTheDocument()
  expect(screen.queryByText(/^Recipe applications/)).not.toBeInTheDocument()
})

it('renders only the gameplay description when both kinds of research are absent', () => {
  const catalog = createRuntimeCatalog({ ...runtimeCatalog, histories: [] })
  const card = selectKnowledgeCard(catalog, 'mist')!
  render(<KnowledgeCard card={card} />)

  expect(screen.getByText(card.element.description)).toBeVisible()
  expect(screen.getByText('Historical research is in progress.')).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Historical overview' })).not.toBeInTheDocument()
  expect(screen.queryByText('Process or use')).not.toBeInTheDocument()
})

it('can render card-specific statements without a full historical record', () => {
  const overview = { text: 'An editorial overview.', sourceIds: ['usgs-condensation'] }
  const process = { ...overview, text: 'An editorial process.' }
  const curiosity = { ...overview, text: 'An editorial curiosity.' }
  const catalog = createRuntimeCatalog({
    ...runtimeCatalog,
    histories: [],
    knowledgeCards: [{ elementId: 'steam', template: 'natural-phenomenon', overview, process: [process], curiosity }],
  })
  render(<KnowledgeCard card={selectKnowledgeCard(catalog, 'steam')!} />)

  expect(screen.getByText(overview.text)).toBeInTheDocument()
  expect(screen.getByText(process.text)).toBeInTheDocument()
  expect(screen.getByText(curiosity.text)).toBeInTheDocument()
  expect(screen.queryByText(/research is in progress/i)).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Historical dates and geography' })).not.toBeInTheDocument()
})
