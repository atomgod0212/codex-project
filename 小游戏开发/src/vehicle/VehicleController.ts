import * as THREE from 'three'
import type RAPIER from '@dimforge/rapier3d-compat'
import type { SafePoint, VehicleInput, VehicleTelemetry } from '../types'
import { calculateSteeringLimit, chooseGear } from './assists'

export class VehicleController {
  readonly mesh = createCar()
  readonly body: RAPIER.RigidBody
  private yaw = Math.PI
  private grounded = true
  constructor(world: RAPIER.World, R: typeof RAPIER) {
    this.body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(220, 1.2, 0).setRotation({ x: 0, y: 1, z: 0, w: 0 }).setLinearDamping(0.2).setAngularDamping(4).setCanSleep(false))
    world.createCollider(R.ColliderDesc.cuboid(1.05, 0.42, 2.2).setDensity(1.2).setFriction(1.2).setRestitution(0.05), this.body)
  }
  update(input: VehicleInput): VehicleTelemetry {
    const vel = this.body.linvel(); const speed = Math.hypot(vel.x, vel.z); const speedKph = speed * 3.6
    const rotation = this.body.rotation(); const q = new THREE.Quaternion(rotation.x, rotation.y, rotation.z, rotation.w)
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(q).setY(0).normalize()
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q).setY(0).normalize()
    const forwardSpeed = vel.x * forward.x + vel.z * forward.z
    const lateralSpeed = vel.x * right.x + vel.z * right.z
    const engine = input.throttle * Math.max(18, 55 - speed * 0.7)
    const brake = input.brake * Math.min(35, Math.abs(forwardSpeed) * 3 + 8)
    this.body.addForce({ x: forward.x * (engine - Math.sign(forwardSpeed || 1) * brake), y: 0, z: forward.z * (engine - Math.sign(forwardSpeed || 1) * brake) }, true)
    const grip = input.handbrake ? 0.8 : 5.8
    this.body.addForce({ x: -right.x * lateralSpeed * grip, y: 0, z: -right.z * lateralSpeed * grip }, true)
    const steer = input.steer * calculateSteeringLimit(speedKph) * Math.min(1, speed / 4)
    this.body.addTorque({ x: 0, y: steer * Math.max(3, Math.min(18, speed * 0.8)) * Math.sign(forwardSpeed || 1), z: 0 }, true)
    if (speed > 2) this.body.addForce({ x: 0, y: -speed * 0.8, z: 0 }, true)
    const pos = this.body.translation(); this.mesh.position.set(pos.x, pos.y, pos.z); this.mesh.quaternion.copy(q); this.yaw = new THREE.Euler().setFromQuaternion(q, 'YXZ').y
    const slipAngle = Math.abs(forwardSpeed) > 1 ? Math.atan2(lateralSpeed, Math.abs(forwardSpeed)) * 180 / Math.PI : 0
    return { speedKph, rpm: 900 + speedKph * 36, gear: chooseGear(speedKph), slipAngle, grounded: this.grounded, position: { x: pos.x, y: pos.y, z: pos.z } }
  }
  reset(point: SafePoint): void {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), point.heading)
    this.body.setTranslation({ x: point.x, y: point.y, z: point.z }, true); this.body.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }, true); this.body.setLinvel({ x: 0, y: 0, z: 0 }, true); this.body.setAngvel({ x: 0, y: 0, z: 0 }, true)
  }
  get heading(): number { return this.yaw }
}

function createCar(): THREE.Group {
  const car = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: 0xa91f24, metalness: 0.65, roughness: 0.22, clearcoat: 1 }); const dark = new THREE.MeshStandardMaterial({ color: 0x080b0d, roughness: 0.3 })
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.55, 4.25), red); body.position.y = 0.15; body.castShadow = true
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.55, 1.9), dark); cabin.position.set(0, 0.65, -0.25); cabin.scale.set(0.9, 1, 0.85); cabin.castShadow = true
  car.add(body, cabin)
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18); wheelGeo.rotateZ(Math.PI / 2)
  for (const x of [-1.05, 1.05]) for (const z of [-1.35, 1.35]) { const wheel = new THREE.Mesh(wheelGeo, dark); wheel.position.set(x, -0.12, z); wheel.castShadow = true; car.add(wheel) }
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffd8ac }); for (const x of [-0.68, 0.68]) { const light = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.06), lightMat); light.position.set(x, 0.18, -2.15); car.add(light) }
  return car
}
