// @vitest-environment jsdom

import '../../game/state/testSupport'
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useGameStore } from '../../game/state/useGameStore'
import { DiscoveryTrail } from './DiscoveryTrail'

beforeEach(() => {
  localStorage.clear()
  useGameStore.getState().resetProgress()
})
afterEach(cleanup)

async function openTrail(elementId: string) {
  const user = userEvent.setup()
  const onViewHistory = vi.fn()
  const onCombinationPrepared = vi.fn()
  render(<DiscoveryTrail elementId={elementId} onViewHistory={onViewHistory}
    onCombinationPrepared={onCombinationPrepared} />)
  await user.click(screen.getByText('How I Discovered This'))
  await screen.findByText(/Gameplay discovery routes/)
  return { user, onViewHistory, onCombinationPrepared }
}

describe('Discovery trails', () => {
  it('shows each performed alternative without inferring order or revealing unknown inputs', async () => {
    useGameStore.setState({
      discoveredIds: ['steam', 'heat', 'ember', 'tide'],
      discoveredRecipeIds: ['heated-water', 'first-vapor', 'concentrated-flame'],
      experimentHistory: [],
    })
    const { user } = await openTrail('steam')
    expect(screen.getByText('Fire + Water → Steam')).toBeVisible()
    expect(screen.getByText('Heat + Water → Steam')).toBeVisible()
    expect(screen.getAllByText(/Material process/)).toHaveLength(2)
    expect(screen.getByText(/formulas remain unknown/)).toBeVisible()
    expect(screen.queryByText(/Mist/)).toBeNull()
    expect(screen.queryByText('Fire + Fire → Heat')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Expand Heat' }))
    expect(screen.getByText(/Symbolic association/)).toBeVisible()
    expect(screen.getByText('Fire + Fire → Heat')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Collapse Heat' }))
    expect(screen.queryByText('Fire + Fire → Heat')).toBeNull()
  })

  it('stops a Sand → Dust → Sand cycle and collapses the expanded branch', async () => {
    useGameStore.setState({
      discoveredIds: ['dust', 'sand', 'sea', 'wind'],
      discoveredRecipeIds: ['shore-sand', 'windblown-sand'],
    })
    const { user } = await openTrail('sand')
    await user.click(screen.getByRole('button', { name: 'Expand Dust' }))
    expect(screen.getByText('Sand + Wind → Dust')).toBeVisible()
    expect(screen.getByText(/cycle ends here/)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Expand Sand' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Collapse all branches' }))
    expect(screen.queryByText('Sand + Wind → Dust')).toBeNull()
    expect(screen.getByRole('button', { name: 'Expand Dust' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('inspects prerequisites, opens Atlas and goes back without preparing until explicitly asked', async () => {
    useGameStore.setState({
      discoveredIds: ['steam', 'heat', 'ember', 'tide', 'stone'],
      discoveredRecipeIds: ['heated-water', 'concentrated-flame'],
      firstSlotId: 'stone', secondSlotId: 'tide',
    })
    const before = useGameStore.getState()
    const { user, onViewHistory, onCombinationPrepared } = await openTrail('steam')
    await user.click(screen.getByRole('button', { name: 'Inspect Heat' }))
    await user.click(screen.getByRole('button', { name: 'Inspect Fire' }))
    expect(screen.getByText('Starting essence')).toBeVisible()
    const atlas = screen.getByRole('button', { name: 'Atlas history: Fire' })
    await user.click(atlas)
    expect(onViewHistory).toHaveBeenCalledWith('ember', atlas)
    await user.click(screen.getByRole('button', { name: 'Back to previous discovery' }))
    expect(useGameStore.getState()).toBe(before)
    await user.click(screen.getByRole('button', { name: 'Prepare Fire + Fire' }))
    expect(onCombinationPrepared).toHaveBeenCalledOnce()
    expect(useGameStore.getState()).toMatchObject({ firstSlotId: 'ember', secondSlotId: 'ember' })
  })

  it('identifies an automatic age grant without fabricating a formula', async () => {
    useGameStore.setState({ discoveredIds: ['human'] })
    await openTrail('human')
    expect(screen.getByText(/Automatically granted in Stone Age/)).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Prepare/ })).toBeNull()
  })
})
