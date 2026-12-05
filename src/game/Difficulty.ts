import { GAME } from '../config/constants'

/** Level 1 for the first CHOPS_PER_LEVEL chops, then one level per CHOPS_PER_LEVEL more. */
export const levelForScore = (score: number): number =>
  1 + Math.floor(score / GAME.CHOPS_PER_LEVEL)

/** Seconds drained per second: each level drains faster, up to a ceiling a fast player can still outrun. */
export const drainRateForScore = (score: number): number =>
  Math.min(
    GAME.MAX_DRAIN_PER_SEC,
    GAME.BASE_DRAIN_PER_SEC + (levelForScore(score) - 1) * GAME.DRAIN_INCREASE_PER_LEVEL
  )
