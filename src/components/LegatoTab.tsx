// src/components/LegatoTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'
import { midiToFreq } from '../audio'

const PATTERNS = [
  { id: 'ho', nome: 'Hammer-on (5→7)', notas: [{ s: 0, f: 5 }, { s: 0, f: 7 }] },
  { id: 'po', nome: 'Pull-off (7→5)', notas: [{ s: 0, f: 7 }, { s: 0, f: 5 }] },
  { id: 'sl', nome: 'Slide (5→7)', notas: [{ s: 0, f: 5 }, { s: 0, f: 7 }] },
]

function playSeq(notes: { s: number; f: number }[]) {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const baseDelay = 0.25
  notes.forEach((n, i) => {
    const midi = [40, 45, 50, 55, 59, 64][n.s] + n.f
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = midiToFreq(midi)
    gain.gain.setValueAtTime(0.3, ctx.currentTime + i * baseDelay)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * baseDelay + 0.3)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime + i * baseDelay)
    osc.stop(ctx.currentTime + i * baseDelay + 0.3)
  })
}

export function LegatoTab() {
  const [padrao, setPadrao] = useState(PATTERNS[0])

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Legato — Hammer-on e Pull-off</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Treine articulações para fluidez. Ouça o padrão e reproduza.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {PATTERNS.map(p => (
          <button
            key={p.id}
            className={padrao.id === p.id ? '' : 'secondary'}
            onClick={() => setPadrao(p)}
            style={{ padding: '8px 14px', fontSize: 13 }}
          >
            {p.nome}
          </button>
        ))}
      </div>

      <button onClick={() => playSeq(padrao.notas)} style={{ marginBottom: 16 }}>
        Ouvir padrão
      </button>

      <Fretboard
        highlights={padrao.notas.map(n => ({
          stringIndex: n.s,
          fret: n.f,
          color: '#22c55e',
          label: '',
        }))}
      />
    </div>
  )
}
