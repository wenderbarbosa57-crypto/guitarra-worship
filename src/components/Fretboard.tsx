// src/components/Fretboard.tsx
import { useState } from 'react'
import { noteMidi, midiToName, playNote } from '../audio'

interface Highlight {
  stringIndex: number
  fret: number
  color?: string
  label?: string
}

interface Props {
  highlightNote?: string | null
  highlights?: Highlight[]
  onCellClick?: (stringIndex: number, fret: number) => void
}

const STRINGS = 6
const FRETS = 12
const OPEN = [40, 45, 50, 55, 59, 64]

export function Fretboard({ highlightNote, highlights = [], onCellClick }: Props) {
  const [fullscreen, setFullscreen] = useState(false)

  const width = 760
  const height = 260
  const padLeft = 40
  const padRight = 20
  const padTop = 30
  const padBottom = 30

  const fretWidth = (width - padLeft - padRight) / FRETS
  const stringGap = (height - padTop - padBottom) / (STRINGS - 1)

  const handleClick = (stringIndex: number, fret: number) => {
    playNote(stringIndex, fret)
    onCellClick?.(stringIndex, fret)
  }

  const highlightMap = new Map<string, Highlight>()
  highlights.forEach(h => highlightMap.set(`${h.stringIndex}-${h.fret}`, h))

  const renderSvg = () => (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{
        width: '100%',
        minWidth: 600,
        display: 'block',
        touchAction: 'manipulation',
      }}
    >
      <rect
        x={padLeft}
        y={padTop - 10}
        width={width - padLeft - padRight}
        height={height - padTop - padBottom + 20}
        fill="#0f172a"
        stroke="#334155"
        strokeWidth={1}
      />

      {Array.from({ length: FRETS }).map((_, i) => {
        const x = padLeft + (i + 1) * fretWidth
        return (
          <line
            key={`fret-${i}`}
            x1={x}
            y1={padTop - 10}
            x2={x}
            y2={height - padBottom + 10}
            stroke="#64748b"
            strokeWidth={i === 0 ? 4 : 2}
          />
        )
      })}

      {[3, 5, 7, 9, 12].map(n => (
        <text
          key={`num-${n}`}
          x={padLeft + (n - 0.5) * fretWidth}
          y={height - 8}
          fill="#94a3b8"
          fontSize={12}
          textAnchor="middle"
        >
          {n}
        </text>
      ))}

      {[3, 5, 7, 9].map(n => (
        <circle
          key={`inlay-${n}`}
          cx={padLeft + (n - 0.5) * fretWidth}
          cy={height / 2}
          r={5}
          fill="#475569"
        />
      ))}
      <circle cx={padLeft + 11.5 * fretWidth} cy={height / 2 - 25} r={5} fill="#475569" />
      <circle cx={padLeft + 11.5 * fretWidth} cy={height / 2 + 25} r={5} fill="#475569" />

      {Array.from({ length: STRINGS }).map((_, idx) => {
        const y = padTop + idx * stringGap
        const thickness = 3 - idx * 0.35
        return (
          <line
            key={`str-${idx}`}
            x1={padLeft}
            y1={y}
            x2={width - padRight}
            y2={y}
            stroke="#cbd5e1"
            strokeWidth={thickness}
          />
        )
      })}

      {Array.from({ length: STRINGS }).map((_, sIdx) => {
        const y = padTop + sIdx * stringGap
        return Array.from({ length: FRETS }).map((_, fIdx) => {
          const fret = fIdx + 1
          const cx = padLeft + (fret - 0.5) * fretWidth
          const midi = OPEN[sIdx] + fret
          const name = midiToName(midi)
          const isNoteMatch = highlightNote && name === highlightNote
          const custom = highlightMap.get(`${sIdx}-${fret}`)

          return (
            <g key={`${sIdx}-${fret}`}>
              <circle
                cx={cx}
                cy={y}
                r={Math.min(fretWidth, stringGap) / 2}
                fill="transparent"
                style={{ cursor: 'pointer', touchAction: 'none' }}
                onPointerDown={e => {
                  e.preventDefault()
                  handleClick(sIdx, fret)
                }}
              />
              {isNoteMatch && (
                <>
                  <circle cx={cx} cy={y} r={10} fill="#e94560" pointerEvents="none" />
                  <text
                    x={cx}
                    y={y + 4}
                    fill="#fff"
                    fontSize={10}
                    fontWeight={700}
                    textAnchor="middle"
                    style={{ pointerEvents: 'none' }}
                  >
                    {name}
                  </text>
                </>
              )}
              {custom && (
                <>
                  <circle
                    cx={cx}
                    cy={y}
                    r={11}
                    fill={custom.color || '#22c55e'}
                    pointerEvents="none"
                  />
                  {custom.label && (
                    <text
                      cx={cx}
                      x={cx}
                      y={y + 4}
                      fill="#fff"
                      fontSize={9}
                      fontWeight={700}
                      textAnchor="middle"
                      style={{ pointerEvents: 'none' }}
                    >
                      {custom.label}
                    </text>
                  )}
                </>
              )}
            </g>
          )
        })
      })}
    </svg>
  )

  return (
    <div className="fretboard-wrap" style={{ position: 'relative' }}>
      <button
        onClick={() => setFullscreen(true)}
        className="ghost"
        title="Tela cheia"
        style={{
          position: 'absolute',
          top: 4,
          right: 4,
          zIndex: 2,
          fontSize: 16,
          padding: '4px 8px',
          borderRadius: 8,
          background: 'rgba(15, 23, 42, 0.6)',
          color: '#cbd5e1',
        }}
      >
        ⛶
      </button>

      <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>{renderSvg()}</div>

      {fullscreen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#0b1020',
            zIndex: 100,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 14, color: '#94a3b8' }}>Braço em tela cheia</span>
            <button className="secondary" onClick={() => setFullscreen(false)}>
              Fechar
            </button>
          </div>
          <div style={{ flex: 1, overflow: 'auto', display: 'flex', alignItems: 'center' }}>
            <div style={{ width: '100%', minWidth: 900 }}>{renderSvg()}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export { OPEN as OPEN_NOTES }
