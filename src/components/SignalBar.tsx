import { useEffect, useRef } from 'react'
import { deckAudio } from '../audio/engine'

const SEGMENTS = 14

export function SignalBar() {
  const bars = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    let raf = 0
    let level = 0
    const loop = () => {
      const levels = deckAudio.read()
      const target = Math.max(levels.level, levels.bass * 0.8)
      level += (target - level) * (target > level ? 0.5 : 0.1)
      for (let i = 0; i < SEGMENTS; i++) {
        const bar = bars.current[i]
        if (!bar) continue
        bar.style.opacity = level > (i + 0.5) / SEGMENTS ? '1' : '0.14'
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="signal" aria-hidden="true">
      <span className="signal__label">SIGNAL</span>
      <span className="signal__bars">
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              bars.current[i] = el
            }}
          />
        ))}
      </span>
    </div>
  )
}
