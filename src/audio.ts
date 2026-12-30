// src/audio.ts
let ctx: AudioContext | null = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  return ctx
}

const OPEN_NOTES_MIDI = [40, 45, 50, 55, 59, 64] // E2, A2, D3, G3, B3, E4

export function noteMidi(stringIndex: number, fret: number): number {
  return OPEN_NOTES_MIDI[stringIndex] + fret
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export function midiToName(midi: number): string {
  return NOTE_NAMES[midi % 12]
}

export function playNote(stringIndex: number, fret: number, duration = 0.6) {
  const c = getCtx()
  if (c.state === 'suspended') c.resume()

  const freq = midiToFreq(noteMidi(stringIndex, fret))
  const osc = c.createOscillator()
  const gain = c.createGain()

  // timbre triangular + filtro passa-baixa = som encorpado tipo corda dedilhada
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, c.currentTime)

  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(freq * 4, c.currentTime)
  filter.frequency.exponentialRampToValueAtTime(freq * 1.5, c.currentTime + duration)

  gain.gain.setValueAtTime(0.0001, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.35, c.currentTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration)

  osc.connect(filter)
  filter.connect(gain)
  gain.connect(c.destination)

  osc.start()
  osc.stop(c.currentTime + duration)
}
export const OPEN_NOTES = OPEN_NOTES_MIDI
