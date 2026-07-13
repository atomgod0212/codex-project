import * as THREE from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { EngineAudio } from '../audio/EngineAudio'
import { ChallengeManager } from '../challenges/ChallengeManager'
import type { ChallengeType, Settings } from '../types'
import { UI } from '../ui/UI'
import { InputManager } from '../vehicle/InputManager'
import { VehicleController } from '../vehicle/VehicleController'
import { buildWorld } from '../world/WorldBuilder'
import { nearestSafePoint, ROAD_RADIUS, safePoints } from '../world/road'
import { CameraRig } from './CameraRig'
import { loadSettings, saveSettings } from './settings'

export class Game {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 1200)
  private world!: RAPIER.World
  private vehicle!: VehicleController
  private input = new InputManager()
  private cameraRig = new CameraRig(this.camera)
  private audio = new EngineAudio()
  private challenges = new ChallengeManager()
  private ui = new UI()
  private settings: Settings = loadSettings()
  private clock = new THREE.Clock()
  private running = false
  private paused = false
  private elapsed = 0
  private activeZone: ChallengeType | null = null
  private zoneStartedAt = 0
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.12; this.configureQuality()
    this.scene.background = new THREE.Color(0xe49a69); this.scene.fog = new THREE.FogExp2(0xd49b79, 0.00135)
    this.camera.position.set(0, 78, 40); this.camera.lookAt(220, 2, 0)
    this.scene.add(new THREE.HemisphereLight(0xffd3a2, 0x334753, 1.9)); const key = new THREE.DirectionalLight(0xffb06a, 4.2); key.position.set(-220, 280, -180); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = key.shadow.camera.bottom = -300; key.shadow.camera.right = key.shadow.camera.top = 300; this.scene.add(key)
    this.ui.bind(this.settings, () => { this.running = true; this.audio.start(this.settings.masterVolume); this.clock.start() }, (settings) => { saveSettings(settings); this.audio.setVolume(settings.masterVolume); this.configureQuality() })
    addEventListener('resize', () => this.resize()); addEventListener('visibilitychange', () => { if (document.hidden) this.setPaused(true) })
  }
  async init(): Promise<void> {
    await RAPIER.init(); this.world = new RAPIER.World({ x: 0, y: -18, z: 0 }); buildWorld(this.scene, this.world, RAPIER); this.vehicle = new VehicleController(this.world, RAPIER); this.scene.add(this.vehicle.mesh); this.cameraRig.mode = this.settings.camera; this.resize(); this.renderer.setAnimationLoop(() => this.frame()); document.querySelector('[data-loading]')?.classList.add('done')
  }
  private frame(): void {
    const dt = Math.min(this.clock.getDelta(), 1 / 30)
    const flags = this.input.consumeFlags(); if (flags.pause) this.setPaused(!this.paused)
    if (!this.running || this.paused || !this.vehicle) { this.renderer.render(this.scene, this.camera); return }
    this.elapsed += dt; if (flags.camera) { this.cameraRig.cycle(); this.settings.camera = this.cameraRig.mode; saveSettings(this.settings) } if (flags.reset) this.reset()
    this.world.timestep = dt; const telemetry = this.vehicle.update(this.input.read()); this.world.step(); this.cameraRig.update(this.vehicle.mesh, telemetry.speedKph, dt); this.audio.update(telemetry.speedKph, telemetry.rpm); this.ui.update(telemetry, this.cameraRig.mode)
    const radial = Math.hypot(telemetry.position.x, telemetry.position.z); if (Math.abs(radial - ROAD_RADIUS) > 55 || telemetry.position.y < -3) this.reset()
    this.updateChallenge(telemetry.position.x, telemetry.position.z, telemetry.speedKph, telemetry.slipAngle, dt)
    this.renderer.render(this.scene, this.camera)
  }
  private updateChallenge(x: number, z: number, speed: number, slip: number, dt: number): void {
    const angle = (Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2); const zones: [ChallengeType, number][] = [['lap', 0], ['speed', Math.PI * 0.67], ['drift', Math.PI * 1.33]]
    if (!this.activeZone) {
      const hit = zones.find(([, a]) => Math.abs(Math.atan2(Math.sin(angle - a), Math.cos(angle - a))) < 0.035)
      if (hit && Math.hypot(x, z) > ROAD_RADIUS - 15 && Math.hypot(x, z) < ROAD_RADIUS + 15) { this.activeZone = hit[0]; this.zoneStartedAt = this.elapsed; this.challenges.start(hit[0], this.elapsed); this.ui.setChallenge(hit[0]); this.ui.showToast(`${hit[0] === 'lap' ? '环线计时' : hit[0] === 'speed' ? '极速区间' : '漂移区域'}开始`) }
    } else {
      this.challenges.update(dt, { speedKph: speed, slipAngle: slip }); const duration = this.elapsed - this.zoneStartedAt
      this.ui.setChallenge(this.activeZone, this.activeZone === 'lap' ? formatTime(duration) : this.activeZone === 'speed' ? `${Math.round(speed)} KM/H` : `${Math.round(duration * Math.max(0, Math.abs(slip) - 8) * speed * 0.04)} PTS`)
      const limit = this.activeZone === 'lap' ? 42 : 12
      if (duration > limit) { const type = this.activeZone; const result = this.challenges.finish(this.elapsed); this.saveBest(type, result.value); this.ui.showToast(`${type === 'lap' ? '用时' : type === 'speed' ? '最高速度' : '漂移得分'} ${type === 'lap' ? formatTime(result.value) : Math.round(result.value)}`); this.activeZone = null; this.ui.setChallenge(null) }
    }
  }
  private saveBest(type: ChallengeType, value: number): void { const key = `open-road-best-${type}`; const old = Number(localStorage.getItem(key)); const better = !old || (type === 'lap' ? value < old : value > old); if (better) localStorage.setItem(key, String(value)) }
  private reset(): void { const pos = this.vehicle.body.translation(); this.vehicle.reset(nearestSafePoint(pos, safePoints)); this.ui.showToast('已回到最近的安全路段') }
  private setPaused(value: boolean): void { this.paused = value; this.ui.setPaused(value) }
  private configureQuality(): void { const high = this.settings.quality === 'high'; this.renderer.setPixelRatio(Math.min(devicePixelRatio, high ? 1.65 : 1)); this.renderer.shadowMap.enabled = high; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.resize() }
  private resize(): void { this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); this.renderer.setSize(innerWidth, innerHeight, false) }
}

function formatTime(value: number): string { const minutes = Math.floor(value / 60); return `${minutes}:${(value % 60).toFixed(2).padStart(5, '0')}` }
