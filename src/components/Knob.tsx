import { useEffect, useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { clamp } from '../lib/format'

interface KnobProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

const TICKS = Array.from({ length: 11 }, (_, i) => i)

export function Knob({ value, onChange, disabled }: KnobProps) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; value: number } | null>(null)
  const angle = -135 + value * 270

  useEffect(() => {
    const el = ref.current
    if (!el || disabled) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      onChange(clamp(value + (event.deltaY < 0 ? 0.04 : -0.04)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [disabled, onChange, value])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { y: event.clientY, value }
    event.currentTarget.focus()
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const delta = (drag.current.y - event.clientY) / 150
    onChange(clamp(drag.current.value + delta))
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
      event.preventDefault()
      onChange(clamp(value + 0.05))
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      event.preventDefault()
      onChange(clamp(value - 0.05))
    } else if (event.key === 'Home') {
      event.preventDefault()
      onChange(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      onChange(1)
    }
  }

  return (
    <div
      ref={ref}
      className={`knob ${disabled ? 'is-disabled' : ''}`}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Volume"
      aria-valuemin={0}
      aria-valuemax={10}
      aria-valuenow={Math.round(value * 10)}
      aria-valuetext={`${Math.round(value * 10)} of 10`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
    >
      <span className="knob__ticks" aria-hidden="true">
        {TICKS.map((tick) => (
          <i
            key={tick}
            className={tick <= Math.round(value * 10) ? 'is-lit' : ''}
            style={{ transform: `rotate(${-135 + tick * 27}deg) translateY(-52px)` }}
          />
        ))}
      </span>
      <span className="knob__skirt" aria-hidden="true" />
      <span className="knob__body" aria-hidden="true">
        <span className="knob__face">
          <span className="knob__notch" style={{ transform: `rotate(${angle}deg)` }} />
        </span>
      </span>
    </div>
  )
}
