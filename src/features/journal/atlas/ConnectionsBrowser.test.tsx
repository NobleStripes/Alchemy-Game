// @vitest-environment jsdom

import '../../../game/state/testSupport'
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { historicalEntrySchema } from '../../../game/content/schema'
import { useGameStore } from '../../../game/state/useGameStore'
import { ConnectionsBrowser } from './ConnectionsBrowser'
import { AtlasRelatedDiscoveries } from './AtlasRelatedDiscoveries'

afterEach(cleanup)

const catalog = useGameStore.getState().catalog
const select = (name: string) => screen.getByRole('combobox', { name })
const button = (name: string) => screen.getByRole('button', { name })

function open(...ids: string[]) {
  const user = userEvent.setup()
  const onSelect = vi.fn()
  render(<ConnectionsBrowser discovered={new Set(ids)} onSelect={onSelect} />)
  return { user, onSelect }
}

it('keeps article groups and citations scoped to discovered outgoing claims', () => {
  const citations = vi.fn(() => null)
  render(<AtlasRelatedDiscoveries record={catalog.researchByElementId.get('writing')!}
    discovered={new Set(['writing', 'papyrus', 'clay', 'clay-tablet'])} citations={citations} onSelect={vi.fn()} />)
  expect(screen.getByRole('heading', { name: 'Administrative' })).toBeVisible()
  expect(screen.getByRole('heading', { name: 'Material' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Read history of Papyrus' })).toBeVisible()
  expect(screen.queryByRole('heading', { name: 'Technological' })).toBeNull()
  expect(screen.queryByText('Clay Tablet')).toBeNull()
  expect(citations.mock.calls).toEqual([[['met-barley-account']], [[]]])
})

it('groups reciprocal articles once and preserves each direction, explanation and source', async () => {
  const { user, onSelect } = open('clay', 'pottery', 'writing')
  const group = within(screen.getByRole('list', { name: 'Material relationships' }))
  expect(group.getAllByRole('listitem')).toHaveLength(1)
  for (const id of ['clay', 'pottery']) {
    const claim = catalog.researchByElementId.get(id)!.relatedDiscoveries[0]
    expect(group.getByText(claim.explanation)).toBeVisible()
    const source = catalog.sourcesById.get(claim.sourceIds[0])!
    expect(group.getByRole('link', { name: source.title })).toHaveAttribute('href', source.url)
  }
  expect(screen.queryByText(/Amphora/)).toBeNull()
  expect(screen.queryByRole('link', { name: catalog.sourcesById.get('met-amphora-bronze')!.title })).toBeNull()
  await user.selectOptions(select('Direction'), 'Incoming')
  expect(screen.getByText('Incoming: Pottery to Clay')).toBeVisible()
  expect(screen.queryByText('Outgoing: Clay to Pottery')).toBeNull()
  await user.selectOptions(select('Relationship category'), 'administrative')
  expect(screen.queryByRole('list', { name: 'Material relationships' })).toBeNull()
  await user.click(button('Open Writing'))
  expect(onSelect).toHaveBeenCalledWith('writing')
})

it('allows keyboard expansion, bounded revisits and return without synthesizing reverse claims', async () => {
  const { user, onSelect } = open('kiln', 'pottery', 'fired-brick')
  await user.selectOptions(select('Starting discovery'), 'kiln')
  await user.selectOptions(select('Evidence classification'), 'gameplay-abstraction')
  expect(screen.queryByRole('button', { name: 'Expand Pottery' })).toBeNull()
  button('Expand Fired Brick').focus()
  await user.keyboard('{Enter}')
  expect(screen.getByRole('heading', { name: 'Connections for Fired Brick' })).toHaveFocus()
  expect(screen.getByText('Incoming: Kiln to Fired Brick')).toBeVisible()
  await user.selectOptions(select('Direction'), 'Outgoing')
  expect(screen.getByRole('status')).toHaveTextContent('No connections match')
  await user.selectOptions(select('Direction'), '')
  await user.click(button('Expand Kiln'))
  await user.click(button('Expand Fired Brick'))
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  await user.click(button('Return to origin: Kiln'))
  expect(screen.getByRole('heading', { name: 'Connections for Kiln' })).toHaveFocus()
  expect(onSelect).not.toHaveBeenCalled()
})

it('accepts uncategorized links but rejects unknown subjects independently of evidence', () => {
  const record = catalog.researchByElementId.get('plow')!
  expect(historicalEntrySchema.safeParse(record).success).toBe(true)
  expect(historicalEntrySchema.safeParse({
    ...record, relatedDiscoveries: [{ ...record.relatedDiscoveries[0], category: 'documented' }],
  }).success).toBe(false)
  open('plow', 'bronze')
  expect(screen.getByRole('list', { name: 'Uncategorized relationships' })).toHaveTextContent('Gameplay association')
})
