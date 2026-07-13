import type { VehicleInput } from '../types'

export function calculateSteeringLimit(speedKph: number): number {
  return Math.max(0.28, 1 - Math.max(0, speedKph) / 260)
}

export function chooseGear(speedKph: number): string {
  if (speedKph < 2) return 'N'
  return String(Math.min(7, Math.max(1, Math.floor(speedKph / 35) + 1)))
}

export function mergeInputs(a: VehicleInput, b: VehicleInput): VehicleInput {
  return {
    throttle: Math.max(a.throttle, b.throttle),
    brake: Math.max(a.brake, b.brake),
    steer: Math.abs(a.steer) >= Math.abs(b.steer) ? a.steer : b.steer,
    handbrake: a.handbrake || b.handbrake,
  }
}

export function driftScore(speedKph: number, slipAngle: number, seconds: number): number {
  if (speedKph < 30 || Math.abs(slipAngle) < 12) return 0
  return Math.round(speedKph * Math.min(45, Math.abs(slipAngle)) * seconds * 0.12)
}
