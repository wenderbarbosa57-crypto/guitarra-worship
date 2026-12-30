// src/components/ModosTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'
import { OPEN_NOTES, midiToName } from '../audio'

const EOLIO = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const JONIO = ['C', 'D', 'E', 'F', 'G', 'A', 'B']

// Semitons no Eólio (A B C D E F G): B–C e E–F
const SEMITONS_EOLIO = ['B', 'C', 'E', 'F']
const SEMITONS_JONIO = ['E', 'F', 'B', 'C']

export function ModosTab() {
  const [modo, setModo] = useState<'eolio' | 'jonio'>('eolio')

  const notas = modo === 'eolio' ? EOLIO : JONIO
  const semitons = modo === 'eolio' ? SEMITONS_EOLIO : SEMITONS_JONIO
  const tonica = modo === 'eolio' ? 'A' : 'C'

  const highlights: { stringIndex: number; fret: number; color: string; label: string }[] = []
  for (let s = 0; s < 6; s++) {
    for (let f = 1; f <= 12; f++) {
      const name = midiToName(OPEN_NOTES[s] + f)
      if (notas.includes(name)) {
        const isTonica = name === tonica
        const isSemitom = semitons.includes(name)
        highlights.push({
          stringIndex: s,
          fret: f,
          color: isTonica ? '#e94560' : isSemitom ? '#f59e0b' : '#3b82f6',
          label: name,
        })
      }
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Modos Gregos Básicos</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Tônica em <span style={{ color: '#e94560' }}>vermelho</span>; semitons (tensão/resolução) em{' '}
        <span style={{ color: '#f59e0b' }}>laranja</span>; demais graus em azul.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button
          className={modo === 'eolio' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setModo('eolio')}
        >
          Eólio (Lá menor natural)
        </button>
        <button
          className={modo === 'jonio' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
          onClick={() => setModo('jonio')}
        >
          Jônio (Dó maior)
        </button>
      </div>

      <Fretboard highlights={highlights} />
    </div>
  )
}
