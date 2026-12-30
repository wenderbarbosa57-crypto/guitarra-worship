// src/components/CagedTab.tsx
import { useState } from 'react'
import { Fretboard } from './Fretboard'

interface ShapeDef {
  name: string
  rootString: number // 0 = 6ª corda (grave), 5 = 1ª corda (aguda)
  rootFret: number
  positions: { stringIndex: number; fret: number; label?: string }[]
}

// Shapes do CAGED na região aberta (casas 0-5), na tonalidade de Dó maior
// Formato: stringIndex 0 = 6ª corda (E grave), 5 = 1ª corda (E aguda)
const SHAPES: Record<string, ShapeDef> = {
  C: {
    name: 'C',
    rootString: 1,
    rootFret: 3,
    positions: [
      { stringIndex: 1, fret: 3, label: 'R' }, // 5ª corda casa 3 = C
      { stringIndex: 2, fret: 2 },              // 4ª corda casa 2 = E
      { stringIndex: 3, fret: 0 },              // 3ª corda solta = G
      { stringIndex: 4, fret: 1 },              // 2ª corda casa 1 = C
      { stringIndex: 5, fret: 0 },              // 1ª corda solta = E
    ],
  },
  A: {
    name: 'A',
    rootString: 1,
    rootFret: 2,
    positions: [
      { stringIndex: 1, fret: 2, label: 'R' },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 3, fret: 2 },
      { stringIndex: 4, fret: 2 },
      { stringIndex: 5, fret: 2 },
    ],
  },
  G: {
    name: 'G',
    rootString: 0,
    rootFret: 3,
    positions: [
      { stringIndex: 0, fret: 3, label: 'R' },
      { stringIndex: 1, fret: 2 },
      { stringIndex: 4, fret: 3 },
      { stringIndex: 5, fret: 3 },
    ],
  },
  E: {
    name: 'E',
    rootString: 0,
    rootFret: 0,
    positions: [
      { stringIndex: 0, fret: 0, label: 'R' },
      { stringIndex: 1, fret: 2 },
      { stringIndex: 2, fret: 2 },
      { stringIndex: 3, fret: 1 },
      { stringIndex: 4, fret: 0 },
      { stringIndex: 5, fret: 0 },
    ],
  },
  D: {
    name: 'D',
    rootString: 2,
    rootFret: 0,
    positions: [
      { stringIndex: 2, fret: 0, label: 'R' },
      { stringIndex: 3, fret: 2 },
      { stringIndex: 4, fret: 3 },
      { stringIndex: 5, fret: 2 },
    ],
  },
}

const ORDER = ['C', 'A', 'G', 'E', 'D'] as const

export function CagedTab() {
  const [modo, setModo] = useState<'estudo' | 'quiz'>('estudo')
  const [shapeAtual, setShapeAtual] = useState<string>('C')
  const [quizShape, setQuizShape] = useState<string>(() => ORDER[Math.floor(Math.random() * 5)])
  const [resposta, setResposta] = useState<string | null>(null)
  const [acertos, setAcertos] = useState(0)
  const [tentativas, setTentativas] = useState(0)

  const shape = SHAPES[shapeAtual]

  function novoQuiz() {
    setQuizShape(ORDER[Math.floor(Math.random() * 5)])
    setResposta(null)
  }

  function responder(letra: string) {
    if (resposta !== null) return
    setResposta(letra)
    setTentativas(t => t + 1)
    if (letra === quizShape) setAcertos(a => a + 1)
  }

  if (modo === 'quiz') {
    const q = SHAPES[quizShape]
    return (
      <div>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>Quiz CAGED</h2>
        <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
          Olhe o desenho do acorde e diga qual é a forma: C, A, G, E ou D.
        </p>

        <div style={{ marginBottom: 12 }}>
          <button
            className="secondary"
            style={{ fontSize: 13, padding: '8px 14px', marginRight: 8 }}
            onClick={() => setModo('estudo')}
          >
            Voltar ao estudo
          </button>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>
            Acertos: {acertos}/{tentativas}
          </span>
        </div>

        <Fretboard
          highlights={q.positions.map(p => ({
            stringIndex: p.stringIndex,
            fret: p.fret,
            color: p.label === 'R' ? '#e94560' : '#64748b',
            label: '',
          }))}
        />

        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          {ORDER.map(letra => (
            <button
              key={letra}
              className={resposta === letra ? (letra === quizShape ? '' : 'secondary') : 'secondary'}
              style={{
                padding: '10px 18px',
                fontSize: 16,
                background:
                  resposta === letra
                    ? letra === quizShape
                      ? '#22c55e'
                      : '#ef4444'
                    : undefined,
              }}
              onClick={() => responder(letra)}
            >
              {letra}
            </button>
          ))}
        </div>

        {resposta !== null && (
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: 15, fontWeight: 600 }}>
              {resposta === quizShape
                ? '✅ Acertou!'
                : `❌ Errou. A forma era ${quizShape}.`}
            </p>
            <button style={{ marginTop: 8 }} onClick={novoQuiz}>
              Próximo
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>CAGED — Formas abertas</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Os 5 shapes do sistema CAGED. A bolinha vermelha é a fundamental (root).
      </p>

      <div style={{ marginBottom: 12 }}>
        <button
          className="secondary"
          style={{ fontSize: 13, padding: '8px 14px', marginRight: 8 }}
          onClick={() => setModo('quiz')}
        >
          Ir para o quiz
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {ORDER.map(letra => (
          <button
            key={letra}
            className={shapeAtual === letra ? '' : 'secondary'}
            style={{ padding: '8px 14px', fontSize: 14 }}
            onClick={() => setShapeAtual(letra)}
          >
            {letra}
          </button>
        ))}
      </div>

      <Fretboard
        highlights={shape.positions.map(p => ({
          stringIndex: p.stringIndex,
          fret: p.fret,
          color: p.label === 'R' ? '#e94560' : '#64748b',
          label: p.label || '',
        }))}
      />

      <p style={{ marginTop: 12, color: '#94a3b8', fontSize: 13 }}>
        Forma <strong>{shape.name}</strong> — fundamental na {shape.rootString === 0 ? '6ª' : shape.rootString === 1 ? '5ª' : shape.rootString === 2 ? '4ª' : shape.rootString === 3 ? '3ª' : shape.rootString === 4 ? '2ª' : '1ª'} corda, casa {shape.rootFret}.
      </p>
    </div>
  )
}
