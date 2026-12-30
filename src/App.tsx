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
import { carregarProgresso, toggleItem, type DayProgress } from './storage'

type Tab =
  | 'home'
  | 'mapa'
  | 'caca'
  | 'oitavas'
  | 'caged'
  | 'penta'
  | 'bend'
  | 'legato'
  | 'campo'
  | 'modos'
  | 'backing'
  | 'worship'

const NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

const TABS: { id: Tab; label: string; fase: string }[] = [
  { id: 'home', label: 'Rotina', fase: '' },
  { id: 'mapa', label: 'Mapa', fase: 'F1' },
  { id: 'caca', label: 'Caça-notas', fase: 'F1' },
  { id: 'oitavas', label: 'Oitavas', fase: 'F1' },
  { id: 'caged', label: 'CAGED', fase: 'F1' },
  { id: 'penta', label: 'Penta', fase: 'F2' },
  { id: 'bend', label: 'Bend', fase: 'F3' },
  { id: 'legato', label: 'Legato', fase: 'F3' },
  { id: 'campo', label: 'Campo', fase: 'F4' },
  { id: 'modos', label: 'Modos', fase: 'F4' },
  { id: 'backing', label: 'Backing', fase: 'F2-4' },
  { id: 'worship', label: 'Worship', fase: 'F4' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>🎸 Guitarra Worship</h1>
      <p style={{ color: '#888', marginBottom: 16, fontSize: 13 }}>
        Rotina completa — Fases 1 a 4
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
          gap: 8,
          marginBottom: 20,
        }}
      >
        {TABS.map(t => (
          <button
            key={t.id}
            className={tab === t.id ? '' : 'secondary'}
            style={{
              padding: '10px 6px',
              fontSize: 12,
              fontWeight: 600,
              position: 'relative',
            }}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {t.fase && (
              <span
                style={{
                  display: 'block',
                  fontSize: 9,
                  color: tab === t.id ? '#fff' : '#64748b',
                  marginTop: 2,
                  fontWeight: 400,
                }}
              >
                {t.fase}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'home' && <HomeTab onNavigate={setTab} />}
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

function HomeTab({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const [progresso, setProgresso] = useState<DayProgress>(() => carregarProgresso())

  function toggle(id: string) {
    setProgresso(toggleItem(id))
  }

  const itensA = [
    { id: 'a-caca', label: 'Caça-notas: decorar 5ª e 6ª cordas', tab: 'caca' as Tab },
    { id: 'a-mapa', label: 'Mapa: ouvir e fixar as notas', tab: 'mapa' as Tab },
    { id: 'a-oit', label: 'Oitavas: padrão 2 cordas + 2 casas', tab: 'oitavas' as Tab },
    { id: 'a-caged', label: 'CAGED: estudo + quiz das 5 formas', tab: 'caged' as Tab },
    { id: 'a-bend', label: 'Bend: tom e semitom com afinação', tab: 'bend' as Tab },
    { id: 'a-legato', label: 'Legato: hammer-on e pull-off', tab: 'legato' as Tab },
  ]
  const itensB = [
    { id: 'b-penta', label: 'Pentatônica: Caixa 1 e 2 em Lá menor', tab: 'penta' as Tab },
    { id: 'b-campo', label: 'Campo harmônico: notas do acorde', tab: 'campo' as Tab },
    { id: 'b-modos', label: 'Modos: Eólio e Jônio com semitons', tab: 'modos' as Tab },
    { id: 'b-backing', label: 'Backing Am: improvisar 2 caixas', tab: 'backing' as Tab },
    { id: 'b-worship', label: 'Worship Am–F–C–G: aplicar no groove', tab: 'worship' as Tab },
  ]

  const totalA = itensA.length
  const feitosA = itensA.filter(i => progresso.feitos[i.id]).length
  const totalB = itensB.length
  const feitosB = itensB.filter(i => progresso.feitos[i.id]).length

  return (
    <div>
      <div
        style={{
          background: '#16213e',
          borderRadius: 12,
          padding: 14,
          marginBottom: 20,
          fontSize: 14,
        }}
      >
        <div>
          Sessão A: <strong>{feitosA}/{totalA}</strong> &nbsp;•&nbsp; Sessão B:{' '}
          <strong>{feitosB}/{totalB}</strong>
        </div>
        <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 6 }}>
          Progresso salvo no aparelho e reseta na virada do dia.
        </div>
      </div>

      <h2 style={{ fontSize: 18, marginBottom: 10 }}>Sessão A — Técnica & Visualização</h2>
      <ul style={{ listStyle: 'none', lineHeight: 1.9, fontSize: 15 }}>
        {itensA.map(it => (
          <li key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              checked={!!progresso.feitos[it.id]}
              onChange={() => toggle(it.id)}
              style={{ width: 20, height: 20, accentColor: '#e94560' }}
            />
            <span
              style={{
                textDecoration: progresso.feitos[it.id] ? 'line-through' : 'none',
                color: progresso.feitos[it.id] ? '#64748b' : undefined,
                flex: 1,
              }}
            >
              {it.label}
            </span>
            <button
              className="secondary"
              style={{ padding: '4px 10px', fontSize: 11, borderRadius: 8 }}
              onClick={() => onNavigate(it.tab)}
            >
              abrir
            </button>
          </li>
        ))}
      </ul>

      <h2 style={{ fontSize: 18, margin: '22px 0 10px' }}>Sessão B — Aplicação & Linguagem</h2>
      <ul style={{ listStyle: 'none', lineHeight: 1.9, fontSize: 15 }}>
        {itensB.map(it => (
          <li key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              checked={!!progresso.feitos[it.id]}
              onChange={() => toggle(it.id)}
              style={{ width: 20, height: 20, accentColor: '#e94560' }}
            />
            <span
              style={{
                textDecoration: progresso.feitos[it.id] ? 'line-through' : 'none',
                color: progresso.feitos[it.id] ? '#64748b' : undefined,
                flex: 1,
              }}
            >
              {it.label}
            </span>
            <button
              className="secondary"
              style={{ padding: '4px 10px', fontSize: 11, borderRadius: 8 }}
              onClick={() => onNavigate(it.tab)}
            >
              abrir
            </button>
          </li>
        ))}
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
