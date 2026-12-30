import { useState } from 'react'
import { Fretboard } from './components/Fretboard'

type Tab = 'home' | 'mapa' | 'caca'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>🎸 Guitarra Worship</h1>
      <p style={{ color: '#888', marginBottom: 24, fontSize: 14 }}>
        Fase 1: Mapa do braço e CAGED
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button
          className={tab === 'home' ? '' : 'secondary'}
          onClick={() => setTab('home')}
        >
          Rotina
        </button>
        <button
          className={tab === 'mapa' ? '' : 'secondary'}
          onClick={() => setTab('mapa')}
        >
          Mapa
        </button>
        <button
          className={tab === 'caca' ? '' : 'secondary'}
          onClick={() => setTab('caca')}
        >
          Caça-notas
        </button>
      </div>

      {tab === 'home' && <HomeTab />}
      {tab === 'mapa' && <MapaTab />}
      {tab === 'caca' && <CacaTab />}
    </div>
  )
}

function HomeTab() {
  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 12 }}>Sessão A — Técnica & Visualização</h2>
      <ul style={{ listStyle: 'none', lineHeight: 2 }}>
        <li>☐ Caça-notas: decorar 5ª e 6ª cordas</li>
        <li>☐ Oitavas: padrão 2 cordas + 2 casas</li>
        <li>☐ Quiz CAGED: identificar shapes</li>
      </ul>

      <h2 style={{ fontSize: 18, margin: '24px 0 12px' }}>Sessão B — Aplicação & Linguagem</h2>
      <ul style={{ listStyle: 'none', lineHeight: 2 }}>
        <li>☐ Pentatônica: Caixa 1 em Lá menor</li>
        <li>☐ Conexão Caixa 1 → Caixa 2</li>
        <li>☐ Backing track Am: improvisar 2 caixas</li>
      </ul>
    </div>
  )
}

function MapaTab() {
  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 12 }}>Mapa do braço</h2>
      <p style={{ color: '#888', fontSize: 14, marginBottom: 16 }}>
        Toque nas casas para ouvir a nota (em breve).
      </p>
      <Fretboard />
    </div>
  )
}

function CacaTab() {
  const [nota, setNota] = useState('A')
  const [tempo, setTempo] = useState(30)
  const [rodando, setRodando] = useState(false)

  const notas = ['C', 'D', 'E', 'F', 'G', 'A', 'B']

  function iniciar() {
    setRodando(true)
    setTempo(30)
    const interval = setInterval(() => {
      setTempo(t => {
        if (t <= 1) {
          clearInterval(interval)
          setRodando(false)
          return 0
        }
        return t - 1
      })
    }, 1000)
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 12 }}>Caça-notas</h2>
      <p style={{ color: '#888', fontSize: 14, marginBottom: 16 }}>
        Encontre todas as posições da nota no braço em 30 segundos.
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {notas.map(n => (
          <button
            key={n}
            className={nota === n ? '' : 'secondary'}
            onClick={() => setNota(n)}
            style={{ padding: '10px 16px', fontSize: 14 }}
          >
            {n}
          </button>
        ))}
      </div>

      <div style={{ fontSize: 48, fontWeight: 700, marginBottom: 16 }}>
        {tempo}s
      </div>

      <button onClick={iniciar} disabled={rodando}>
        {rodando ? 'Correndo...' : 'Iniciar'}
      </button>

      <p style={{ marginTop: 16, color: '#888', fontSize: 14 }}>
        Nota sorteada: <strong style={{ color: '#e94560' }}>{nota}</strong>
      </p>
    </div>
  )
}
