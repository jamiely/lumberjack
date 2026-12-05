import type { GameState } from '../GameState'
import type { GameCommand, GameEvent } from './GameCommand'
import { GAME } from '../../config/constants'
import { drainRateForScore } from '../Difficulty'

export class TickCommand implements GameCommand {
  private deltaTime: number
  private events: GameEvent[] = []
  
  constructor(deltaTime: number) {
    this.deltaTime = deltaTime
  }

  execute(state: GameState): GameState {
    this.events = []
    if (state.gameOver) {
      return state
    }

    const newTimeRemaining = Math.max(0, state.timeRemaining - this.deltaTime * drainRateForScore(state.score))

    // Warn once as the timer crosses into the danger zone
    if (newTimeRemaining <= GAME.TIMER_WARNING_THRESHOLD_SEC && state.timeRemaining > GAME.TIMER_WARNING_THRESHOLD_SEC) {
      this.events.push({ type: 'timerWarning' })
    }
    
    // Game over if timer expires
    if (newTimeRemaining <= 0) {
      this.events.push({ type: 'gameOver' })
      return {
        ...state,
        timeRemaining: 0,
        gameOver: true,
        playerState: 'hit'
      }
    }

    return {
      ...state,
      timeRemaining: newTimeRemaining
    }
  }

  getEvents(): GameEvent[] {
    return this.events
  }
}
