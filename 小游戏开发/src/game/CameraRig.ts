import * as THREE from 'three'
import type { CameraMode } from '../types'

export class CameraRig {
  mode: CameraMode = 'chase'
  constructor(private camera: THREE.PerspectiveCamera) {}
  cycle(): CameraMode { this.mode = this.mode === 'chase' ? 'hood' : this.mode === 'hood' ? 'cockpit' : 'chase'; return this.mode }
  update(car: THREE.Object3D, speedKph: number, dt: number): void {
    const offsets: Record<CameraMode, THREE.Vector3> = { chase: new THREE.Vector3(0, 3.4, 8.8), hood: new THREE.Vector3(0, 1.05, -1.45), cockpit: new THREE.Vector3(0, 0.72, 0.15) }
    const target = offsets[this.mode].clone().applyQuaternion(car.quaternion).add(car.position)
    const smoothing = 1 - Math.exp(-dt * (this.mode === 'chase' ? 5 : 12)); this.camera.position.lerp(target, smoothing)
    const look = new THREE.Vector3(0, this.mode === 'chase' ? 0.8 : 0.45, -12).applyQuaternion(car.quaternion).add(car.position); this.camera.lookAt(look)
    this.camera.fov += (Math.min(76, 58 + speedKph * 0.07) - this.camera.fov) * smoothing; this.camera.updateProjectionMatrix()
  }
}
