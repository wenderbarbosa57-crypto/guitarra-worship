// src/components/Fretboard.tsx
import { noteMidi, midiToName, playNote } from '../audio'

interface Props {
  highlightNote?: string | null
  onCellClick?: (stringIndex: number, fret: number) => void
}

const STRINGS = 6
const FRETS = 12
const OPEN = [40, 45, 50, 55, 59, 64] // 6ª até 1ª corda

export function Fretboard({ highlightNote, onCellClick }: Props) {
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

  return (
    <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', minWidth: 600, display: 'block' }}
      >
        {/* fundo do braço */}
        <rect
          x={padLeft}
          y={padTop - 10}
          width={width - padLeft - padRight}
          height={height - padTop - padBottom + 20}
          fill="#0f172a"
          stroke="#334155"
          strokeWidth={1}
        />

        {/* casas (trastes) */}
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

        {/* números das casas */}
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

        {/* inlays (bolinhas) */}
        {[3, 5, 7, 9].map(n => (
          <circle
            key={`inlay-${n}`}
            cx={padLeft + (n - 0.5) * fretWidth}
            cy={height / 2}
            r={5}
            fill="#475569"
          />
        ))}
        {/* inlay duplo da casa 12 */}
        <circle cx={padLeft + 11.5 * fretWidth} cy={height / 2 - 25} r={5} fill="#475569" />
        <circle cx={padLeft + 11.5 * fretWidth} cy={height / 2 + 25} r={5} fill="#475569" />

        {/* cordas */}
        {Array.from({ length: STRINGS }).map((_, idx) => {
          // idx 0 = corda 6 (grave, em cima ou embaixo? Vamos deixar 6ª em cima para leitura)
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

        {/* zonas clicáveis e notas destacadas */}
        {Array.from({ length: STRINGS }).map((_, sIdx) => {
          const y = padTop + sIdx * stringGap
          return Array.from({ length: FRETS }).map((_, fIdx) => {
            const fret = fIdx + 1
            const cx = padLeft + (fret - 0.5) * fretWidth
            const midi = OPEN[sIdx] + fret
            const name = midiToName(midi)
            const isMatch = highlightNote && name === highlightNote

            return (
              <g key={`${sIdx}-${fret}`}>
                <rect
                  x={padLeft + fIdx * fretWidth}
                  y={y - stringGap / 2}
                  width={fretWidth}
                  height={stringGap}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleClick(sIdx, fret)}
                />
                {isMatch && (
                  <>
                    <circle cx={cx} cy={y} r={10} fill="#e94560" />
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
              </g>
            )
          })
        })}
      </svg>
    </div>
  )
}

export { OPEN as OPEN_NOTES }
