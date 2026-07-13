import { beforeEach, describe, expect, it } from 'vitest'
import { loadSettings, saveSettings } from './settings'

describe('settings persistence', () => {
  beforeEach(() => localStorage.clear())
  it('restores defaults from corrupt storage', () => {
    localStorage.setItem('open-road-settings', '{oops')
    expect(loadSettings().quality).toBe('high')
  })
  it('round trips supported preferences', () => {
    saveSettings({ quality: 'low', masterVolume: 0.4, camera: 'hood' })
    expect(loadSettings()).toEqual({ quality: 'low', masterVolume: 0.4, camera: 'hood' })
  })
  it('clamps invalid volume and rejects unknown enum values', () => {
    localStorage.setItem('open-road-settings', JSON.stringify({ quality: 'ultra', masterVolume: 2, camera: 'drone' }))
    expect(loadSettings()).toEqual({ quality: 'high', masterVolume: 1, camera: 'chase' })
  })
})
