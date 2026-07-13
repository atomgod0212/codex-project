export type CameraMode = 'chase' | 'hood' | 'cockpit'
export type Quality = 'low' | 'high'

export interface VehicleInput { throttle: number; brake: number; steer: number; handbrake: boolean; reset?: boolean }
export interface VehicleTelemetry { speedKph: number; rpm: number; gear: string; slipAngle: number; grounded: boolean; position: { x: number; y: number; z: number } }
export interface SafePoint { x: number; y: number; z: number; heading: number }
export interface Settings { quality: Quality; masterVolume: number; camera: CameraMode }
export type ChallengeType = 'lap' | 'speed' | 'drift'
export interface ChallengeResult { value: number; valid: boolean; personalBest: boolean }
