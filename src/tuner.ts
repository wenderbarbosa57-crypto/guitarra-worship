// src/tuner.ts
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export interface PitchResult {
  freq: number
  nota: string
  oitava: number
  cents: number // -50 a +50
  afinado: boolean
}

export function freqToPitch(freq: number): PitchResult | null {
  if (freq < 60 || freq > 1200) return null
  const midi = 69 + 12 * Math.log2(freq / 440)
  const arredondado = Math.round(midi)
  const cents = Math.round((midi - arredondado) * 100)
  const nota = NOTE_NAMES[((arredondado % 12) + 12) % 12]
  const oitava = Math.floor(arredondado / 12) - 1
  return {
    freq,
    nota,
    oitava,
    cents,
    afinado: Math.abs(cents) <= 5,
  }
}

/** Autocorrelação simples para detectar pitch de um buffer de áudio. */
export function detectPitch(buffer: Float32Array, sampleRate: number): number | null {
  const SIZE = buffer.length
  let rms = 0
  for (let i = 0; i < SIZE; i++) rms += buffer[i] * buffer[i]
  rms = Math.sqrt(rms / SIZE)
  if (rms < 0.01) return null // silêncio

  let r1 = 0
  let r2 = SIZE - 1
  const thres = 0.2
  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buffer[i]) < thres) {
      r1 = i
      break
    }
  }
  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buffer[SIZE - i]) < thres) {
      r2 = SIZE - i
      break
    }
  }

  const buf = buffer.slice(r1, r2)
  const c = new Array(buf.length).fill(0)
  for (let i = 0; i < buf.length; i++) {
    for (let j = 0; j < buf.length - i; j++) {
      c[i] += buf[j] * buf[j + i]
    }
  }

  let d = 0
  while (c[d] > c[d + 1]) d++
  let maxval = -1
  let maxpos = -1
  for (let i = d; i < buf.length; i++) {
    if (c[i] > maxval) {
      maxval = c[i]
      maxpos = i
    }
  }

  let T0 = maxpos
  const x1 = c[T0 - 1]
  const x2 = c[T0]
  const x3 = c[T0 + 1]
  const a = (x1 + x3 - 2 * x2) / 2
  const b = (x3 - x1) / 2
  if (a) T0 = T0 - b / (2 * a)

  return sampleRate / T0
}
