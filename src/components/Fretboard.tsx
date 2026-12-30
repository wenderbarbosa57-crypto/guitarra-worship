import { useEffect, useRef } from 'react'
import { Fretboard as FretzeeFretboard } from 'fretzee'

export function Fretboard() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const fretboard = new FretzeeFretboard({
      stringCount: 6,
      fretCount: 12,
      orientation: 'horizontal',
      showInlays: true
    })

    const svg = fretboard.render()
    containerRef.current.innerHTML = ''
    containerRef.current.appendChild(svg)
  }, [])

  return (
    <div
      ref={containerRef}
      style={{
        background: '#16213e',
        borderRadius: 12,
        padding: 16,
        overflowX: 'auto'
      }}
    />
  )
}
