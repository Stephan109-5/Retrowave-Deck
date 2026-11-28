import { useEffect, useId, useRef } from 'react'
import { deckAudio } from '../audio/engine'

const CX = 120
const CY = 126

const TICKS = [
  { angle: -52, label: '-20' },
  { angle: -34, label: '-10' },
  { angle: -22, label: '-7' },
  { angle: -12, label: '-5' },
  { angle: -2, label: '-3' },
  { angle: 8, label: '-1' },
  { angle: 18, label: '0' },
  { angle: 28, label: '+1' },
  { angle: 38, label: '+2' },
  { angle: 48, label: '+3' },
]

const polar = (angle: number, radius: number) => {
  const rad = (angle * Math.PI) / 180
  return { x: CX + Math.sin(rad) * radius, y: CY - Math.cos(rad) * radius }
}

function Meter({ side, active }: { side: 'L' | 'R'; active: boolean }) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const needle = useRef<SVGGElement>(null)
  const led = useRef<SVGCircleElement>(null)
  const value = useRef(0)
  const peak = useRef(0)

  useEffect(() => {
    let raf = 0
    let last = performance.now()

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const levels = deckAudio.read()
      const raw =
        side === 'L'
          ? levels.bass * 0.55 + levels.level * 0.8
          : levels.mid * 0.4 + levels.treble * 0.3 + levels.level * 0.65
      const target = active ? Math.min(1, raw * 0.82) : 0
      const ease = 1 - Math.exp(-dt * (target > value.current ? 16 : 4.5))
      value.current += (target - value.current) * ease

      const swing = Math.pow(Math.max(0, Math.min(1, value.current)), 0.72)
      const angle = -52 + swing * 100
      needle.current?.setAttribute('transform', `rotate(${angle.toFixed(2)} ${CX} ${CY})`)

      peak.current = Math.max(value.current, peak.current - dt * 0.6)
      if (led.current) led.current.style.opacity = peak.current > 0.8 ? '1' : '0.14'

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active, side])

  const zoneStart = polar(34, 86)
  const zoneEnd = polar(52, 86)
  const glassClip = `clip-${uid}`

  return (
    <svg className="meter" viewBox="0 0 240 140" role="img" aria-label={`${side} channel VU meter`}>
      <defs>
        <linearGradient id={`face-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6eedb" />
          <stop offset="0.65" stopColor="#e9ddc4" />
          <stop offset="1" stopColor="#d6c7a8" />
        </linearGradient>
        <linearGradient id={`bezel-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3c3831" />
          <stop offset="1" stopColor="#141210" />
        </linearGradient>
        <clipPath id={glassClip}>
          <rect x="7" y="7" width="226" height="124" rx="5" />
        </clipPath>
      </defs>

      <rect x="2" y="2" width="236" height="136" rx="8" fill={`url(#bezel-${uid})`} />
      <rect x="7" y="7" width="226" height="124" rx="5" fill={`url(#face-${uid})`} />

      <g clipPath={`url(#${glassClip})`}>
        <path d="M7 7H150L58 131H7Z" fill="#ffffff" opacity="0.16" />
        <path d="M7 7H88L40 131H7Z" fill="#ffffff" opacity="0.1" />
      </g>

      <path
        d={`M ${zoneStart.x} ${zoneStart.y} A 86 86 0 0 1 ${zoneEnd.x} ${zoneEnd.y}`}
        fill="none"
        stroke="#b83a2b"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.9"
      />

      {TICKS.map(({ angle, label }) => {
        const inner = polar(angle, 80)
        const outer = polar(angle, 90)
        const text = polar(angle, 68)
        return (
          <g key={angle}>
            <line
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="#2b261f"
              strokeWidth="1.3"
            />
            <text
              x={text.x}
              y={text.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="meter__scale"
            >
              {label}
            </text>
          </g>
        )
      })}

      <text x="30" y="116" className="meter__brand">
        VU
      </text>
      <text x="208" y="116" textAnchor="end" className="meter__side">
        {side}
      </text>

      <g ref={needle} transform={`rotate(-52 ${CX} ${CY})`}>
        <line
          x1={CX}
          y1={CY}
          x2={CX}
          y2="52"
          stroke="#221e19"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <line
          x1={CX}
          y1="52"
          x2={CX}
          y2="34"
          stroke="#bf3a2c"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>

      <circle cx={CX} cy={CY} r="7.5" fill="#2c2721" />
      <circle cx={CX} cy={CY} r="3" fill="#9d9385" />
      <circle ref={led} cx="210" cy="22" r="3.4" fill="#ff4a35" opacity="0.14" />
      <rect x="2" y="2" width="236" height="136" rx="8" fill="none" stroke="#000" strokeOpacity="0.5" />
    </svg>
  )
}

export function VUMeters({ active }: { active: boolean }) {
  return (
    <div className="vu">
      <Meter side="L" active={active} />
      <Meter side="R" active={active} />
    </div>
  )
}
