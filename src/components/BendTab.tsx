// src/components/BendTab.tsx
import { useState } from 'react'
import { midiToFreq } from '../audio'

function playTone(freq: number, duration = 0.8) {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, ctx.currentTime)
  gain.gain.setValueAtTime(0.3, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

export function BendTab() {
  const [tipo, setTipo] = useState<'semitom' | 'tom'>('tom')

  function tocarSequencia() {
    // exemplo: bend na 3ª corda casa 7 (D → E no tom, D → D# no semitom)
    const base = 62 // D4 (3ª corda casa 7)
    const alvo = tipo === 'tom' ? base + 2 : base + 1

    playTone(midiToFreq(base), 0.6)
    setTimeout(() => playTone(midiToFreq(alvo), 0.6), 700)
  }

  return (
    <div>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Bend Trainer</h2>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
        Toque um bend de {tipo === 'tom' ? 'tom (2 casas)' : 'semitom (1 casa)'} na 3ª corda, casa 7.
        O app toca a nota base e a nota alvo para você afinar no ouvido.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button
          className={tipo === 'semitom' ? '' : 'secondary'}
          onClick={() => setTipo('semitom')}
          style={{ padding: '8px 14px', fontSize: 13 }}
        >
          Semitom
        </button>
        <button
          className={tipo === 'tom' ? '' : 'secondary'}
          onClick={() => setTipo('tom')}
          style={{ padding: '8px 14px', fontSize: 13 }}
        >
          Tom
        </button>
      </div>

      <button onClick={tocarSequencia} style={{ marginBottom: 16 }}>
        Ouvir nota base + alvo
      </button>

      <div
        style={{
          background: '#16213e',
          padding: 16,
          borderRadius: 8,
          fontSize: 14,
          lineHeight: 1.8,
        }}
      >
        <strong>Dica de bend:</strong>
        <ul style={{ marginTop: 8, paddingLeft: 20 }}>
          <li>Use 3 dedos (médio, anelar e mindinho) para empurrar a corda.</li>
          <li>O polegar apoia no braço como alavanca.</li>
          <li>Confira a afinação com o ouvido ou com o afinador da pedaleira.</li>
          <li>Na guitarra, o bend mais comum é o de tom (2 casas) na 3ª corda.</li>
        </ul>
      </div>
    </div>
  )
}
