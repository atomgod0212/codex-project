import type { VehicleInput } from '../types'
import { mergeInputs } from './assists'

export class InputManager {
  private keys = new Set<string>()
  resetRequested = false
  cameraRequested = false
  pauseRequested = false
  constructor() {
    addEventListener('keydown', (e) => {
      this.keys.add(e.code)
      if (e.code === 'KeyR') this.resetRequested = true
      if (e.code === 'KeyC') this.cameraRequested = true
      if (e.code === 'Escape') this.pauseRequested = true
    })
    addEventListener('keyup', (e) => this.keys.delete(e.code))
  }
  read(): VehicleInput {
    const keyboard: VehicleInput = {
      throttle: this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0,
      brake: this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0,
      steer: (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) - (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0),
      handbrake: this.keys.has('Space'),
    }
    const pad = navigator.getGamepads?.()[0]
    const gamepad: VehicleInput = pad ? { throttle: pad.buttons[7]?.value ?? 0, brake: pad.buttons[6]?.value ?? 0, steer: -(pad.axes[0] ?? 0), handbrake: pad.buttons[0]?.pressed ?? false } : { throttle: 0, brake: 0, steer: 0, handbrake: false }
    return mergeInputs(keyboard, gamepad)
  }
  consumeFlags(): { reset: boolean; camera: boolean; pause: boolean } {
    const flags = { reset: this.resetRequested, camera: this.cameraRequested, pause: this.pauseRequested }
    this.resetRequested = this.cameraRequested = this.pauseRequested = false
    return flags
  }
}
