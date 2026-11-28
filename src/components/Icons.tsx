import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M7 4.5 19.5 12 7 19.5Z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function PauseIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function StopIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="6.5" y="6.5" width="11" height="11" rx="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function RewindIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M11 6 3.5 12 11 18Z" fill="currentColor" stroke="none" />
      <path d="M20.5 6 13 12l7.5 6Z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ForwardIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M13 6 20.5 12 13 18Z" fill="currentColor" stroke="none" />
      <path d="M3.5 6 11 12l-7.5 6Z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ShuffleIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 6h3.2c1.4 0 2.7.7 3.5 1.8L15 18h4" />
      <path d="M3 18h3.2c1.4 0 2.7-.7 3.5-1.8l1-1.4" />
      <path d="M13.6 8.2 15 6h4" />
      <path d="m16.5 3.5 3 2.5-3 2.5" />
      <path d="m16.5 15 3 2.5-3 2.5" />
    </svg>
  )
}

export function RepeatIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M17 3.5 20.5 7 17 10.5" />
      <path d="M20.5 7H7.5A4.5 4.5 0 0 0 3 11.5v.5" />
      <path d="M7 20.5 3.5 17 7 13.5" />
      <path d="M3.5 17h13a4.5 4.5 0 0 0 4.5-4.5V12" />
    </svg>
  )
}

export function RepeatOneIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M17 3.5 20.5 7 17 10.5" />
      <path d="M20.5 7H7.5A4.5 4.5 0 0 0 3 11.5v.5" />
      <path d="M7 20.5 3.5 17 7 13.5" />
      <path d="M3.5 17h13a4.5 4.5 0 0 0 4.5-4.5V12" />
      <path d="M11.2 10.4 12.6 9.6v5" strokeWidth={1.7} />
    </svg>
  )
}

export function VolumeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4Z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.3 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  )
}

export function MuteIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4Z" fill="currentColor" stroke="none" />
      <path d="m16 9.5 5 5" />
      <path d="m21 9.5-5 5" />
    </svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.5 7h15" />
      <path d="M9 7V4.8h6V7" />
      <path d="m6.5 7 .8 12.2h9.4L17.5 7" />
      <path d="M10.2 10.5v5.5M13.8 10.5v5.5" />
    </svg>
  )
}

export function PowerIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5v8" />
      <path d="M6.6 6.4a7.5 7.5 0 1 0 10.8 0" />
    </svg>
  )
}
