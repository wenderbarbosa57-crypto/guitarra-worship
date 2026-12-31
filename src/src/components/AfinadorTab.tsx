// src/components/AfinadorTab.tsx
import { useRef, useState } from 'react'
import { detectPitch, freqToPitch, type PitchResult } from '../tuner'

export function AfinadorTab() {
  const [ligado, setLigado] = useState(false)
  const [pitch, setPitch] = useState<PitchResult | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const rafRef = useRef<number | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)

  async function ligar() {
    setErro(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
      streamRef.current = stream

      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      ctxRef.current = ctx
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)

      const buf = new Float32Array(analyser.fftSize)

      const loop = () => {
        analyser.getFloatTimeDomainData(buf)
        const freq = detectPitch(buf, ctx.sampleRate)
        if (freq) {
          const p = freqToPitch(freq)
          if (p) setPitch(p)
        }
        rafRef.current = requestAnimationFrame(loop)
      }
      loop()
      setLigado(true)
    } catch (e: any) {
      setErro('Não foi possível acessar o microfone. Verifique a permissão do navegador.')
    }
  }

  function desligar() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
    if (ctxRef.current) ctxRef.current.close()
    streamRef.current = null
    ctxRef.current = null
    rafRef.current = null
    setLigado(false)
    setPitch(null)
  }

  const cor = pitch
    ? pitch.afinado
      ? '#22c55e'
      : Math.abs(pitch.cents) < 20
      ? '#f59e0b'
      : '#ef4444'
    : '#64748b'

  const desvioPercent = pitch ? (pitch.cents + 50) / 100 : 0.5

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Afinador</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Use o microfone do celular para detectar a nota. Toque uma corda ou faça um bend e veja se fica afinado.
      </p>

      {!ligado ? (
        <button onClick={ligar}>Ligar microfone</button>
      ) : (
        <button onClick={desligar} className="secondary">
          Desligar
        </button>
      )}

      {erro && <p style={{ color: '#ef4444', marginTop: 12, fontSize: 13 }}>{erro}</p>}

      <div
        style={{
          background: '#16213e',
          borderRadius: 14,
          padding: 24,
          marginTop: 20,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700, color: cor, lineHeight: 1 }}>
          {pitch ? `${pitch.nota}${pitch.oitava}` : '—'}
        </div>
        <div style={{ fontSize: 14, color: '#94a3b8', marginTop: 6 }}>
          {pitch ? `${pitch.freq.toFixed(1)} Hz` : 'Toque uma corda'}
        </div>

        <div
          style={{
            position: 'relative',
            height: 12,
            background: '#0f172a',
            borderRadius: 6,
            marginTop: 20,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: `${desvioPercent * 100}%`,
              top: -4,
              width: 20,
              height: 20,
              background: cor,
              borderRadius: '50%',
              transform: 'translateX(-50%)',
              transition: 'left 0.08s',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 6 }}>
          <span>-50¢</span>
          <span>0</span>
          <span>+50¢</span>
        </div>

        {pitch && (
          <div style={{ marginTop: 12, fontSize: 13, color: cor }}>
            {pitch.afinado
              ? '✓ Afinado'
              : pitch.cents > 0
              ? `Agudo em ${pitch.cents} cents — relaxe a corda ou faça o bend subir menos`
              : `Grave em ${Math.abs(pitch.cents)} cents — aperte mais ou faça o bend subir mais`}
          </div>
        )}
      </div>
    </div>
  )
}
