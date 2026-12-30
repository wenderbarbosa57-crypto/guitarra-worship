// src/components/WorshipTrackTab.tsx
import { useRef, useState } from 'react'
import { Fretboard } from './Fretboard'
import { OPEN_NOTES, midiToName } from '../audio'

interface Acorde {
  nome: string
  notas: string[]
  rootMidi: number
}

const PROGRESSOES: { nome: string; acordes: Acorde[] }[] = [
  {
    nome: 'Am – F – C – G (vi–IV–I–V)',
    acordes: [
      { nome: 'Am', notas: ['A', 'C', 'E'], rootMidi: 45 },
      { nome: 'F', notas: ['F', 'A', 'C'], rootMidi: 41 },
      { nome: 'C', notas: ['C', 'E', 'G'], rootMidi: 48 },
      { nome: 'G', notas: ['G', 'B', 'D'], rootMidi: 43 },
    ],
  },
  {
    nome: 'C – G – Am – F (I–V–vi–IV)',
    acordes: [
      { nome: 'C', notas: ['C', 'E', 'G'], rootMidi: 48 },
      { nome: 'G', notas: ['G', 'B', 'D'], rootMidi: 43 },
      { nome: 'Am', notas: ['A', 'C', 'E'], rootMidi: 45 },
      { nome: 'F', notas: ['F', 'A', 'C'], rootMidi: 41 },
    ],
  },
  {
    nome: 'Am – G – F – E (worship menor)',
    acordes: [
      { nome: 'Am', notas: ['A', 'C', 'E'], rootMidi: 45 },
      { nome: 'G', notas: ['G', 'B', 'D'], rootMidi: 43 },
      { nome: 'F', notas: ['F', 'A', 'C'], rootMidi: 41 },
      { nome: 'E', notas: ['E', 'G#', 'B'], rootMidi: 40 },
    ],
  },
]

const KICK = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]
const SNARE = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
const HIHAT = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]

export function WorshipTrackTab() {
  const [progIdx, setProgIdx] = useState(0)
  const [bpm, setBpm] = useState(76)
  const [rodando, setRodando] = useState(false)
  const [idxAcorde, setIdxAcorde] = useState(0)

  const ctxRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<number | null>(null)

  const prog = PROGRESSOES[progIdx]
  const acordeAtual = prog.acordes[idxAcorde]

  function playKick(ctx: AudioContext, t: number) {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.frequency.setValueAtTime(150, t)
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.15)
    g.gain.setValueAtTime(1, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
    osc.connect(g)
    g.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.2)
  }

  function playSnare(ctx: AudioContext, t: number) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buf
    const f = ctx.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 1000
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.5, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
    src.connect(f)
    f.connect(g)
    g.connect(ctx.destination)
    src.start(t)
  }

  function playHiHat(ctx: AudioContext, t: number) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buf
    const f = ctx.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 7000
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.3, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
    src.connect(f)
    f.connect(g)
    g.connect(ctx.destination)
    src.start(t)
  }

  function playChord(ctx: AudioContext, midiRoot: number, t: number) {
    const intervals = [0, 4, 7]
    intervals.forEach(i => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = 440 * Math.pow(2, (midiRoot + 12 + i - 69) / 12)
      g.gain.setValueAtTime(0.08, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.9)
    })
  }

  function playBass(ctx: AudioContext, midiRoot: number, t: number) {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.value = 440 * Math.pow(2, (midiRoot - 69) / 12)
    g.gain.setValueAtTime(0.2, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 500
    osc.connect(f)
    f.connect(g)
    g.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.6)
  }

  function start() {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    ctxRef.current = ctx
    setRodando(true)

    const stepDur = 60 / bpm / 4
    let step = 0
    const startTime = ctx.currentTime + 0.1

    const schedule = () => {
      if (!ctxRef.current) return
      const idx = Math.floor(step / 16) % prog.acordes.length
      const ac = prog.acordes[idx]

      if (KICK[step % 16]) playKick(ctx, startTime + step * stepDur)
      if (SNARE[step % 16]) playSnare(ctx, startTime + step * stepDur)
      if (HIHAT[step % 16]) playHiHat(ctx, startTime + step * stepDur)

      if (step % 16 === 0) {
        setIdxAcorde(idx)
        playChord(ctx, ac.rootMidi, startTime + step * stepDur)
      }
      if (step % 8 === 0) {
        playBass(ctx, ac.rootMidi, startTime + step * stepDur)
      }

      step++
      timerRef.current = window.setTimeout(schedule, stepDur * 1000)
    }

    schedule()
  }

  function stop() {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (ctxRef.current) ctxRef.current.close()
    ctxRef.current = null
    setRodando(false)
  }

  const highlights: { stringIndex: number; fret: number; color: string; label: string }[] = []
  for (let s = 0; s < 6; s++) {
    for (let f = 1; f <= 12; f++) {
      const name = midiToName(OPEN_NOTES[s] + f)
      if (acordeAtual.notas.includes(name)) {
        const isRoot = name === acordeAtual.notas[0]
        highlights.push({
          stringIndex: s,
          fret: f,
          color: isRoot ? '#e94560' : '#22c55e',
          label: name,
        })
      }
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Worship Track</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Escolha uma progressão. O acorde atual aparece em destaque no braço.
      </p>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {PROGRESSOES.map((p, i) => (
          <button
            key={p.nome}
            className={progIdx === i ? '' : 'secondary'}
            style={{ padding: '8px 12px', fontSize: 12 }}
            onClick={() => { stop(); setProgIdx(i); setIdxAcorde(0) }}
          >
            {p.nome}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <button onClick={rodando ? stop : start}>{rodando ? 'Parar' : 'Tocar'}</button>
        <label style={{ fontSize: 13 }}>
          BPM: {bpm}
          <input
            type="range"
            min={60}
            max={110}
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
        Acorde: <span style={{ color: '#e94560' }}>{acordeAtual.nome}</span>
      </div>

      <Fretboard highlights={highlights} />
    </div>
  )
}
