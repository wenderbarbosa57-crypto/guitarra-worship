// src/components/BackingTrackTab.tsx
import { useRef, useState } from 'react'
import { Fretboard } from './Fretboard'

const BPM_DEFAULT = 80

// Padrão de bateria em 4/4 (16 semicolcheias por compasso)
const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]
const SNARE = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
const HIHAT = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]

// Raízes do baixo (A - D - G - C) em MIDI
const ROOTS = [45, 50, 55, 48] // A2, D3, G3, C3

export function BackingTrackTab() {
  const [bpm, setBpm] = useState(BPM_DEFAULT)
  const [rodando, setRodando] = useState(false)
  const [compassoAtual, setCompassoAtual] = useState(0)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<number | null>(null)

  function playKick(ctx: AudioContext, time: number) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.setValueAtTime(150, time)
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.15)
    gain.gain.setValueAtTime(1, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(time)
    osc.stop(time + 0.2)
  }

  function playSnare(ctx: AudioContext, time: number) {
    const bufferSize = ctx.sampleRate * 0.1
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = 1000
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.5, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start(time)
  }

  function playHiHat(ctx: AudioContext, time: number) {
    const bufferSize = ctx.sampleRate * 0.05
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = 7000
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.3, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start(time)
  }

  function playBass(ctx: AudioContext, midi: number, time: number) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12)
    gain.gain.setValueAtTime(0.15, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 500
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    osc.start(time)
    osc.stop(time + 0.5)
  }

  function start() {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    audioCtxRef.current = ctx
    setRodando(true)

    const stepDuration = 60 / bpm / 4 // semicolcheia
    let step = 0
    let bar = 0
    const startTime = ctx.currentTime + 0.1

    const scheduleNext = () => {
      if (!audioCtxRef.current) return
      const currentBar = Math.floor(step / 16) % 4
      const root = ROOTS[currentBar]

      if (KICK[step % 16]) playKick(ctx, startTime + step * stepDuration)
      if (SNARE[step % 16]) playSnare(ctx, startTime + step * stepDuration)
      if (HIHAT[step % 16]) playHiHat(ctx, startTime + step * stepDuration)
      if (step % 8 === 0) playBass(ctx, root, startTime + step * stepDuration)

      if (step % 16 === 0) {
        setCompassoAtual(currentBar)
        bar++
      }

      step++
      timerRef.current = window.setTimeout(scheduleNext, stepDuration * 1000)
    }

    scheduleNext()
  }

  function stop() {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (audioCtxRef.current) audioCtxRef.current.close()
    audioCtxRef.current = null
    setRodando(false)
  }

  const acordes = ['Am', 'Dm', 'G', 'C']
  const notaAtual = acordes[compassoAtual]

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Backing Track — Lá menor</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Loop de bateria + baixo (Am → Dm → G → C). Use a Caixa 1 e 2 da pentatônica para improvisar.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button onClick={rodando ? stop : start}>
          {rodando ? 'Parar' : 'Tocar'}
        </button>
        <label style={{ fontSize: 13 }}>
          BPM: {bpm}
          <input
            type="range"
            min={60}
            max={120}
            value={bpm}
            onChange={e => setBpm(Number(e.target.value))}
            style={{ marginLeft: 8 }}
          />
        </label>
      </div>

      <div
        style={{
          background: '#16213e',
          padding: 12,
          borderRadius: 8,
          marginBottom: 12,
          textAlign: 'center',
          fontSize: 18,
          fontWeight: 600,
        }}
      >
        Acorde: <span style={{ color: '#e94560' }}>{notaAtual}</span>
      </div>

      <Fretboard
        highlights={[
          { stringIndex: 0, fret: 5, color: '#e94560', label: 'A' },
          { stringIndex: 1, fret: 5, color: '#e94560', label: 'D' },
          { stringIndex: 2, fret: 5, color: '#e94560', label: 'G' },
          { stringIndex: 3, fret: 5, color: '#e94560', label: 'C' },
        ]}
      />
    </div>
  )
}
