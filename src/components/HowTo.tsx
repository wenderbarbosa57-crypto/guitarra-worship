// src/components/HowTo.tsx
import { useState } from 'react'

export function HowTo({ passos }: { passos: string[] }) {
  const [aberto, setAberto] = useState(false)

  return (
    <div
      style={{
        background: '#16213e',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        fontSize: 13,
        lineHeight: 1.6,
        border: '1px solid #1f2a4a',
      }}
    >
      <button
        className="ghost"
        onClick={() => setAberto(v => !v)}
        style={{
          color: '#e94560',
          padding: 0,
          fontSize: 13,
          fontWeight: 700,
          boxShadow: 'none',
        }}
      >
        {aberto ? '▾ Como fazer' : '▸ Como fazer'}
      </button>
      {aberto && (
        <ol style={{ marginTop: 10, paddingLeft: 20, color: '#cbd5e1' }}>
          {passos.map((p, i) => (
            <li key={i} style={{ marginBottom: 4 }}>
              {p}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
