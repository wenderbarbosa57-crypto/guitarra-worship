// src/audio.ts
export const OPEN_NOTES = [40, 45, 50, 55, 59, 64] // E2 A2 D3 G3 B3 E4

export function noteMidi(stringIndex: number, fret: number): number {
  return OPEN_NOTES[stringIndex] + fret
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export function midiToName(midi: number): string {
  return NOTE_NAMES[((midi % 12) + 12) % 12]
}

let ctx: AudioContext | null = null
let masterGain: GainNode | null = null

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    masterGain = ctx.createGain()
    masterGain.gain.value = 0.8
    masterGain.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function getMaster(): GainNode {
  getCtx()
  return masterGain!
}

function pluckBuffer(c: AudioContext, freq: number, duration = 1.4): AudioBuffer {
  const sr = c.sampleRate
  const len = Math.floor(sr * duration)
  const buf = c.createBuffer(1, len, sr)
  const out = buf.getChannelData(0)

  const period = Math.max(2, Math.round(sr / freq))
  const ring = new Float32Array(period)

  let prev = 0
  for (let i = 0; i < period; i++) {
    const noise = Math.random() * 2 - 1
    prev = 0.5 * noise + 0.5 * prev
    ring[i] = prev
  }

  const decay = 0.996 - Math.min(0.004, freq / 400000)

  let idx = 0
  for (let i = 0; i < len; i++) {
    const a = ring[idx]
    const b = ring[(idx + 1) % period]
    const v = (a + b) * 0.5 * decay
    out[i] = v
    ring[idx] = v
    idx = (idx + 1) % period
  }

  const fade = Math.floor(sr * 0.05)
  for (let i = 0; i < fade; i++) {
    out[len - 1 - i] *= i / fade
  }

  return buf
}

export function playNote(stringIndex: number, fret: number, velocity = 1) {
  const c = getCtx()
  const freq = midiToFreq(noteMidi(stringIndex, fret))

  const src = c.createBufferSource()
  src.buffer = pluckBuffer(c, freq, fret > 8 ? 1.0 : 1.4)

  const body = c.createBiquadFilter()
  body.type = 'peaking'
  body.frequency.value = 220
  body.Q.value = 1.2
  body.gain.value = 4

  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = Math.min(8000, freq * 6 + 1200)

  const hp = c.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 80

  const g = c.createGain()
  g.gain.value = 0.9 * velocity

  src.connect(body)
  body.connect(lp)
  lp.connect(hp)
  hp.connect(g)
  g.connect(getMaster())

  src.start()
}

export function strum(stringIndices: number[], frets: number[], spread = 0.025) {
  stringIndices.forEach((s, i) => {
    const delay = i * spread
    setTimeout(() => playNote(s, frets[i], 0.85), delay * 1000)
  })
}

/** Som curto de feedback (acerto/erro) — não usa Karplus para ser rápido. */
export function playFeedback(tipo: 'ok' | 'erro') {
  const c = getCtx()
  const t = c.currentTime
  const osc = c.createOscillator()
  const g = c.createGain()

  if (tipo === 'ok') {
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, t)
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.08)
  } else {
    osc.type = 'square'
    osc.frequency.setValueAtTime(220, t)
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.12)
  }

  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.2, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)

  osc.connect(g)
  g.connect(getMaster())
  osc.start(t)
  osc.stop(t + 0.16)
}
