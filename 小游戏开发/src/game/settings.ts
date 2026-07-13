import type { Settings } from '../types'

const KEY = 'open-road-settings'
export const defaults: Settings = { quality: 'high', masterVolume: 0.65, camera: 'chase' }

export function loadSettings(): Settings {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '') as Partial<Settings>
    return {
      quality: value.quality === 'low' ? 'low' : 'high',
      masterVolume: typeof value.masterVolume === 'number' ? Math.min(1, Math.max(0, value.masterVolume)) : defaults.masterVolume,
      camera: value.camera === 'hood' || value.camera === 'cockpit' ? value.camera : 'chase',
    }
  } catch { return { ...defaults } }
}

export function saveSettings(settings: Settings): void { localStorage.setItem(KEY, JSON.stringify(settings)) }
