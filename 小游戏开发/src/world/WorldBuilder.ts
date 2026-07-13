import * as THREE from 'three'
import type RAPIER from '@dimforge/rapier3d-compat'
import { ROAD_RADIUS, ROAD_WIDTH } from './road'

export function buildWorld(scene: THREE.Scene, world: RAPIER.World, R: typeof RAPIER): void {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(650, 96), new THREE.MeshStandardMaterial({ color: 0x735c3d, roughness: 1 }))
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.position.y = -0.12; scene.add(ground)
  world.createCollider(R.ColliderDesc.cuboid(650, 0.1, 650).setTranslation(0, -0.2, 0).setFriction(1.4))

  const positions: number[] = []
  const segments = 192
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    for (const r of [ROAD_RADIUS - ROAD_WIDTH / 2, ROAD_RADIUS + ROAD_WIDTH / 2]) positions.push(Math.cos(a) * r, 0, Math.sin(a) * r)
  }
  const indices: number[] = []
  for (let i = 0; i < segments; i++) { const n = i * 2; indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3) }
  const roadGeometry = new THREE.BufferGeometry(); roadGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); roadGeometry.setIndex(indices); roadGeometry.computeVertexNormals()
  const road = new THREE.Mesh(roadGeometry, new THREE.MeshStandardMaterial({ color: 0x17191a, roughness: 0.84, metalness: 0.04 })); road.receiveShadow = true; scene.add(road)

  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xf5d29a })
  for (let i = 0; i < 64; i += 2) {
    const a = (i / 64) * Math.PI * 2
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 6), lineMaterial)
    dash.position.set(Math.cos(a) * ROAD_RADIUS, 0.03, Math.sin(a) * ROAD_RADIUS); dash.rotation.y = -a; scene.add(dash)
  }

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 520), new THREE.MeshStandardMaterial({ color: 0x456b78, roughness: 0.22, metalness: 0.12 }))
  sea.rotation.x = -Math.PI / 2; sea.position.set(-350, -0.02, 0); scene.add(sea)
  addMountains(scene)
  addScenery(scene)
  addSun(scene)
  addChallengeGates(scene)
}

function addSun(scene: THREE.Scene): void {
  const sun = new THREE.Mesh(new THREE.CircleGeometry(38, 64), new THREE.MeshBasicMaterial({ color: 0xffb45f, fog: false }))
  sun.position.set(-410, 125, -390); sun.lookAt(0, 55, 0); scene.add(sun)
}

function addMountains(scene: THREE.Scene): void {
  const material = new THREE.MeshStandardMaterial({ color: 0x59463e, roughness: 1 })
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2; const radius = 360 + Math.sin(i * 2.3) * 55
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(35 + (i % 4) * 12, 70 + (i % 6) * 15, 5), material)
    mountain.position.set(Math.cos(a) * radius, mountain.geometry.parameters.height / 2 - 3, Math.sin(a) * radius); mountain.rotation.y = a; scene.add(mountain)
  }
}

function addScenery(scene: THREE.Scene): void {
  const trunk = new THREE.MeshStandardMaterial({ color: 0x3b2a1f }); const leaf = new THREE.MeshStandardMaterial({ color: 0x1f4338 })
  for (let i = 0; i < 85; i++) {
    const a = 0.2 + Math.random() * 1.35; const r = 245 + Math.random() * 80
    const tree = new THREE.Group(); const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1, 8, 5), trunk); stem.position.y = 4
    const crown = new THREE.Mesh(new THREE.ConeGeometry(5, 16, 7), leaf); crown.position.y = 14; tree.add(stem, crown); tree.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); tree.scale.setScalar(0.7 + Math.random() * 0.7); scene.add(tree)
  }
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xa77c50, roughness: 1 })
  for (let i = 0; i < 50; i++) {
    const a = Math.PI + Math.random() * 1.4; const r = 250 + Math.random() * 100
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3 + Math.random() * 8, 0), rockMat); rock.scale.y = 1.7; rock.position.set(Math.cos(a) * r, 3, Math.sin(a) * r); rock.rotation.set(Math.random(), Math.random(), Math.random()); scene.add(rock)
  }
}

function addChallengeGates(scene: THREE.Scene): void {
  const colors = [0xffc56a, 0x65d4dc, 0xf18da7]
  ;[0, Math.PI * 0.67, Math.PI * 1.33].forEach((a, i) => {
    const gate = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: colors[i], transparent: true, opacity: 0.72 })
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 0.4), mat); const right = left.clone(); left.position.x = -7; right.position.x = 7
    const top = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.3, 0.4), mat); top.position.y = 7
    gate.add(left, right, top); gate.position.set(Math.cos(a) * ROAD_RADIUS, 0, Math.sin(a) * ROAD_RADIUS); gate.rotation.y = -a; scene.add(gate)
  })
}
