import type { RepeatMode } from '../player/usePlayer'
import {
  ForwardIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  RepeatOneIcon,
  RewindIcon,
  ShuffleIcon,
  StopIcon,
} from './Icons'

interface TransportProps {
  playing: boolean
  powered: boolean
  shuffle: boolean
  repeat: RepeatMode
  onPrev: () => void
  onToggle: () => void
  onNext: () => void
  onStop: () => void
  onShuffle: () => void
  onRepeat: () => void
}

export function Transport({
  playing,
  powered,
  shuffle,
  repeat,
  onPrev,
  onToggle,
  onNext,
  onStop,
  onShuffle,
  onRepeat,
}: TransportProps) {
  const repeatLabel = repeat === 'one' ? 'Repeat one' : repeat === 'all' ? 'Repeat all' : 'Repeat off'

  return (
    <div className="transport">
      <div className="keys">
        <button
          type="button"
          className="key key--side"
          onClick={onPrev}
          disabled={!powered}
          aria-label="Previous track"
        >
          <RewindIcon />
          <span className="key__label">PREV</span>
        </button>

        <button
          type="button"
          className={`key key--play ${playing ? 'is-playing' : ''}`}
          onClick={onToggle}
          disabled={!powered}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
          <span className="key__label">{playing ? 'PAUSE' : 'PLAY'}</span>
          <span className="key__led" aria-hidden="true" />
        </button>

        <button
          type="button"
          className="key key--side"
          onClick={onNext}
          disabled={!powered}
          aria-label="Next track"
        >
          <ForwardIcon />
          <span className="key__label">NEXT</span>
        </button>

        <button
          type="button"
          className="key key--stop"
          onClick={onStop}
          disabled={!powered}
          aria-label="Stop"
        >
          <StopIcon />
          <span className="key__label">STOP</span>
        </button>
      </div>

      <div className="modes">
        <button
          type="button"
          className={`mode ${shuffle ? 'is-on' : ''}`}
          onClick={onShuffle}
          disabled={!powered}
          aria-pressed={shuffle}
          aria-label={`Shuffle ${shuffle ? 'on' : 'off'}`}
        >
          <ShuffleIcon />
          <span>SHUFFLE</span>
        </button>
        <button
          type="button"
          className={`mode ${repeat !== 'off' ? 'is-on' : ''}`}
          onClick={onRepeat}
          disabled={!powered}
          aria-label={repeatLabel}
        >
          {repeat === 'one' ? <RepeatOneIcon /> : <RepeatIcon />}
          <span>{repeat === 'one' ? 'REPEAT 1' : repeat === 'all' ? 'REPEAT ALL' : 'REPEAT OFF'}</span>
        </button>
      </div>
    </div>
  )
}
