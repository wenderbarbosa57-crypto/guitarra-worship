// src/components/ArpejosTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'
import { OPEN_NOTES, midiToName } from '../audio'

interface AcordeArpejo {
  nome: string
  notas: string[] // [fundamental, terça, quinta]
  corRoot: string
}

const ACORDES: AcordeArpejo[] = [
  { nome: 'Am', notas: ['A', 'C', 'E'], corRoot: '#e94560' },
  { nome: 'F', notas: ['F', 'A', 'C'], corRoot: '#e94560' },
  { nome: 'C', notas: ['C', 'E', 'G'], corRoot: '#e94560' },
  { nome: 'G', notas: ['G', 'B', 'D'], corRoot: '#e94560' },
  { nome: 'Dm', notas: ['D', 'F', 'A'], corRoot: '#e94560' },
  { nome: 'Em', notas: ['E', 'G', 'B'], corRoot: '#e94560' },
]

export function ArpejosTab() {
  const [idx, setIdx] = useState(0)
  const acorde = ACORDES[idx]

  const highlights: { stringIndex: number; fret: number; color: string; label: string }[] = []
  for (let s = 0; s < 6; s++) {
    for (let f = 1; f <= 12; f++) {
      const name = midiToName(OPEN_NOTES[s] + f)
      const pos = acorde.notas.indexOf(name)
      if (pos !== -1) {
        highlights.push({
          stringIndex: s,
          fret: f,
          color: pos === 0 ? '#e94560' : pos === 1 ? '#3b82f6' : '#22c55e',
          label: name,
        })
      }
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Arpejos (notas do acorde no braço)</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Vermelho = fundamental · Azul = terça · Verde = quinta. Decore onde estão essas três notas
        em qualquer região do braço — é a base para improvisar com intenção.
      </p>

      <div className="notas-grid" style={{ marginBottom: 14 }}>
        {ACORDES.map((a, i) => (
          <button
            key={a.nome}
            className={idx === i ? '' : 'secondary'}
            style={{ padding: '8px 14px', fontSize: 13 }}
            onClick={() => setIdx(i)}
          >
            {a.nome}
          </button>
        ))}
      </div>

      <div
        style={{
          background: '#16213e',
          borderRadius: 12,
          padding: 12,
          marginBottom: 14,
          fontSize: 14,
        }}
      >
        <strong>{acorde.nome}</strong> — {acorde.notas[0]} (fund) · {acorde.notas[1]} (3ª) ·{' '}
        {acorde.notas[2]} (5ª)
      </div>

      <Fretboard highlights={highlights} />
    </div>
  )
}
