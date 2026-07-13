import type { CameraMode, ChallengeType, Settings, VehicleTelemetry } from '../types'

export class UI {
  private speed = document.querySelector<HTMLElement>('[data-speed]')!
  private gear = document.querySelector<HTMLElement>('[data-gear]')!
  private camera = document.querySelector<HTMLElement>('[data-camera]')!
  private challenge = document.querySelector<HTMLElement>('[data-challenge]')!
  private challengeValue = document.querySelector<HTMLElement>('[data-challenge-value]')!
  private toast = document.querySelector<HTMLElement>('[data-toast]')!
  private pause = document.querySelector<HTMLElement>('[data-pause]')!
  update(data: VehicleTelemetry, mode: CameraMode): void {
    this.speed.textContent = String(Math.round(data.speedKph)).padStart(3, '0'); this.gear.textContent = data.gear; this.camera.textContent = mode === 'chase' ? '追尾' : mode === 'hood' ? '车头' : '座舱'
    const dot = document.querySelector<HTMLElement>('[data-map-dot]')!; const scale = 0.075; dot.style.transform = `translate(${data.position.x * scale}px, ${data.position.z * scale}px)`
  }
  setChallenge(type: ChallengeType | null, value = ''): void {
    this.challenge.classList.toggle('visible', Boolean(type)); this.challenge.dataset.type = type ?? ''; this.challenge.querySelector('span')!.textContent = type === 'lap' ? '环线计时' : type === 'speed' ? '极速区间' : '漂移区域'; this.challengeValue.textContent = value
  }
  showToast(text: string): void { this.toast.textContent = text; this.toast.classList.add('visible'); setTimeout(() => this.toast.classList.remove('visible'), 2300) }
  setPaused(value: boolean): void { this.pause.classList.toggle('visible', value) }
  bind(settings: Settings, onStart: () => void, onSettings: (value: Settings) => void): void {
    const intro = document.querySelector<HTMLElement>('[data-intro]')!; document.querySelector('[data-start]')!.addEventListener('click', () => { intro.classList.add('hidden'); onStart() })
    document.querySelector('[data-resume]')!.addEventListener('click', () => this.setPaused(false))
    const volume = document.querySelector<HTMLInputElement>('[data-volume]')!; volume.value = String(settings.masterVolume); volume.addEventListener('input', () => { settings.masterVolume = Number(volume.value); onSettings(settings) })
    const quality = document.querySelector<HTMLSelectElement>('[data-quality]')!; quality.value = settings.quality; quality.addEventListener('change', () => { settings.quality = quality.value === 'low' ? 'low' : 'high'; onSettings(settings) })
  }
}
