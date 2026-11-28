/**
 * DeckAudio — one analyser shared by the CRT scene, the VU meters and the
 * signal LED bar. Created lazily on the first user gesture so browsers allow
 * the AudioContext to resume.
 */

export interface Levels {
  bass: number
  mid: number
  treble: number
  level: number
  peak: number
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

class DeckAudio {
  private ctx: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private attached = new WeakSet<HTMLAudioElement>()
  private freq = new Uint8Array(1024)
  private wave = new Uint8Array(2048)
  private levels: Levels = { bass: 0, mid: 0, treble: 0, level: 0, peak: 0 }
  private lastRead = 0
  private hasData = false

  get ready() {
    return this.ctx !== null
  }

  attach(el: HTMLAudioElement) {
    if (this.attached.has(el)) return
    if (!this.ctx) this.createContext()
    const ctx = this.ctx
    const analyser = this.analyser
    if (!ctx || !analyser) return
    const source = ctx.createMediaElementSource(el)
    source.connect(analyser)
    this.attached.add(el)
  }

  private createContext() {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    const ctx = new Ctor()
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 2048
    analyser.smoothingTimeConstant = 0.76
    analyser.minDecibels = -92
    analyser.maxDecibels = -12
    analyser.connect(ctx.destination)
    this.ctx = ctx
    this.analyser = analyser
    this.freq = new Uint8Array(analyser.frequencyBinCount)
    this.wave = new Uint8Array(analyser.fftSize)
  }

  async resume() {
    if (!this.ctx) return
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume()
      } catch {
        /* the browser will retry on the next gesture */
      }
    }
  }

  /** Levels, throttled to roughly one audio frame. Safe to call from many rAF loops. */
  read(): Levels {
    const now = performance.now()
    if (this.hasData && now - this.lastRead < 8) return this.levels
    this.lastRead = now
    this.hasData = true

    const analyser = this.analyser
    if (!analyser) {
      this.levels = { bass: 0, mid: 0, treble: 0, level: 0, peak: 0 }
      return this.levels
    }

    analyser.getByteFrequencyData(this.freq)
    analyser.getByteTimeDomainData(this.wave)

    let sum = 0
    const step = 4
    let count = 0
    for (let i = 0; i < this.wave.length; i += step) {
      const v = (this.wave[i] - 128) / 128
      sum += v * v
      count++
    }
    const rms = Math.sqrt(sum / Math.max(1, count))

    const avg = (from: number, to: number) => {
      let s = 0
      const end = Math.min(to, this.freq.length)
      for (let i = from; i < end; i++) s += this.freq[i]
      return s / Math.max(1, end - from) / 255
    }

    const bass = clamp01(Math.pow(avg(1, 9) * 1.85, 0.88))
    const mid = clamp01(Math.pow(avg(12, 90) * 2.5, 0.9))
    const treble = clamp01(Math.pow(avg(105, 380) * 3.4, 0.95))
    const level = clamp01(rms * 2.7)
    const peak = Math.max(level, this.levels.peak * 0.94)

    this.levels = { bass, mid, treble, level, peak }
    return this.levels
  }

  /** Fills `out` with log-spaced, normalised spectrum bars. */
  spectrum(out: Float32Array) {
    const analyser = this.analyser
    if (!analyser) {
      out.fill(0)
      return out
    }
    this.read()
    const n = out.length
    const bins = this.freq.length
    const maxBin = Math.floor(bins * 0.72)
    for (let i = 0; i < n; i++) {
      const t0 = Math.pow(i / n, 1.75)
      const t1 = Math.pow((i + 1) / n, 1.75)
      const a = 1 + Math.floor(t0 * (maxBin - 1))
      const b = Math.max(a + 1, 1 + Math.floor(t1 * (maxBin - 1)))
      let s = 0
      for (let j = a; j < b; j++) s += this.freq[j]
      const v = s / Math.max(1, b - a) / 255
      const tilt = 1 + (i / n) * 2.2
      out[i] = clamp01(Math.pow(v * tilt, 0.84) * 1.12 - 0.025)
    }
    return out
  }

  /** Tiny mechanical click, synthesised so it never touches the analyser. */
  click(kind: 'tick' | 'clunk' = 'tick') {
    const ctx = this.ctx
    if (!ctx) return
    if (ctx.state === 'suspended') void ctx.resume()

    const seconds = kind === 'clunk' ? 0.085 : 0.03
    const frames = Math.floor(ctx.sampleRate * seconds)
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    const falloff = kind === 'clunk' ? 5 : 10
    for (let i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frames, falloff)
    }

    const src = ctx.createBufferSource()
    src.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = kind === 'clunk' ? 210 : 1450
    filter.Q.value = kind === 'clunk' ? 0.9 : 1.5

    const gain = ctx.createGain()
    gain.gain.value = kind === 'clunk' ? 0.1 : 0.045

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start()
  }
}

export const deckAudio = new DeckAudio()
