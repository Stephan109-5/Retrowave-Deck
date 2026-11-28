import { PowerIcon } from './Icons'

export function PowerSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className={`power ${on ? 'is-on' : ''}`}
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? 'Power off (PWR)' : 'Power on (PWR)'}
    >
      <span className="power__led" aria-hidden="true" />
      <span className="power__rocker" aria-hidden="true">
        <span className="power__cap">
          <PowerIcon />
        </span>
      </span>
      <span className="power__text">PWR</span>
    </button>
  )
}
