import { describe, expect, it } from 'vitest'
import { ChallengeManager } from './ChallengeManager'

describe('challenge manager', () => {
  it('requires lap checkpoints in order', () => {
    const manager = new ChallengeManager()
    manager.start('lap', 0)
    expect(manager.hitCheckpoint(1)).toBe(false)
    expect(manager.hitCheckpoint(0)).toBe(true)
    expect(manager.hitCheckpoint(1)).toBe(true)
  })
  it('tracks peak speed independently', () => {
    const manager = new ChallengeManager()
    manager.start('speed', 0)
    manager.update(1, { speedKph: 110, slipAngle: 0 })
    manager.update(2, { speedKph: 95, slipAngle: 0 })
    expect(manager.finish(3).value).toBe(110)
  })
  it('accumulates drift points and invalidates finish without a challenge', () => {
    const manager = new ChallengeManager()
    expect(manager.finish(0).valid).toBe(false)
    manager.start('drift', 0)
    manager.update(1, { speedKph: 80, slipAngle: 25 })
    expect(manager.finish(2).value).toBeGreaterThan(0)
  })
})
