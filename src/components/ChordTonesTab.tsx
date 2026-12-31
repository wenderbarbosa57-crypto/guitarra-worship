// src/components/ChordTonesTab.tsx
import { useEffect, useState } from 'react'
import { Fretboard } from './Fretboard'
import { noteMidi, midiToName } from '../audio'

interface Acorde {
  nome: string
  notas: string[]
}

const ACORDES: Acorde[] = [
  { nome: 'Am', notas: ['A', 'C', 'E'] },
  { nome: 'F', notas: ['F', 'A', 'C'] },
  { nome: 'C', notas: ['C', 'E', 'G'] },
  { nome: 'G', notas: ['G', 'B', 'D'] },
  { nome: 'Dm', notas: ['D', 'F', 'A'] },
  { nome: 'Em', notas: ['E', 'G', 'B'] },
]

type Papel = 0 | 1 | 2
const PAPEIS = ['Fundamental', 'Terça', 'Quinta'] as const

export function ChordTonesTab() {
  const [acorde, setAcorde] = useState<Acorde>(ACORDES[0])
  const [papel, setPapel] = useState<Papel>(0)
  const [tempo, setTempo] = useState(30)
  const [rodando, setRodando] = useState(false)
  const [acertos, setAcertos] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [flash, setFlash] = useState<'ok' | 'erro' | null>(null)

  useEffect(() => {
    if (!rodando) return
    if (tempo <= 0) {
      setRodando(false)
      return
    }
    const t = setTimeout(() => setTempo(t => t - 1), 1000)
    return () => clearTimeout(t)
  }, [rodando, tempo])

  function sortear() {
    const a = ACORDES[Math.floor(Math.random() * ACORDES.length)]
    const p = Math.floor(Math.random() * 3) as Papel
    setAcorde(a)
    setPapel(p)
    setFeedback(null)
  }

  function iniciar() {
    setAcertos(0)
    setTempo(30)
    sortear()
    setRodando(true)
  }

  function aoClicar(sIdx: number, fret: number) {
    if (!rodando) return
    const name = midiToName(noteMidi(sIdx, fret))
    const alvo = acorde.notas[papel]
    if (name === alvo) {
      setAcertos(a => a + 1)
      setFlash('ok')
      setFeedback(`✓ ${alvo} é a ${PAPEIS[papel]} de ${acorde.nome}.`)
      setTimeout(() => setFlash(null), 400)
      sortear()
    } else {
      setFlash('erro')
      setFeedback(`✗ Você tocou ${name}. O alvo era ${alvo}.`)
      setTimeout(() => setFlash(null), 400)
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Chord Tones — Improviso guiado</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Toque no braço a nota que o app pedir. Cada acerto sorteia um novo alvo.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <div style={{ fontSize: 36, fontWeight: 700 }}>{tempo}s</div>
        <div style={{ fontSize: 16 }}>
          Acertos: <strong style={{ color: '#e94560' }}>{acertos}</strong>
        </div>
        <button onClick={iniciar} disabled={rodando}>
          {rodando ? 'Correndo...' : 'Iniciar'}
        </button>
      </div>

      <div
        style={{
          background: flash === 'ok' ? '#14532d' : flash === 'erro' ? '#7f1d1d' : '#16213e',
          borderRadius: 12,
          padding: 16,
          marginBottom: 14,
          textAlign: 'center',
          transition: 'background 0.2s',
        }}
      >
        <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
          ACORDE ATUAL · ALVO
        </div>
        <div style={{ fontSize: 24, fontWeight: 700 }}>
          {acorde.nome} · {PAPEIS[papel]}
        </div>
      </div>

      {feedback && (
        <div style={{ marginBottom: 12, fontSize: 13, color: '#cbd5e1' }}>{feedback}</div>
      )}

      <Fretboard highlightNote={null} onCellClick={aoClicar} />
    </div>
  )
}
