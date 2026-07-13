import type { SafePoint } from '../types'

export const ROAD_RADIUS = 220
export const ROAD_WIDTH = 20

export const safePoints: SafePoint[] = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2
  return { x: Math.cos(a) * ROAD_RADIUS, y: 1.4, z: Math.sin(a) * ROAD_RADIUS, heading: -a + Math.PI }
})

export function nearestSafePoint(position: { x: number; y: number; z: number }, points: SafePoint[]): SafePoint {
  if (!points.length) throw new Error('At least one safe point is required')
  return points.reduce((best, point) => {
    const d = (point.x - position.x) ** 2 + (point.y - position.y) ** 2 + (point.z - position.z) ** 2
    const bd = (best.x - position.x) ** 2 + (best.y - position.y) ** 2 + (best.z - position.z) ** 2
    return d < bd ? point : best
  })
}
