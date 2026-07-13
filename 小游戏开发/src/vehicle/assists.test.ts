import { describe, expect, it } from 'vitest'
import { calculateSteeringLimit, chooseGear, driftScore, mergeInputs } from './assists'

describe('arcade vehicle assists', () => {
  it('reduces steering authority at high speed', () => {
    expect(calculateSteeringLimit(180)).toBeLessThan(calculateSteeringLimit(20))
  })
  it('chooses a sensible automatic gear', () => {
    expect(chooseGear(0)).toBe('N')
    expect(chooseGear(125)).toBe('4')
  })
  it('prefers the strongest input source', () => {
    expect(mergeInputs({ throttle: 1, brake: 0, steer: 0.2, handbrake: false }, { throttle: 0.5, brake: 0.8, steer: -0.9, handbrake: true })).toEqual({ throttle: 1, brake: 0.8, steer: -0.9, handbrake: true })
  })
  it('scores only deliberate moving drifts', () => {
    expect(driftScore(70, 24, 2)).toBeGreaterThan(0)
    expect(driftScore(10, 24, 2)).toBe(0)
  })
})
