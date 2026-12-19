// @vitest-environment jsdom

import '../../../game/state/testSupport'
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { coreRuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { chronologyStatus, earliestEvidence, evidenceOrder } from './chronology'
import { ChronologyBrowser } from './ChronologyBrowser'

afterEach(cleanup)

const records = coreRuntimeCatalog.researchByElementId
const papyrus = records.get('papyrus')!

it('distinguishes missing, explicitly undated and mixed chronologies', () => {
  expect(chronologyStatus(undefined)).toBe('none')
  expect(chronologyStatus({ ...papyrus, approximateDates: [] })).toBe('none')
  expect(chronologyStatus(records.get('fossil'))).toBe('undated')
  expect(earliestEvidence(records.get('fossil'))).toBeUndefined()
  expect(chronologyStatus(records.get('salt'))).toBe('dated')
  expect(earliestEvidence(records.get('salt'))).toBeLessThan(0)
})

it('compares evidence ranges, centuries and ages without assigning years to named periods', () => {
  expect(earliestEvidence(papyrus)).toBe(-3000)
  expect(evidenceOrder(papyrus.approximateDates[1])).toBe(-2600)
  expect(earliestEvidence(records.get('cave-painting'))).toBeLessThan(earliestEvidence(records.get('house'))!)
  expect(earliestEvidence(records.get('house'))).toBeLessThan(earliestEvidence(papyrus)!)
  const named = records.get('sickle')!.approximateDates.filter((entry) => entry.dateRange.includes('Late Bronze Age'))
  const record = { ...papyrus, approximateDates: named }
  expect(chronologyStatus(record)).toBe('dated')
  expect(earliestEvidence(record)).toBeUndefined()
})

it('links only discovered evidence in approximate order and keeps original qualifications', async () => {
  const onSelect = vi.fn()
  const discovered = new Set(['geometry', 'sickle', 'cave-painting', 'fossil'])
  render(<ChronologyBrowser discovered={discovered} onSelect={onSelect} />)
  const dated = within(screen.getByRole('region', { name: 'Dated evidence' }))
  const links = dated.getAllByRole('button')
  expect(links[0]).toHaveAccessibleName(/Cave Painting: At least 51,200 years ago/)
  expect(links.at(-1)).toHaveAccessibleName(/Geometry: 263 CE/)
  expect(screen.getByText(/Late Bronze Age: Glascoed/)).toBeVisible()
  expect(screen.getByText('Fossil')).toBeVisible()
  expect(screen.queryByText(/Hemaka|Papyrus/)).not.toBeInTheDocument()
  await userEvent.click(links[0])
  expect(onSelect).toHaveBeenCalledWith('cave-painting')
})

it('shows a spoiler-free empty state', () => {
  render(<ChronologyBrowser discovered={new Set()} onSelect={vi.fn()} />)
  expect(screen.getByText(/No chronology notes/)).toBeVisible()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})
