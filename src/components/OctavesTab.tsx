// src/components/OctavesTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'
import { noteMidi, midiToName, OPEN_NOTES } from '../audio'

interface OctavePair {
  s1: number
  f1: number
  s2: number
  f2: number
}

function buildOctavePairs(note: string): OctavePair[] {
  const pairs: OctavePair[] = []
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 12; f++) {
      const midi = OPEN_NOTES[s] + f
      if (midiToName(midi) !== note) continue
      const s2 = s - 2   // 2 cordas acima (mais aguda)
      const f2 = f + 2   // 2 casas à frente
      if (s2 >= 0 && f2 <= 12) {
        pairs.push({ s1: s, f1: f, s2, f2 })
      }
    }
  }
  return pairs
}

export function OctavesTab() {
  const [nota, setNota] = useState('A')
  const [mostrarPadrao, setMostrarPadrao] = useState(true)

  const pairs = buildOctavePairs(nota)

  const highlights = pairs.flatMap(p => [
    { stringIndex: p.s1, fret: p.f1, color: '#e94560', label: nota },
    ...(mostrarPadrao
      ? [{ stringIndex: p.s2, fret: p.f2, color: '#22c55e', label: nota }]
      : []),
  ])

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Oitavas</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        A oitava de uma nota fica <strong>2 cordas acima e 2 casas à frente</strong>.
        As posições em <span style={{ color: '#e94560' }}>vermelho</span> são a nota base; as em{' '}
        <span style={{ color: '#22c55e' }}>verde</span> são a oitava correspondente.
      </p>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map(n => (
          <button
            key={n}
            className={nota === n ? '' : 'secondary'}
            style={{ padding: '8px 12px', fontSize: 13 }}
            onClick={() => setNota(n)}
          >
            {n}
          </button>
        ))}
      </div>

      <button
        className="secondary"
        style={{ marginBottom: 12, fontSize: 13, padding: '8px 14px' }}
        onClick={() => setMostrarPadrao(v => !v)}
      >
        {mostrarPadrao ? 'Esconder oitavas' : 'Mostrar oitavas'}
      </button>

      <Fretboard highlights={highlights} />

      <p style={{ marginTop: 12, color: '#94a3b8', fontSize: 13 }}>
        Total de pares de oitava visíveis (até a casa 12): <strong>{pairs.length}</strong>
      </p>
    </div>
  )
}
