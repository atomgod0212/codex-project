import type { ChallengeResult, ChallengeType } from '../types'
import { driftScore } from '../vehicle/assists'

export class ChallengeManager {
  type: ChallengeType | null = null
  private startedAt = 0
  private nextCheckpoint = 0
  private peakSpeed = 0
  private driftPoints = 0

  start(type: ChallengeType, now: number): void {
    this.type = type; this.startedAt = now; this.nextCheckpoint = 0; this.peakSpeed = 0; this.driftPoints = 0
  }
  hitCheckpoint(index: number): boolean {
    if (this.type !== 'lap' || index !== this.nextCheckpoint) return false
    this.nextCheckpoint += 1; return true
  }
  update(dt: number, data: { speedKph: number; slipAngle: number }): void {
    if (this.type === 'speed') this.peakSpeed = Math.max(this.peakSpeed, data.speedKph)
    if (this.type === 'drift') this.driftPoints += driftScore(data.speedKph, data.slipAngle, dt)
  }
  finish(now: number): ChallengeResult {
    const value = this.type === 'lap' ? now - this.startedAt : this.type === 'speed' ? this.peakSpeed : this.driftPoints
    const result = { value, valid: this.type !== null, personalBest: false }
    this.type = null
    return result
  }
}
