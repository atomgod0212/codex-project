export class EngineAudio {
  private context?: AudioContext
  private gain?: GainNode
  private engine?: OscillatorNode
  private wind?: BiquadFilterNode
  start(volume: number): void {
    if (this.context) { void this.context.resume(); return }
    this.context = new AudioContext()
    this.gain = this.context.createGain(); this.gain.gain.value = volume * 0.12; this.gain.connect(this.context.destination)
    this.engine = this.context.createOscillator(); this.engine.type = 'sawtooth'; this.engine.frequency.value = 48
    this.wind = this.context.createBiquadFilter(); this.wind.type = 'lowpass'; this.wind.frequency.value = 260
    this.engine.connect(this.wind); this.wind.connect(this.gain); this.engine.start()
  }
  update(speedKph: number, rpm: number): void {
    if (!this.context || !this.engine || !this.gain || !this.wind) return
    const t = this.context.currentTime
    this.engine.frequency.setTargetAtTime(38 + rpm / 65, t, 0.06)
    this.wind.frequency.setTargetAtTime(220 + speedKph * 8, t, 0.12)
    this.gain.gain.setTargetAtTime(0.035 + speedKph / 3500, t, 0.1)
  }
  setVolume(value: number): void { if (this.gain && this.context) this.gain.gain.setTargetAtTime(value * 0.12, this.context.currentTime, 0.1) }
}
