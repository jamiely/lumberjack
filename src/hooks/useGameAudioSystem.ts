import { useEffect } from 'react'
import type { GameState } from '../game/GameState'
import { useGameAudio } from '../audio/hooks/useGameAudio'

// Each level raises the chop a little, so speed is heard as well as seen
const CHOP_PITCH_PER_LEVEL = 0.04
const MAX_CHOP_PITCH = 1.3

export const chopPitchForLevel = (level: number): number =>
  Math.min(MAX_CHOP_PITCH, 1 + (level - 1) * CHOP_PITCH_PER_LEVEL)

export function useGameAudioSystem(_gameState: GameState, stateMachine?: EventTarget) {
  const { playChopAtPitch, playHitSound, playGameOverSound, playTimerWarning, playLevelUp } = useGameAudio()

  useEffect(() => {
    if (!stateMachine) return

    // Listen to game events for audio responses
    const handleChop = (event: Event) => {
      const level = (event as CustomEvent<{ level?: number } | undefined>).detail?.level ?? 1
      playChopAtPitch(chopPitchForLevel(level))
    }

    const handleLevelUp = (event: Event) => {
      playLevelUp((event as CustomEvent<{ level: number }>).detail.level)
    }

    const handleHit = () => {
      playHitSound()
    }

    const handleGameOver = () => {
      playGameOverSound()
    }

    const handleTimerWarning = () => {
      playTimerWarning()
    }

    // Add event listeners
    stateMachine.addEventListener('chop', handleChop)
    stateMachine.addEventListener('levelUp', handleLevelUp)
    stateMachine.addEventListener('hit', handleHit)
    stateMachine.addEventListener('gameOver', handleGameOver)
    stateMachine.addEventListener('timerWarning', handleTimerWarning)

    return () => {
      // Clean up event listeners
      stateMachine.removeEventListener('chop', handleChop)
      stateMachine.removeEventListener('levelUp', handleLevelUp)
      stateMachine.removeEventListener('hit', handleHit)
      stateMachine.removeEventListener('gameOver', handleGameOver)
      stateMachine.removeEventListener('timerWarning', handleTimerWarning)
    }
  }, [stateMachine, playChopAtPitch, playHitSound, playGameOverSound, playTimerWarning, playLevelUp])
}
