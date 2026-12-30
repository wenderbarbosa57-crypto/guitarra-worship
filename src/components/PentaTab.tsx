// src/components/PentaTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'

// Pentatônica menor em Lá menor:
// A C D E G (intervalos: 1 b3 4 5 b7)
// Caixa 1: casas 5-8, Caixa 2: casas 7-10

const BOX1_AM = [
  { stringIndex: 0, fret: 5, label: 'A' },
  { stringIndex: 0, fret: 8, label: 'C' },
  { stringIndex: 1, fret: 5, label: 'D' },
  { stringIndex: 1, fret: 7, label: 'E' },
  { stringIndex: 2, fret: 5, label: 'G' },
  { stringIndex: 2, fret: 7, label: 'A' },
  { stringIndex: 3, fret: 5, label: 'C' },
  { stringIndex: 3, fret: 7, label: 'D' },
  { stringIndex: 4, fret: 5, label: 'E' },
  { stringIndex: 4, fret: 8, label: 'G' },
  { stringIndex: 5, fret: 5, label: 'A' },
  { stringIndex: 5, fret: 8, label: 'C' },
]

const BOX2_AM = [
  { stringIndex: 0, fret: 8, label: 'C' },
  { stringIndex: 0, fret: 10, label: 'D' },
  { stringIndex: 1, fret: 7, label: 'E' },
  { stringIndex: 1, fret: 10, label: 'G' },
  { stringIndex: 2, fret: 7, label: 'A' },
  { stringIndex: 2, fret: 10, label: 'C' },
  { stringIndex: 3, fret: 7, label: 'D' },
  { stringIndex: 3, fret: 10, label: 'E' },
  { stringIndex: 4, fret: 8, label: 'G' },
  { stringIndex: 4, fret: 10, label: 'A' },
  { stringIndex: 5, fret: 8, label: 'C' },
  { stringIndex: 5, fret: 10, label: 'D' },
]

export function PentaTab() {
  const [caixa, setCaixa] = useState<'1' | '2' | 'ambas'>('1')

  const notes =
    caixa === '1' ? BOX1_AM : caixa === '2' ? BOX2_AM : [...BOX1_AM, ...BOX2_AM]

  const highlights = notes.map(n => ({
    stringIndex: n.stringIndex,
    fret: n.fret,
    color: n.label === 'A' ? '#e94560' : '#3b82f6',
    label: n.label,
  }))

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Pentatônica Menor (Lá menor)</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Notas: A C D E G. A tônica (<strong>A</strong>) está em vermelho. As demais em azul.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button
          className={caixa === '1' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setCaixa('1')}
        >
          Caixa 1 (casas 5–8)
        </button>
        <button
          className={caixa === '2' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setCaixa('2')}
        >
          Caixa 2 (casas 7–10)
        </button>
        <button
          className={caixa === 'ambas' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setCaixa('ambas')}
        >
          Conexão 1 → 2
        </button>
      </div>

      <Fretboard highlights={highlights} />

      <p style={{ marginTop: 12, color: '#94a3b8', fontSize: 13 }}>
        Dica: toque as notas em sequência a partir da 6ª corda casa 5 (A) até a 1ª corda casa 5 (A).
      </p>
    </div>
  )
}
