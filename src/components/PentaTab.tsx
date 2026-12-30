// src/components/PentaTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'

const TONALIDADES: { nome: string; rootFret6: number; rootNote: string }[] = [
  { nome: 'Lá menor (Am)', rootFret6: 5, rootNote: 'A' },
  { nome: 'Ré menor (Dm)', rootFret6: 10, rootNote: 'D' },
  { nome: 'Mi menor (Em)', rootFret6: 0, rootNote: 'E' },
  { nome: 'Sol menor (Gm)', rootFret6: 3, rootNote: 'G' },
  { nome: 'Dó menor (Cm)', rootFret6: 8, rootNote: 'C' },
]

// Intervalos da pentatônica menor em semitons: 0, 3, 5, 7, 10
const INTERVALS = [0, 3, 5, 7, 10]

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function buildBox(rootFret6: number, boxOffset: number) {
  // Caixa 1 da penta menor: começa na 6ª corda no fret da tônica (rootFret6)
  // Box 2 começa 2 casas à frente (rootFret6 + 2)
  const base = rootFret6 + boxOffset
  // Padrão da caixa 1 em posições relativas (casas a partir do rootFret6):
  // stringIndex 0 = 6ª corda
  // 6ª: +0, +3
  // 5ª: +0, +2
  // 4ª: +0, +2
  // 3ª: +0, +2
  // 2ª: +0, +3
  // 1ª: +0, +3
  const box1 = [
    { s: 0, f: 0 }, { s: 0, f: 3 },
    { s: 1, f: 0 }, { s: 1, f: 2 },
    { s: 2, f: 0 }, { s: 2, f: 2 },
    { s: 3, f: 0 }, { s: 3, f: 2 },
    { s: 4, f: 0 }, { s: 4, f: 3 },
    { s: 5, f: 0 }, { s: 5, f: 3 },
  ]
  return box1.map(p => ({ s: p.s, f: base + p.f }))
}

export function PentaTab() {
  const [tonIdx, setTonIdx] = useState(0)
  const [caixa, setCaixa] = useState<'1' | '2' | 'ambas'>('1')

  const ton = TONALIDADES[tonIdx]

  const positions =
    caixa === '1'
      ? buildBox(ton.rootFret6, 0)
      : caixa === '2'
      ? buildBox(ton.rootFret6, 2)
      : [...buildBox(ton.rootFret6, 0), ...buildBox(ton.rootFret6, 2)]

  const highlights = positions
    .filter(p => p.f >= 1 && p.f <= 12)
    .map(p => {
      // calcula o nome da nota (para colorir a tônica de vermelho)
      const midi = [40, 45, 50, 55, 59, 64][p.s] + p.f
      const name = NOTE_NAMES[midi % 12]
      const isRoot = name === ton.rootNote
      return {
        stringIndex: p.s,
        fret: p.f,
        color: isRoot ? '#e94560' : '#3b82f6',
        label: name,
      }
    })

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Pentatônica Menor</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Escolha a tonalidade e a caixa. Tônica em vermelho, demais notas em azul.
      </p>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {TONALIDADES.map((t, i) => (
          <button
            key={t.nome}
            className={tonIdx === i ? '' : 'secondary'}
            style={{ padding: '8px 12px', fontSize: 12 }}
            onClick={() => setTonIdx(i)}
          >
            {t.nome}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button
          className={caixa === '1' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setCaixa('1')}
        >
          Caixa 1
        </button>
        <button
          className={caixa === '2' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setCaixa('2')}
        >
          Caixa 2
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
        Tônica em <strong>{ton.nome}</strong>, casa base {ton.rootFret6} na 6ª corda.
      </p>
    </div>
  )
}
