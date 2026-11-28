import { formatTime } from '../lib/format'
import type { Track } from '../player/usePlayer'
import { Scene } from '../scene/Scene'

interface ScreenProps {
  playing: boolean
  powered: boolean
  track?: Track
  index: number
  total: number
  time: number
  duration: number
}

export function Screen({ playing, powered, track, index, total, time, duration }: ScreenProps) {
  return (
    <div className={`screen ${powered ? 'is-on' : 'is-off'}`}>
      <div className="screen__bezel">
        <div className="screen__stage">
          <div className="screen__scene">
            <Scene playing={playing && powered} />
          </div>

          <div className="hud" aria-hidden={!powered}>
            <div className="hud__top">
              <span className="hud__tag">CH 01</span>
              <span className="hud__tag hud__tag--dim">
                TRK {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
              </span>
              <span className={`hud__state ${playing ? 'is-live' : ''}`}>
                <i />
                {playing ? 'PLAY' : 'PAUSE'}
              </span>
            </div>

            <div className="hud__bottom">
              <div className="hud__meta">
                <p className="hud__title">{track?.title ?? 'No tape loaded'}</p>
                <p className="hud__artist">{track?.artist ?? 'Drop an MP3 to begin'}</p>
              </div>
              <div className="hud__clock">
                <span className="hud__time">{formatTime(time)}</span>
                <span className="hud__total">/ {formatTime(duration)}</span>
              </div>
            </div>
          </div>

          <div className="screen__scanlines" aria-hidden="true" />
          <div className="screen__vignette" aria-hidden="true" />
          <div className="screen__glass" aria-hidden="true" />
          <div className="screen__sweep" aria-hidden="true" />

          <div className="screen__boot" key={powered ? 'on' : 'off'} aria-hidden="true">
            <p className="boot__brand">RD-86</p>
            <p className="boot__line">TIME DOMAIN ANALYZER</p>
            <p className="boot__ok">SELF TEST ... OK</p>
          </div>
        </div>

        <div className="screen__standby" aria-hidden="true">
          <span className="screen__standby-led" />
          STANDBY
        </div>
      </div>

      <div className="screen__chin" aria-hidden="true">
        <span className="chin__brand">RD-86</span>
        <span className="chin__label">TIME DOMAIN DISPLAY</span>
        <span className="chin__dot" />
      </div>
    </div>
  )
}
