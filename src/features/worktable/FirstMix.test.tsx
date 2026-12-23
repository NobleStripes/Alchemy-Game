// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import '../../game/state/testSupport'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { SAVE_KEY } from '../../game/state/persistence'
import { useGameStore } from '../../game/state/useGameStore'
import { FirstMix } from './FirstMix'

describe('FirstMix', () => {
  afterEach(cleanup)

  it('renders instructions in a paragraph, guides a reverse-order mix, and never touches campaign saves', async () => {
    const user = userEvent.setup()
    const { container, unmount } = render(<FirstMix />)

    const guide = container.querySelector('.first-mix')!
    expect(guide.querySelector('p')).toHaveTextContent('Choose Fire from Elements.')

    await user.click(screen.getByRole('button', { name: 'Skip walkthrough' }))
    expect(guide.querySelector('p')).toBeNull()
    expect(window.localStorage.getItem(SAVE_KEY)).toBeNull()

    unmount()
    const reopened = render(<FirstMix />)
    expect(screen.getByRole('button', { name: 'Start walkthrough' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Start walkthrough' }))
    expect(reopened.container.querySelector('.first-mix p')).toHaveTextContent('Choose Fire from Elements.')

    act(() => { useGameStore.getState().selectElement('tide') })
    expect(reopened.container.querySelector('.first-mix p')).toHaveTextContent('choose Fire')

    act(() => { useGameStore.getState().selectElement('ember') })
    expect(reopened.container.querySelector('.first-mix')).toHaveTextContent('3 of 3')

    act(() => { useGameStore.getState().transmute() })
    await useGameStore.flushProgress()
    expect(reopened.container.querySelector('.first-mix p')).toHaveTextContent('You made Steam!')

    const savedBeforeFinish = window.localStorage.getItem(SAVE_KEY)
    await user.click(screen.getByRole('button', { name: 'Finish walkthrough' }))
    expect(window.localStorage.getItem(SAVE_KEY)).toBe(savedBeforeFinish)
    expect(screen.getByRole('button', { name: 'Start walkthrough' })).toBeInTheDocument()
  })
})
