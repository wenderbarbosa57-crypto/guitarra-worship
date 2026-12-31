// src/App.tsx
import { useState, useEffect, useRef } from 'react'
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
import { MetronomoTab } from './components/MetronomoTab'
import { AfinadorTab } from './components/AfinadorTab'
import { ArpejosTab } from './components/ArpejosTab'
import { ChordTonesTab } from './components/ChordTonesTab'
import { HowTo } from './components/HowTo'
import { noteMidi, midiToName, playFeedback } from './audio'
import { carregarProgresso, toggleItem, marcarFeito, type DayProgress } from './storage'

type Tab =
  | 'home'
  | 'mapa'
  | 'caca'
  | 'oitavas'
  | 'caged'
  | 'penta'
  | 'bend'
  | 'legato'
  | 'metro'
  | 'afinador'
  | 'campo'
  | 'arpejos'
  | 'modos'
  | 'backing'
  | 'worship'
  | 'chordtones'

const NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

const GRUPOS: { nome: string; itens: { id: Tab; label: string }[] }[] = [
  {
    nome: 'Aprender',
    itens: [
      { id: 'mapa', label: 'Mapa' },
      { id: 'oitavas', label: 'Oitavas' },
      { id: 'caged', label: 'CAGED' },
    ],
  },
  {
    nome: 'Praticar',
    itens: [
      { id: 'caca', label: 'Caça-notas' },
      { id: 'penta', label: 'Penta' },
      { id: 'bend', label: 'Bend' },
      { id: 'legato', label: 'Legato' },
      { id: 'metro', label: 'Metrônomo' },
      { id: 'afinador', label: 'Afinador' },
    ],
  },
  {
    nome: 'Tocar',
    itens: [
      { id: 'campo', label: 'Campo' },
      { id: 'arpejos', label: 'Arpejos' },
      { id: 'chordtones', label: 'Chord Tones' },
      { id: 'modos', label: 'Modos' },
      { id: 'backing', label: 'Backing' },
      { id: 'worship', label: 'Worship' },
    ],
  },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div className="app-wrap">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>🎸</span>
          <h1 style={{ fontSize: 18, fontWeight: 700 }}>Guitars WS</h1>
        </div>
        <button
          className={tab === 'home' ? '' : 'secondary'}
          style={{ padding: '8px 14px', fontSize: 12 }}
          onClick={() => setTab('home')}
        >
          Hoje
        </button>
      </div>

      {tab !== 'home' && (
        <div style={{ marginBottom: 18 }}>
          {GRUPOS.map(g => (
            <div key={g.nome} style={{ marginBottom: 10 }}>
              <div
                style={{
                  fontSize: 10,
                  color: '#64748b',
                  letterSpacing: 1,
                  marginBottom: 6,
                }}
              >
                {g.nome.toUpperCase()}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {g.itens.map(it => (
                  <button
                    key={it.id}
                    className={tab === it.id ? '' : 'secondary'}
                    style={{ padding: '7px 12px', fontSize: 12 }}
                    onClick={() => setTab(it.id)}
                  >
                    {it.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'home' && <HojeTab onNavigate={setTab} />}

      {tab === 'mapa' && (
        <>
          <HowTo
            passos={[
              'Escolha uma nota no topo (ex: A).',
              'Ela acende em vermelho no braço, em todas as casas onde existe.',
              'Toque nas casas do braço para ouvir o som de cada nota.',
              'Use o botão ⛶ para tela cheia do braço no tablet.',
            ]}
          />
          <MapaTab />
        </>
      )}

      {tab === 'caca' && (
        <>
          <HowTo
            passos={[
              'Escolha a nota que quer treinar.',
              'Clique em Iniciar (30 segundos).',
              'Toque no braço do app as casas onde existe a nota escolhida.',
              'Cada acerto acende verde, toca um bipe e soma ponto. Meta: 7 acertos.',
            ]}
          />
          <CacaTab />
        </>
      )}

      {tab === 'oitavas' && (
        <>
          <HowTo
            passos={[
              'Escolha uma nota.',
              'As posições vermelhas são a nota base.',
              'As verdes são as oitavas: 2 cordas acima, 2 casas à frente.',
              'Memorize esse padrão: ele serve para achar qualquer nota em qualquer região.',
            ]}
          />
          <OctavesTab />
        </>
      )}

      {tab === 'caged' && (
        <>
          <HowTo
            passos={[
              'No modo Estudo, clique em C, A, G, E, D para ver cada forma do CAGED.',
              'A bolinha vermelha é a fundamental do acorde.',
              'No modo Quiz, veja o desenho e responda qual letra é antes de revelar.',
              'Acerte 8 de 10 para considerar decorado.',
            ]}
          />
          <CagedTab />
        </>
      )}

      {tab === 'penta' && (
        <>
          <HowTo
            passos={[
              'Escolha a tonalidade (ex: Lá menor).',
              'Estude a Caixa 1 primeiro. A tônica aparece em vermelho.',
              'Depois alterne para Caixa 2 e treine a Conexão 1 → 2.',
              'Toque as notas em sequência no braço do app para ouvir e fixar.',
            ]}
          />
          <PentaTab />
        </>
      )}

      {tab === 'bend' && (
        <>
          <HowTo
            passos={[
              'Escolha Semitom (1 casa) ou Tom (2 casas).',
              'Clique em Ouvir: o app toca a nota base, depois a nota alvo.',
              'Use a pedaleira para tocar o bend e comparar a afinação.',
              'Use 3 dedos para empurrar a corda; o polegar apoia no braço.',
            ]}
          />
          <BendTab />
        </>
      )}

      {tab === 'legato' && (
        <>
          <HowTo
            passos={[
              'Escolha o padrão (hammer-on, pull-off ou slide).',
              'Clique em Ouvir padrão e preste atenção no ataque das notas.',
              'Reproduza na guitarra sem palhetar as notas ligadas.',
              'Mantenha o ritmo constante com o metrônomo.',
            ]}
          />
          <LegatoTab />
        </>
      )}

      {tab === 'metro' && (
        <>
          <HowTo
            passos={[
              'Ajuste o BPM.',
              'Clique em Iniciar.',
              'O 1º tempo de cada compasso tem acento visual e sonoro.',
              'Use com qualquer exercício do app.',
            ]}
          />
          <MetronomoTab />
        </>
      )}

      {tab === 'afinador' && (
        <>
          <HowTo
            passos={[
              'Permita o acesso ao microfone quando o navegador pedir.',
              'Toque uma corda solta e veja a nota e o desvio em cents.',
              'Verde = afinado (até 5 cents). Laranja = quase. Vermelho = longe.',
              'Use também para validar bends: o alvo é chegar em 0 cents na nota alvo.',
            ]}
          />
          <AfinadorTab />
        </>
      )}

      {tab === 'campo' && (
        <>
          <HowTo
            passos={[
              'Escolha um acorde do campo harmônico de Lá menor.',
              'As posições no braço são as notas do acorde (fundamental, terça, quinta).',
              'A fundamental é vermelha; terça e quinta em azul.',
              'Toque essas notas no tempo do acorde enquanto ouve o backing.',
            ]}
          />
          <CampoTab />
        </>
      )}

      {tab === 'arpejos' && (
        <>
          <HowTo
            passos={[
              'Escolha um acorde de worship (Am, F, C, G, Dm, Em).',
              'Vermelho = fundamental, azul = terça, verde = quinta.',
              'Toque o arpejo em ordem: fund → 3ª → 5ª, em várias regiões.',
              'Decore onde estão essas três notas em qualquer casa do braço.',
            ]}
          />
          <ArpejosTab />
        </>
      )}

      {tab === 'chordtones' && (
        <>
          <HowTo
            passos={[
              'Clique em Iniciar. O app sorteia um acorde e uma nota-alvo.',
              'Toque no braço a nota pedida (fundamental, terça ou quinta).',
              'Acerto soma ponto e sorteia um novo alvo (com bipe).',
              'Meta: 10 acertos em 30 segundos.',
            ]}
          />
          <ChordTonesTab />
        </>
      )}

      {tab === 'modos' && (
        <>
          <HowTo
            passos={[
              'Escolha Eólio (menor natural) ou Jônio (maior).',
              'Vermelho é a tônica; laranja são os semitons (tensão/resolução).',
              'Toque as notas no braço e escute onde estão as "tensões".',
              'Use as notas de semitom para criar movimento melódico.',
            ]}
          />
          <ModosTab />
        </>
      )}

      {tab === 'backing' && (
        <>
          <HowTo
            passos={[
              'Clique em Tocar e ajuste o BPM.',
              'O loop é Am → Dm → G → C.',
              'Improvise usando a Caixa 1 ou 2 da pentatônica de Am.',
              'Foque em notas do acorde atual (Campo/Arpejos) no momento em que ele muda.',
            ]}
          />
          <BackingTrackTab />
        </>
      )}

      {tab === 'worship' && (
        <>
          <HowTo
            passos={[
              'Escolha uma progressão de worship.',
              'Clique em Tocar. O acorde atual aparece em destaque no braço.',
              'Toque as notas do acorde (fundamental, terça e quinta) no tempo.',
              'Improvise usando a pentatônica da tonalidade.',
            ]}
          />
          <WorshipTrackTab />
        </>
      )}
    </div>
  )
}

/* ============================ PRÁTICA GUIADA ============================ */

interface BlocoPratica {
  id: string
  titulo: string
  descricao: string
  segundos: number
  tab: Tab
}

const BLOCOS: BlocoPratica[] = [
  {
    id: 'a-mapa',
    titulo: 'Mapa do braço',
    descricao: 'Escolha uma nota e toque as posições no braço.',
    segundos: 180,
    tab: 'mapa',
  },
  {
    id: 'a-oit',
    titulo: 'Oitavas',
    descricao: 'Memorize o padrão 2 cordas + 2 casas.',
    segundos: 180,
    tab: 'oitavas',
  },
  {
    id: 'a-caged',
    titulo: 'CAGED (estudo + quiz)',
    descricao: 'Veja cada forma e faça o quiz.',
    segundos: 240,
    tab: 'caged',
  },
  {
    id: 'b-penta',
    titulo: 'Pentatônica Caixa 1',
    descricao: 'Toque as notas em sequência em Lá menor.',
    segundos: 240,
    tab: 'penta',
  },
  {
    id: 'b-chordtones',
    titulo: 'Chord Tones',
    descricao: 'Toque a nota-alvo pedida dentro do tempo.',
    segundos: 180,
    tab: 'chordtones',
  },
  {
    id: 'b-backing',
    titulo: 'Improviso no Backing Am',
    descricao: 'Toque junto do loop usando a Caixa 1 e 2.',
    segundos: 300,
    tab: 'backing',
  },
]

const PG_KEY = 'gw-pratica-atual'

function carregarBlocoAtual(): number {
  try {
    const raw = localStorage.getItem(PG_KEY)
    if (!raw) return 0
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 && n < BLOCOS.length ? n : 0
  } catch {
    return 0
  }
}

function salvarBlocoAtual(i: number) {
  try {
    localStorage.setItem(PG_KEY, String(i))
  } catch {
    // ignora
  }
}

function PraticaGuiada({
  onAbrirTab,
  onConcluirBloco,
}: {
  onAbrirTab: (tab: Tab) => void
  onConcluirBloco: (id: string) => void
}) {
  const idxInicial = carregarBlocoAtual()
  const [idx, setIdx] = useState<number>(idxInicial)
  const [restante, setRestante] = useState<number>(BLOCOS[idxInicial].segundos)
  const [rodando, setRodando] = useState(false)
  const [concluidos, setConcluidos] = useState<Record<string, boolean>>({})
  const [flash, setFlash] = useState(false)
  const timerRef = useRef<number | null>(null)

  const bloco = BLOCOS[idx]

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
    if (restante === 0) setRestante(bloco.segundos)
    setRodando(true)
  }

  function marcarConcluido() {
    setConcluidos(c => ({ ...c, [bloco.id]: true }))
    onConcluirBloco(bloco.id)
    setFlash(true)
    setTimeout(() => setFlash(false), 600)

    if (idx < BLOCOS.length - 1) {
      const proximo = idx + 1
      setIdx(proximo)
      setRestante(BLOCOS[proximo].segundos)
      setRodando(false)
      salvarBlocoAtual(proximo)
    } else {
      setRodando(false)
      salvarBlocoAtual(0)
    }
  }

  function pular() {
    if (idx < BLOCOS.length - 1) {
      const proximo = idx + 1
      setIdx(proximo)
      setRestante(BLOCOS[proximo].segundos)
      setRodando(false)
      salvarBlocoAtual(proximo)
    }
  }

  const minutos = Math.floor(restante / 60)
  const segundos = restante % 60
  const todosConcluidos = Object.keys(concluidos).length >= BLOCOS.length

  return (
    <div
      style={{
        background: flash
          ? 'linear-gradient(180deg, #14532d, #166534)'
          : 'linear-gradient(180deg, #1b2542, #16213e)',
        borderRadius: 16,
        padding: 18,
        marginBottom: 20,
        border: `1px solid ${flash ? '#22c55e' : '#24305a'}`,
        boxShadow: '0 6px 20px rgba(0,0,0,0.25)',
        transition: 'background 0.3s, border-color 0.3s',
      }}
    >
      <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 6, letterSpacing: 0.5 }}>
        PRÁTICA GUIADA · BLOCO {idx + 1} DE {BLOCOS.length}
      </div>
      <div style={{ fontSize: 19, fontWeight: 700, marginBottom: 4 }}>{bloco.titulo}</div>
      <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>
        {bloco.descricao}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <div
          style={{
            fontSize: 42,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: 1,
          }}
        >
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
        {idx < BLOCOS.length - 1 && (
          <button className="secondary" onClick={pular}>
            Pular
          </button>
        )}
      </div>

      {todosConcluidos && (
        <div style={{ marginTop: 16, color: '#22c55e', fontWeight: 600, fontSize: 14 }}>
          🎉 Prática do dia concluída!
        </div>
      )}
    </div>
  )
}

/* ============================ TELA HOJE ============================ */

function HojeTab({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const [progresso, setProgresso] = useState<DayProgress>(() => carregarProgresso())

  function toggle(id: string) {
    setProgresso(toggleItem(id))
  }

  function concluirBloco(id: string) {
    setProgresso(marcarFeito(id))
  }

  const itensA: { id: string; label: string; tab: Tab; como: string }[] = [
    {
      id: 'a-caca',
      label: 'Caça-notas: decorar 5ª e 6ª cordas',
      tab: 'caca',
      como: 'Encontre a nota sorteada em 30s.',
    },
    {
      id: 'a-mapa',
      label: 'Mapa: ouvir e fixar as notas',
      tab: 'mapa',
      como: 'Escolha uma nota e ouça as posições no braço.',
    },
    {
      id: 'a-oit',
      label: 'Oitavas: padrão 2 cordas + 2 casas',
      tab: 'oitavas',
      como: 'Memorize o padrão olhando os pares.',
    },
    {
      id: 'a-caged',
      label: 'CAGED: estudo + quiz das 5 formas',
      tab: 'caged',
      como: 'Veja cada forma, depois faça o quiz.',
    },
    {
      id: 'a-bend',
      label: 'Bend: tom e semitom com afinação',
      tab: 'bend',
      como: 'Ouça a nota alvo e treine o bend.',
    },
    {
      id: 'a-legato',
      label: 'Legato: hammer-on e pull-off',
      tab: 'legato',
      como: 'Reproduza os padrões sem palhetar.',
    },
  ]

  const itensB: { id: string; label: string; tab: Tab; como: string }[] = [
    {
      id: 'b-penta',
      label: 'Pentatônica: Caixa 1 e 2 em Lá menor',
      tab: 'penta',
      como: 'Toque as notas em sequência.',
    },
    {
      id: 'b-campo',
      label: 'Campo harmônico: notas do acorde',
      tab: 'campo',
      como: 'Toque fundamental, terça e quinta.',
    },
    {
      id: 'b-chordtones',
      label: 'Chord Tones: improviso guiado',
      tab: 'chordtones',
      como: 'Toque a nota-alvo pedida em 30s.',
    },
    {
      id: 'b-modos',
      label: 'Modos: Eólio e Jônio com semitons',
      tab: 'modos',
      como: 'Ouça as notas de tensão.',
    },
    {
      id: 'b-backing',
      label: 'Backing Am: improvisar 2 caixas',
      tab: 'backing',
      como: 'Toque junto do backing.',
    },
    {
      id: 'b-worship',
      label: 'Worship Am–F–C–G: aplicar no groove',
      tab: 'worship',
      como: 'Acompanhe o acorde atual.',
    },
  ]

  const feitosA = itensA.filter(i => progresso.feitos[i.id]).length
  const feitosB = itensB.filter(i => progresso.feitos[i.id]).length
  const total = itensA.length + itensB.length
  const feitos = feitosA + feitosB
  const percentual = Math.round((feitos / total) * 100)

  const todos = [...itensA, ...itensB]
  const proximo = todos.find(i => !progresso.feitos[i.id]) || null

  return (
    <div>
      <PraticaGuiada onAbrirTab={onNavigate} onConcluirBloco={concluirBloco} />

      <div
        style={{
          background: '#16213e',
          borderRadius: 16,
          padding: 18,
          marginBottom: 20,
          border: '1px solid #1f2a4a',
        }}
      >
        <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 6, letterSpacing: 0.5 }}>
          HOJE
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>
          {feitos === total ? '🎉 Rotina do dia concluída!' : 'Sua próxima missão'}
        </div>

        {proximo ? (
          <>
            <div style={{ fontSize: 15, marginBottom: 4 }}>{proximo.label}</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 14 }}>
              {proximo.como}
            </div>
            <button onClick={() => onNavigate(proximo.tab)}>Começar</button>
          </>
        ) : (
          <div style={{ fontSize: 14, color: '#22c55e' }}>
            Você fechou tudo hoje. Amanhã o app abre uma nova rotina.
          </div>
        )}

        <div
          style={{
            marginTop: 16,
            height: 6,
            background: '#0f172a',
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${percentual}%`,
              height: '100%',
              background: '#e94560',
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>
          {feitos}/{total} itens feitos hoje · Sessão A {feitosA}/{itensA.length} · Sessão B{' '}
          {feitosB}/{itensB.length}
        </div>
      </div>

      <div className="secao-a-b">
        <div>
          <h2 style={{ fontSize: 15, marginBottom: 8, color: '#e94560' }}>
            Sessão A — Técnica
          </h2>
          <ul style={{ listStyle: 'none', lineHeight: 2.1, fontSize: 14 }}>
            {itensA.map(it => (
              <li key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={!!progresso.feitos[it.id]}
                  onChange={() => toggle(it.id)}
                  style={{ width: 20, height: 20 }}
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

        <div>
          <h2 style={{ fontSize: 15, marginBottom: 8, color: '#e94560' }}>
            Sessão B — Aplicação
          </h2>
          <ul style={{ listStyle: 'none', lineHeight: 2.1, fontSize: 14 }}>
            {itensB.map(it => (
              <li key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={!!progresso.feitos[it.id]}
                  onChange={() => toggle(it.id)}
                  style={{ width: 20, height: 20 }}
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
      </div>
    </div>
  )
}

/* ============================ MAPA ============================ */

function MapaTab() {
  const [nota, setNota] = useState<string>('A')
  const [ultima, setUltima] = useState<string>('')
  const [full, setFull] = useState(false)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <h2 style={{ fontSize: 18 }}>Mapa do braço</h2>
        <button
          className="ghost"
          style={{ fontSize: 18 }}
          title="Tela cheia"
          onClick={() => setFull(true)}
        >
          ⛶
        </button>
      </div>

      <div className="notas-grid" style={{ marginBottom: 14 }}>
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
        fullscreen={full}
        onCloseFullscreen={() => setFull(false)}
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

/* ============================ CAÇA-NOTAS ============================ */

function CacaTab() {
  const [nota, setNota] = useState('A')
  const [tempo, setTempo] = useState(30)
  const [rodando, setRodando] = useState(false)
  const [acertos, setAcertos] = useState(0)
  const [casasFeitas, setCasasFeitas] = useState<string[]>([])
  const [full, setFull] = useState(false)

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
        playFeedback('ok')
      }
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <h2 style={{ fontSize: 18 }}>Caça-notas</h2>
        <button
          className="ghost"
          style={{ fontSize: 18 }}
          title="Tela cheia"
          onClick={() => setFull(true)}
        >
          ⛶
        </button>
      </div>

      <div className="notas-grid" style={{ marginBottom: 14 }}>
        {NOTAS.map(n => (
          <button
            key={n}
            className={nota === n ? '' : 'secondary'}
            style={{ padding: '8px 12px', fontSize: 13 }}
            onClick={() => {
              if (!rodando) setNota(n)
            }}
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
        fullscreen={full}
        onCloseFullscreen={() => setFull(false)}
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
