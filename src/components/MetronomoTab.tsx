// src/components/MetronomoTab.tsx
import { useRef, useState } from 'react'

export function MetronomoTab() {
  const [bpm, setBpm] = useState(80)
  const [rodando, setRodando] = useState(false)
  const [batida, setBatida] = useState(0)

  const ctxRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<number | null>(null)
  const beatRef = useRef(0)

  function click(ctx: AudioContext, time: number, acento: boolean) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = acento ? 1400 : 900
    gain.gain.setValueAtTime(0.35, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(time)
    osc.stop(time + 0.05)
  }

  function start() {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    ctxRef.current = ctx
    setRodando(true)

    const interval = 60 / bpm
    const startTime = ctx.currentTime + 0.1

    const tick = () => {
      if (!ctxRef.current) return
      const beat = beatRef.current
      click(ctx, startTime + beat * interval, beat % 4 === 0)
      setBatida(beat % 4)
      beatRef.current++
      timerRef.current = window.setTimeout(tick, interval * 1000)
    }
    tick()
  }

  function stop() {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (ctxRef.current) ctxRef.current.close()
    ctxRef.current = null
    beatRef.current = 0
    setRodando(false)
    setBatida(0)
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Metrônomo</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Clique com acento no 1º tempo de cada compasso (4/4). Use para treinar bends, legato e levadas.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <button onClick={rodando ? stop : start}>{rodando ? 'Parar' : 'Iniciar'}</button>
        <label style={{ fontSize: 13 }}>
          BPM: {bpm}
          <input
            type="range"
            min={60}
            max={200}
            value={bpm}
            onChange={e => setBpm(Number(e.target.value))}
            style={{ marginLeft: 8, width: 160 }}
          />
        </label>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: batida === i && rodando ? '#e94560' : '#16213e',
              transition: 'background 0.1s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              color: '#eaeaea',
            }}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  )
}
