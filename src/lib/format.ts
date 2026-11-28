export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  const total = Math.floor(seconds)
  const s = total % 60
  const m = Math.floor(total / 60) % 60
  const h = Math.floor(total / 3600)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function tapeIndex(index: number): string {
  const side = index < 6 ? 'A' : 'B'
  return `${side}${(index % 6) + 1}`
}

export function clamp(value: number, min = 0, max = 1): number {
  return value < min ? min : value > max ? max : value
}
