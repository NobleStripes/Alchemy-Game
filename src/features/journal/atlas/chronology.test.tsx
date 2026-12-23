// @vitest-environment jsdom

import '../../../game/state/testSupport'
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { coreRuntimeCatalog } from '../../../game/content/runtimeCatalog'
import { historicalChronologySchema } from '../../../game/content/schema'
import { chronologyStatus, earliestEvidence, formatBounds, yearDistance } from './chronology'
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
  expect(earliestEvidence(records.get('salt'))).toBeUndefined()
})

it('orders only explicit calendar bounds, never numbers in a date label', () => {
  expect(earliestEvidence(papyrus)).toBe(-3000)
  expect(earliestEvidence(records.get('house'))).toBeUndefined()
  expect(earliestEvidence(records.get('cave-painting'))).toBeUndefined()
  expect(earliestEvidence(records.get('geometry'))).toBe(-1000)
  const named = records.get('sickle')!.approximateDates.filter((entry) => entry.dateRange.includes('Late Bronze Age'))
  const record = { ...papyrus, approximateDates: named }
  expect(chronologyStatus(record)).toBe('dated')
  expect(earliestEvidence(record)).toBeUndefined()
})

it('orders BCE through CE without adding a year zero', () => {
  expect([-100, 1, -500, -1, -3000, -5000].sort((a, b) => yearDistance(b, a)))
    .toEqual([-5000, -3000, -500, -100, -1, 1])
  expect(yearDistance(-1, 1)).toBe(1)
  expect(yearDistance(-100, 100)).toBe(199)
  expect(formatBounds({ startYear: -100, endYear: 100, approximate: true })).toBe('Approximate: 100 BCE to 100 CE')
})

it.each([[0, 1], [-1, 0], [-100, -500], [10, -10], [1.5, 2]])('rejects invalid bounds %i to %i', (startYear, endYear) => {
  const bounds = { startYear, endYear, approximate: true }
  expect(historicalChronologySchema.safeParse({ ...papyrus.approximateDates[0], bounds }).success).toBe(false)
})

it('rejects bounds for undated records and false precision', () => {
  const bounds = { startYear: -100, endYear: 100, approximate: false }
  for (const date of [records.get('fossil')!.approximateDates[0], papyrus.approximateDates[0]]) {
    expect(historicalChronologySchema.safeParse({ ...date, bounds }).success).toBe(false)
  }
})

it('links only discovered evidence in approximate order and keeps original qualifications', async () => {
  const onSelect = vi.fn()
  const discovered = new Set(['geometry', 'sickle', 'cave-painting', 'fossil', 'glass'])
  render(<ChronologyBrowser discovered={discovered} onSelect={onSelect} />)
  const dated = within(screen.getByRole('region', { name: '1000 to 1 BCE' }))
  expect(dated.getAllByRole('button')).toHaveLength(3)
  expect(dated.getByText('Approximate: 100 BCE to 100 CE')).toBeVisible()
  const awaiting = within(screen.getByRole('region', { name: 'Awaiting structured dating' }))
  const painting = awaiting.getByRole('button', { name: /Cave Painting: At least 51,200 years ago/ })
  expect(screen.getByText(/Late Bronze Age: Glascoed/)).toBeVisible()
  expect(screen.getByText('Fossil')).toBeVisible()
  expect(screen.queryByText(/Hemaka|Papyrus/)).not.toBeInTheDocument()
  await userEvent.click(painting)
  expect(onSelect).toHaveBeenCalledWith('cave-painting')
})

it('keeps overlapping dates, reverses the timeline and combines filters with verified sources', async () => {
  const user = userEvent.setup()
  render(<ChronologyBrowser discovered={new Set(['metal', 'market', 'lens'])} onSelect={vi.fn()} />)
  expect(screen.getAllByText('c. 5100-4600 calibrated BCE')).toHaveLength(2)
  expect(screen.getAllByRole('button')[0]).toHaveAccessibleName(/Market/)
  await user.selectOptions(screen.getByLabelText('Order'), 'newest')
  expect(screen.getAllByRole('button')[0]).toHaveAccessibleName(/Lens/)
  await user.selectOptions(screen.getByLabelText('Region'), 'Nimrud, Assyria (present-day Iraq)')
  await user.selectOptions(screen.getByLabelText('Article evidence'), 'disputed')
  await user.selectOptions(screen.getByLabelText('Date type'), 'dated-evidence')
  await user.selectOptions(screen.getByLabelText('Gameplay age'), 'iron-age')
  expect(screen.getByRole('button')).toHaveAccessibleName(/Lens/)
  await user.click(screen.getByText('Sources (1)'))
  expect(screen.getByRole('link')).toHaveAttribute('href', coreRuntimeCatalog.sourcesById.get('bm-nimrud')!.url)
  await user.selectOptions(screen.getByLabelText('Gameplay age'), 'first-light')
  expect(screen.getByRole('status')).toHaveTextContent('0 matching')
})

it('shows a spoiler-free empty state', () => {
  render(<ChronologyBrowser discovered={new Set()} onSelect={vi.fn()} />)
  expect(screen.getByText(/No chronology notes/)).toBeVisible()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})
