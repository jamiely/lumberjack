import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import LevelBanner from '../LevelBanner'
import { TimerBar } from '../TimerBar'

describe('LevelBanner', () => {
  it('shows nothing on level 1', () => {
    render(<LevelBanner level={1} />)
    expect(screen.queryByTestId('level-banner')).toBeNull()
  })

  it('stamps the new level', () => {
    render(<LevelBanner level={3} />)
    expect(screen.getByText('LEVEL 3')).toBeInTheDocument()
    expect(screen.getByText('FASTER!')).toBeInTheDocument()
  })
})

describe('TimerBar', () => {
  it('stays calm with plenty of time and warns when it runs short', () => {
    const { rerender } = render(<TimerBar timeRemaining={2.5} maxTime={5} />)
    expect(screen.getByTestId('timer-bar').dataset.low).toBe('false')
    rerender(<TimerBar timeRemaining={1} maxTime={5} />)
    expect(screen.getByTestId('timer-bar').dataset.low).toBe('true')
  })
})
