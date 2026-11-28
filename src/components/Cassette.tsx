import { useEffect, useRef } from 'react'
import { clamp } from '../lib/format'

interface CassetteProps {
  title: string
  artist: string
  position: string
  duration: string
  progress: number
  playing: boolean
  powered: boolean
}

function Screw({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="4.4" fill="#0b0a09" />
      <circle r="3.5" fill="#6d655a" />
      <circle r="3.1" fill="#4a443c" />
      <line x1="-2.2" y1="0" x2="2.2" y2="0" stroke="#121110" strokeWidth="1" transform="rotate(26)" />
    </g>
  )
}

export function Cassette({
  title,
  artist,
  position,
  duration,
  progress,
  playing,
  powered,
}: CassetteProps) {
  const hubLeft = useRef<SVGGElement>(null)
  const hubRight = useRef<SVGGElement>(null)
  const packLeft = useRef<SVGCircleElement>(null)
  const packRight = useRef<SVGCircleElement>(null)
  const playingRef = useRef(playing)
  const progressRef = useRef(progress)
  const poweredRef = useRef(powered)

  playingRef.current = playing && powered
  progressRef.current = progress
  poweredRef.current = powered

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let angleLeft = 0
    let angleRight = 0

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const p = clamp(progressRef.current)
      const radiusLeft = 33 - 15 * p
      const radiusRight = 18 + 15 * p

      if (playingRef.current) {
        angleLeft += dt * 260 * (26 / radiusLeft)
        angleRight += dt * 260 * (26 / radiusRight)
      }

      hubLeft.current?.setAttribute('transform', `rotate(${angleLeft.toFixed(2)} 118 158)`)
      hubRight.current?.setAttribute('transform', `rotate(${angleRight.toFixed(2)} 242 158)`)
      packLeft.current?.setAttribute('r', radiusLeft.toFixed(2))
      packRight.current?.setAttribute('r', radiusRight.toFixed(2))
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className={`cassette ${powered ? '' : 'is-dim'}`}>
      <svg viewBox="0 0 360 220" role="img" aria-label="Cassette tape">
        <defs>
          <linearGradient id="shellGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#45413b" />
            <stop offset="0.4" stopColor="#2a2724" />
            <stop offset="1" stopColor="#151312" />
          </linearGradient>
          <linearGradient id="labelGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e9d3" />
            <stop offset="1" stopColor="#ddceb0" />
          </linearGradient>
          <radialGradient id="windowGrad" cx="0.5" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#1c1510" />
            <stop offset="1" stopColor="#0a0806" />
          </radialGradient>
          <linearGradient id="hubGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f1e7d2" />
            <stop offset="1" stopColor="#b9aa8d" />
          </linearGradient>
          <linearGradient id="tapeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3a2417" />
            <stop offset="1" stopColor="#1d110a" />
          </linearGradient>
        </defs>

        <rect x="4" y="4" width="352" height="212" rx="14" fill="url(#shellGrad)" />
        <rect
          x="8.5"
          y="8.5"
          width="343"
          height="203"
          rx="11"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.13"
        />

        <rect x="20" y="18" width="320" height="84" rx="4" fill="url(#labelGrad)" stroke="#b3a487" />
        <rect x="20" y="18" width="320" height="6" rx="2" fill="#ff3f6f" opacity="0.9" />
        <line x1="26" y1="46" x2="334" y2="46" stroke="#b7a98c" strokeWidth="0.8" opacity="0.7" />

        <path d="M122 216 l12 -17 h92 l12 17 z" fill="#0f0e0c" />
        <path d="M124 215 l11 -15 h90 l11 15" fill="none" stroke="#4b453d" strokeWidth="0.8" />

        <path
          d="M118 158 L86 196 H274 L242 158"
          fill="none"
          stroke="url(#tapeGrad)"
          strokeWidth="2.6"
          opacity="0.95"
        />

        <circle cx="118" cy="158" r="41" fill="url(#windowGrad)" />
        <circle cx="242" cy="158" r="41" fill="url(#windowGrad)" />

        <circle ref={packLeft} cx="118" cy="158" r="33" fill="url(#tapeGrad)" stroke="#0a0603" />
        <circle ref={packRight} cx="242" cy="158" r="18" fill="url(#tapeGrad)" stroke="#0a0603" />

        <g ref={hubLeft}>
          <circle cx="118" cy="158" r="13" fill="url(#hubGrad)" stroke="#7f725d" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <rect
              key={a}
              x="115.4"
              y="147"
              width="5.2"
              height="8"
              rx="1"
              fill="#2a241c"
              transform={`rotate(${a} 118 158)`}
            />
          ))}
          <circle cx="118" cy="158" r="4.4" fill="#14110d" />
        </g>

        <g ref={hubRight}>
          <circle cx="242" cy="158" r="13" fill="url(#hubGrad)" stroke="#7f725d" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <rect
              key={a}
              x="239.4"
              y="147"
              width="5.2"
              height="8"
              rx="1"
              fill="#2a241c"
              transform={`rotate(${a} 242 158)`}
            />
          ))}
          <circle cx="242" cy="158" r="4.4" fill="#14110d" />
        </g>

        <circle cx="118" cy="158" r="41" fill="none" stroke="#5a5147" strokeWidth="1.4" />
        <circle cx="242" cy="158" r="41" fill="none" stroke="#5a5147" strokeWidth="1.4" />
        <path d="M85 137 A 41 41 0 0 1 106 121" fill="none" stroke="#ffffff" strokeOpacity="0.2" />
        <path d="M209 137 A 41 41 0 0 1 230 121" fill="none" stroke="#ffffff" strokeOpacity="0.2" />

        <circle cx="86" cy="196" r="4.6" fill="#cdbfa2" stroke="#6c6152" />
        <circle cx="274" cy="196" r="4.6" fill="#cdbfa2" stroke="#6c6152" />

        <text x="30" y="206" className="cassette__etch">
          TYPE II
        </text>
        <text x="330" y="206" textAnchor="end" className="cassette__etch">
          HIGH BIAS 60
        </text>

        <Screw x={18} y={18} />
        <Screw x={342} y={18} />
        <Screw x={18} y={202} />
        <Screw x={342} y={202} />
      </svg>

      <div className="cassette__label">
        <div className="cassette__label-top">
          <span className="cassette__side">{position}</span>
          <span className="cassette__time">{duration}</span>
        </div>
        <p className="cassette__title">{title}</p>
        <p className="cassette__artist">{artist}</p>
      </div>

      <span className={`cassette__lamp ${powered ? 'is-on' : ''}`} aria-hidden="true" />
    </div>
  )
}
