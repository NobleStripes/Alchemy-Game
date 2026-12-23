// @vitest-environment jsdom

import '../../../game/state/testSupport'
import '@testing-library/jest-dom/vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { useGameStore } from '../../../game/state/useGameStore'
import { citedSources } from './atlasSearch'
import { historicalMethods } from './historicalMethods'
import { MethodsGlossary } from './MethodsGlossary'

afterEach(cleanup)

it('prioritizes related methods without exposing undiscovered examples or changing progress', async () => {
  useGameStore.setState({ discoveredIds: ['tree'], insightCredits: 0 })
  const before = useGameStore.getState()
  const { rerender } = render(<MethodsGlossary elementId="tree" />)
  const summary = screen.getByText('Historical methods glossary')
  expect(summary.closest('details')).not.toHaveAttribute('open')
  expect(screen.queryByRole('button')).toBeNull()
  await userEvent.click(summary)
  const first = (await screen.findAllByRole('term'))[0]
  expect(first).toHaveTextContent('Dendrochronology')
  expect(first).toHaveTextContent('For this article')
  expect(screen.queryByText(/Sweet Track/)).toBeNull()
  expect(screen.queryByRole('link', { name: /Example source/ })).toBeNull()
  expect(useGameStore.getState()).toBe(before)

  act(() => useGameStore.setState({ discoveredIds: ['tree', 'road'] }))
  expect(screen.getByText(/Sweet Track in Somerset/)).toBeVisible()
  expect(screen.getByRole('link', { name: /Example source/ })).toHaveAttribute(
    'href', before.catalog.sourcesById.get('sweet-track')!.url,
  )
  rerender(<MethodsGlossary elementId="road" />)
  expect(screen.getByText('Historical methods glossary').closest('details')).not.toHaveAttribute('open')
})

it('keeps examples tied to the verified sources of their researched discoveries', async () => {
  const { catalog } = useGameStore.getState()
  for (const { example, related } of historicalMethods) {
    const record = catalog.researchByElementId.get(example.elementId)!
    expect(citedSources(record, new Set())).toContain(example.sourceId)
    expect(catalog.sourcesById.get(example.sourceId)?.verification.status).toBe('verified')
    for (const id of related) expect(catalog.researchByElementId.has(id), id).toBe(true)
  }
  useGameStore.setState({ discoveredIds: historicalMethods.map(({ example }) => example.elementId) })
  render(<MethodsGlossary elementId="net" />)
  await userEvent.click(screen.getByText('Historical methods glossary'))
  expect(await screen.findAllByRole('link', { name: /Example source/ })).toHaveLength(historicalMethods.length)
  expect(screen.getByText(/Antrea measurement dates/)).toHaveTextContent('Abstract only; full paper not reviewed')
})
