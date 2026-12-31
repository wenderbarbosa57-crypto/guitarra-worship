import { useEffect, useRef, useState } from 'react'

export interface BlocoPratica {
  id: string
  titulo: string
  descricao: string
  segundos: number
  tab: string
}

export function PraticaGuiada({
  blocos,
  onAbrirTab,
  onConcluirBloco,
}: {
  blocos: BlocoPratica[]
  onAbrirTab: (tab: string) => void
  onConcluirBloco: (id: string) => void
}) {
  const [idx, setIdx] = useState(0)
  const [restante, setRestante] = useState(blocos[0]?.segundos ?? 0)
  const [rodando, setRodando] = useState(false)
  const [concluidos, setConcluidos] = useState<Record<string, boolean>>({})
  const timerRef = useRef<number | null>(null)

  const bloco = blocos[idx]

  useEffect(() => {
    if (!rodando) return
    timerRef.current = window.setInterval(() => {
      setRestante(r => {
        if (r <= 1) {
          setRodando(false)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [rodando])

  function iniciar() {
    if (restante === 0) {
      setRestante(bloco.segundos)
    }
    setRodando(true)
  }

  function marcarConcluido() {
    setConcluidos(c => ({ ...c, [bloco.id]: true }))
    onConcluirBloco(bloco.id)
    if (idx < blocos.length - 1) {
      const proximo = idx + 1
      setIdx(proximo)
      setRestante(blocos[proximo].segundos)
      setRodando(false)
    } else {
      setRodando(false)
    }
  }

  function pular() {
    if (idx < blocos.length - 1) {
      const proximo = idx + 1
      setIdx(proximo)
      setRestante(blocos[proximo].segundos)
      setRodando(false)
    }
  }

  const minutos = Math.floor(restante / 60)
  const segundos = restante % 60

  const todosConcluidos = Object.keys(concluidos).length >= blocos.length

  return (
    <div
      style={{
        background: '#16213e',
        borderRadius: 14,
        padding: 16,
        marginBottom: 20,
      }}
    >
      <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
        PRÁTICA GUIADA — BLOCO {idx + 1} DE {blocos.length}
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{bloco.titulo}</div>
      <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 14 }}>{bloco.descricao}</div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <div style={{ fontSize: 40, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
          {String(minutos).padStart(2, '0')}:{String(segundos).padStart(2, '0')}
        </div>
        <button onClick={rodando ? () => setRodando(false) : iniciar}>
          {rodando ? 'Pausar' : 'Iniciar'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="secondary" onClick={() => onAbrirTab(bloco.tab)}>
          Abrir exercício
        </button>
        <button onClick={marcarConcluido} style={{ background: '#22c55e' }}>
          Concluir bloco
        </button>
        {idx < blocos.length - 1 && (
          <button className="secondary" onClick={pular}>
            Pular
          </button>
        )}
      </div>

      {todosConcluidos && (
        <div style={{ marginTop: 14, color: '#22c55e', fontWeight: 600 }}>
          🎉 Prática do dia concluída!
        </div>
      )}
    </div>
  )
}
