// src/App.tsx
import { useState, useEffect } from 'react'
import { Fretboard } from './components/Fretboard'
import { OctavesTab } from './components/OctavesTab'
import { CagedTab } from './components/CagedTab'
import { PentaTab } from './components/PentaTab'
import { BackingTrackTab } from './components/BackingTrackTab'
import { BendTab } from './components/BendTab'
import { LegatoTab } from './components/LegatoTab'
import { CampoTab } from './components/CampoTab'
import { ModosTab } from './components/ModosTab'
import { WorshipTrackTab } from './components/WorshipTrackTab'
import { noteMidi, midiToName } from './audio'

type Tab =
  | 'home'
  | 'mapa'
  | 'caca'
  | 'oitavas'
  | 'caged'
  | 'penta'
  | 'backing'
  | 'bend'
  | 'legato'
  | 'campo'
  | 'modos'
  | 'worship'

const NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export default function App() {
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>🎸 Guitarra Worship</h1>
      <p style={{ color: '#888', marginBottom: 16, fontSize: 13 }}>
        Fases 1 a 4 completas: Mapa, CAGED, Pentatônica, Expressão, Campo Harmônico e Worship.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        <button className={tab === 'home' ? '' : 'secondary'} onClick={() => setTab('home')}>Rotina</button>
        <button className={tab === 'mapa' ? '' : 'secondary'} onClick={() => setTab('mapa')}>Mapa</button>
        <button className={tab === 'caca' ? '' : 'secondary'} onClick={() => setTab('caca')}>Caça-notas</button>
        <button className={tab === 'oitavas' ? '' : 'secondary'} onClick={() => setTab('oitavas')}>Oitavas</button>
        <button className={tab === 'caged' ? '' : 'secondary'} onClick={() => setTab('caged')}>CAGED</button>
        <button className={tab === 'penta' ? '' : 'secondary'} onClick={() => setTab('penta')}>Penta</button>
        <button className={tab === 'bend' ? '' : 'secondary'} onClick={() => setTab('bend')}>Bend</button>
        <button className={tab === 'legato' ? '' : 'secondary'} onClick={() => setTab('legato')}>Legato</button>
        <button className={tab === 'campo' ? '' : 'secondary'} onClick={() => setTab('campo')}>Campo</button>
        <button className={tab === 'modos' ? '' : 'secondary'} onClick={() => setTab('modos')}>Modos</button>
        <button className={tab === 'backing' ? '' : 'secondary'} onClick={() => setTab('backing')}>Backing</button>
        <button className={tab === 'worship' ? '' : 'secondary'} onClick={() => setTab('worship')}>Worship</button>
      </div>

      {tab === 'home' && <HomeTab />}
      {tab === 'mapa' && <MapaTab />}
      {tab === 'caca' && <CacaTab />}
      {tab === 'oitavas' && <OctavesTab />}
      {tab === 'caged' && <CagedTab />}
      {tab === 'penta' && <PentaTab />}
      {tab === 'bend' && <BendTab />}
      {tab === 'legato' && <LegatoTab />}
      {tab === 'campo' && <CampoTab />}
      {tab === 'modos' && <ModosTab />}
      {tab === 'backing' && <BackingTrackTab />}
      {tab === 'worship' && <WorshipTrackTab />}
    </div>
  )
}

function HomeTab() {
  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 10 }}>Sessão A — Técnica & Visualização</h2>
      <ul style={{ listStyle: 'none', lineHeight: 2.1, fontSize: 15 }}>
        <li>☐ Caça-notas: decorar 5ª e 6ª cordas</li>
        <li>☐ Mapa: ouvir e fixar as notas</li>
        <li>☐ Oitavas: padrão 2 cordas + 2 casas</li>
        <li>☐ CAGED: estudo + quiz das 5 formas</li>
        <li>☐ Bend: tom e semitom com afinação</li>
        <li>☐ Legato: hammer-on e pull-off</li>
      </ul>
      <h2 style={{ fontSize: 18, margin: '22px 0 10px' }}>Sessão B — Aplicação & Linguagem</h2>
      <ul style={{ listStyle: 'none', lineHeight: 2.1, fontSize: 15 }}>
        <li>☐ Pentatônica: Caixa 1 e 2 em Lá menor</li>
        <li>☐ Campo harmônico: notas do acorde (chord tones)</li>
        <li>☐ Modos: Eólio e Jônio com semitons</li>
        <li>☐ Backing Am: improvisar 2 caixas</li>
        <li>☐ Worship Am–F–C–G: aplicar no groove</li>
      </ul>
    </div>
  )
}

function MapaTab() {
  const [nota, setNota] = useState<string>('A')
  const [ultima, setUltima] = useState<string>('')

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Mapa do braço</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Escolha uma nota para destacar no braço. Toque nas casas para ouvir.
      </p>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {NOTAS.map(n => (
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

      <Fretboard
        highlightNote={nota}
        onCellClick={(s, f) =>
          setUltima(`${midiToName(noteMidi(s, f))} (corda ${6 - s}, casa ${f})`)
        }
      />

      <p style={{ marginTop: 12, color: '#94a3b8', fontSize: 13 }}>
        Última nota tocada: <strong style={{ color: '#e94560' }}>{ultima || '—'}</strong>
      </p>
    </div>
  )
}

function CacaTab() {
  const [nota, setNota] = useState('A')
  const [tempo, setTempo] = useState(30)
  const [rodando, setRodando] = useState(false)
  const [acertos, setAcertos] = useState(0)
  const [casasFeitas, setCasasFeitas] = useState<string[]>([])

  useEffect(() => {
    if (!rodando) return
    if (tempo <= 0) {
      setRodando(false)
      return
    }
    const t = setTimeout(() => setTempo(t => t - 1), 1000)
    return () => clearTimeout(t)
  }, [rodando, tempo])

  function iniciar() {
    setAcertos(0)
    setCasasFeitas([])
    setTempo(30)
    setRodando(true)
  }

  function aoClicar(sIdx: number, fret: number) {
    if (!rodando) return
    const name = midiToName(noteMidi(sIdx, fret))
    if (name === nota) {
      const key = `${sIdx}-${fret}`
      if (!casasFeitas.includes(key)) {
        setCasasFeitas(prev => [...prev, key])
        setAcertos(a => a + 1)
      }
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Caça-notas</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Encontre todas as posições da nota <strong>{nota}</strong> no braço em 30 segundos.
      </p>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {NOTAS.map(n => (
          <button
            key={n}
            className={nota === n ? '' : 'secondary'}
            style={{ padding: '8px 12px', fontSize: 13 }}
            onClick={() => { if (!rodando) setNota(n) }}
            disabled={rodando}
          >
            {n}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14 }}>
        <div style={{ fontSize: 40, fontWeight: 700 }}>{tempo}s</div>
        <div style={{ fontSize: 16 }}>
          Acertos: <strong style={{ color: '#e94560' }}>{acertos}</strong>
        </div>
        <button onClick={iniciar} disabled={rodando}>
          {rodando ? 'Correndo...' : 'Iniciar'}
        </button>
      </div>

      <Fretboard
        highlightNote={null}
        highlights={casasFeitas.map(key => {
          const [s, f] = key.split('-').map(Number)
          return { stringIndex: s, fret: f, color: '#22c55e', label: nota }
        })}
        onCellClick={aoClicar}
      />

      {acertos >= 7 && rodando && (
        <p style={{ color: '#22c55e', marginTop: 12, fontWeight: 600 }}>
          🎉 Você achou todas as regiões principais de {nota}!
        </p>
      )}
    </div>
  )
}
