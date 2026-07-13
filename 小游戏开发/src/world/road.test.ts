import { describe, expect, it } from 'vitest'
import { nearestSafePoint } from './road'

describe('road recovery', () => {
  it('returns the nearest safe point', () => {
    const points = [{ x: 0, y: 1, z: 0, heading: 0 }, { x: 100, y: 2, z: 0, heading: 1 }]
    expect(nearestSafePoint({ x: 81, y: 0, z: 3 }, points)).toEqual(points[1])
  })
  it('rejects an empty recovery route', () => {
    expect(() => nearestSafePoint({ x: 0, y: 0, z: 0 }, [])).toThrow('At least one safe point')
  })
})
