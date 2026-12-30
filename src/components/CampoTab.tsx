// src/components/CampoTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'
import { OPEN_NOTES, midiToName } from '../audio'

// Acordes do campo harmônico de Lá menor (Eólio)
// Am, Bdim, C, Dm, Em, F, G
const CAMPOS = [
  { nome: 'Am', grau: 'i', notas: ['A', 'C', 'E'] },
  { nome: 'Bdim', grau: 'ii°', notas: ['B', 'D', 'F'] },
  { nome: 'C', grau: 'III', notas: ['C', 'E', 'G'] },
  { nome: 'Dm', grau: 'iv', notas: ['D', 'F', 'A'] },
  { nome: 'Em', grau: 'v', notas: ['E', 'G', 'B'] },
  { nome: 'F', grau: 'VI', notas: ['F', 'A', 'C'] },
  { nome: 'G', grau: 'VII', notas: ['G', 'B', 'D'] },
]

export function CampoTab() {
  const [acorde, setAcorde] = useState(CAMPOS[0])

  // Destaca todas as posições das notas do acorde no braço (até casa 12)
  const highlights: { stringIndex: number; fret: number; color: string; label: string }[] = []
  for (let s = 0; s < 6; s++) {
    for (let f = 1; f <= 12; f++) {
      const name = midiToName(OPEN_NOTES[s] + f)
      if (acorde.notas.includes(name)) {
        const isRoot = name === acorde.notas[0]
        highlights.push({
          stringIndex: s,
          fret: f,
          color: isRoot ? '#e94560' : '#3b82f6',
          label: name,
        })
      }
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Campo Harmônico (Lá menor)</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Escolha um acorde. As notas do acorde (<strong>fundamental, terça e quinta</strong>) aparecem no braço.
        Fundamental em vermelho, as outras em azul. Toque-as no tempo do acorde para um som melódico.
      </p>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {CAMPOS.map(c => (
          <button
            key={c.nome}
            className={acorde.nome === c.nome ? '' : 'secondary'}
            style={{ padding: '8px 12px', fontSize: 13 }}
            onClick={() => setAcorde(c)}
          >
            {c.grau} {c.nome}
          </button>
        ))}
      </div>

      <div
        style={{
          background: '#16213e',
          padding: 12,
          borderRadius: 8,
          marginBottom: 12,
          fontSize: 15,
        }}
      >
        Acorde: <strong style={{ color: '#e94560' }}>{acorde.nome}</strong> — Notas:{' '}
        {acorde.notas.join(' · ')}
      </div>

      <Fretboard highlights={highlights} />
    </div>
  )
}
