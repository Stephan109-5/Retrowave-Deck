import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { formatTime } from '../lib/format'

interface SeekBarProps {
  value: number
  max: number
  disabled?: boolean
  onSeek: (seconds: number) => void
}

export function SeekBar({ value, max, disabled, onSeek }: SeekBarProps) {
  const rail = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const [active, setActive] = useState(false)
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0

  const seekTo = (clientX: number) => {
    const el = rail.current
    if (!el || max <= 0) return
    const rect = el.getBoundingClientRect()
    const position = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    onSeek(position * max)
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragging.current = true
    setActive(true)
    seekTo(event.clientX)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    seekTo(event.clientX)
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    dragging.current = false
    setActive(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const step = event.shiftKey ? 15 : 5
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      onSeek(Math.min(max, value + step))
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      onSeek(Math.max(0, value - step))
    } else if (event.key === 'Home') {
      event.preventDefault()
      onSeek(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      onSeek(max)
    }
  }

  return (
    <div
      ref={rail}
      className={`seek ${active ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}`}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Playback position"
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
      aria-valuetext={`${formatTime(value)} of ${formatTime(max)}`}
      aria-disabled={disabled || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <div className="seek__rail">
        <div className="seek__fill" style={{ width: `${ratio * 100}%` }} />
        <div className="seek__ticks" aria-hidden="true" />
      </div>
      <div className="seek__thumb" style={{ left: `${ratio * 100}%` }} aria-hidden="true">
        <span />
      </div>
    </div>
  )
}
