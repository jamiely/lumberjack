import { describe, it, expect } from 'vitest'
import { levelForScore, drainRateForScore } from '../Difficulty'
import { ChopCommand } from '../commands/ChopCommand'
import { TickCommand } from '../commands/TickCommand'
import { createInitialGameState, type GameState } from '../GameState'
import { GAME } from '../../config/constants'

const safeTree: GameState['treeSegments'] = [
  { branchSide: 'none' },
  { branchSide: 'none' },
  { branchSide: 'none' }
]

describe('Difficulty', () => {
  it('steps up a level every CHOPS_PER_LEVEL chops', () => {
    expect(levelForScore(0)).toBe(1)
    expect(levelForScore(GAME.CHOPS_PER_LEVEL - 1)).toBe(1)
    expect(levelForScore(GAME.CHOPS_PER_LEVEL)).toBe(2)
    expect(levelForScore(GAME.CHOPS_PER_LEVEL * 3)).toBe(4)
  })

  it('drains faster each level up to a ceiling', () => {
    expect(drainRateForScore(0)).toBe(GAME.BASE_DRAIN_PER_SEC)
    expect(drainRateForScore(GAME.CHOPS_PER_LEVEL)).toBeGreaterThan(GAME.BASE_DRAIN_PER_SEC)
    expect(drainRateForScore(10_000)).toBe(GAME.MAX_DRAIN_PER_SEC)
  })

  it('a steady 4 chops per second no longer keeps up after a few levels', () => {
    const perChop = GAME.TIME_ADDED_PER_CHOP_SEC * 4
    expect(perChop).toBeGreaterThanOrEqual(drainRateForScore(0))
    expect(perChop).toBeLessThan(drainRateForScore(GAME.CHOPS_PER_LEVEL * 3))
  })
})

describe('TickCommand drain', () => {
  it('drains by the level rate', () => {
    const state = { ...createInitialGameState(), score: GAME.CHOPS_PER_LEVEL * 10 }
    const next = new TickCommand(0.5).execute(state)
    expect(next.timeRemaining).toBeCloseTo(state.timeRemaining - 0.5 * GAME.MAX_DRAIN_PER_SEC)
  })

  it('warns once when the timer crosses the warning threshold', () => {
    const tick = new TickCommand(0.1)
    tick.execute({ ...createInitialGameState(), timeRemaining: GAME.TIMER_WARNING_THRESHOLD_SEC + 0.05 })
    expect(tick.getEvents()).toEqual([{ type: 'timerWarning' }])
    tick.execute({ ...createInitialGameState(), timeRemaining: GAME.TIMER_WARNING_THRESHOLD_SEC - 0.2 })
    expect(tick.getEvents()).toEqual([])
  })

  it('reports game over when time runs out', () => {
    const tick = new TickCommand(0.1)
    const next = tick.execute({ ...createInitialGameState(), timeRemaining: 0.05 })
    expect(next.gameOver).toBe(true)
    expect(tick.getEvents().map(e => e.type)).toContain('gameOver')
  })
})

describe('ChopCommand events', () => {
  it('reports the level with each chop and a levelUp on the chop that crosses into a new level', () => {
    const chop = new ChopCommand('left')
    chop.execute({ ...createInitialGameState(), score: GAME.CHOPS_PER_LEVEL - 1, treeSegments: safeTree })
    expect(chop.getEvents()).toEqual([
      { type: 'chop', data: { side: 'left', level: 2 } },
      { type: 'levelUp', data: { level: 2 } }
    ])
    chop.execute({ ...createInitialGameState(), score: GAME.CHOPS_PER_LEVEL, treeSegments: safeTree })
    expect(chop.getEvents()).toEqual([{ type: 'chop', data: { side: 'left', level: 2 } }])
  })

  it('reports hit and gameOver, not chop, on a branch', () => {
    const chop = new ChopCommand('left')
    chop.execute({ ...createInitialGameState(), treeSegments: [{ branchSide: 'none' }, { branchSide: 'left' }] })
    expect(chop.getEvents().map(e => e.type)).toEqual(['hit', 'gameOver'])
  })

  it('a reset run starts back at level 1', () => {
    expect(levelForScore(createInitialGameState().score)).toBe(1)
  })
})
