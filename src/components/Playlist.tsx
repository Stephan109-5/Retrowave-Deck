import type { Track } from '../player/usePlayer'
import { formatTime, tapeIndex } from '../lib/format'
import { PlusIcon, TrashIcon } from './Icons'

interface PlaylistProps {
  tracks: Track[]
  index: number
  playing: boolean
  onSelect: (index: number) => void
  onRemove: (id: string) => void
  onLoad: () => void
}

export function Playlist({ tracks, index, playing, onSelect, onRemove, onLoad }: PlaylistProps) {
  const total = tracks.reduce((sum, track) => sum + (track.duration ?? 0), 0)

  return (
    <section className="index" aria-label="Tape index">
      <header className="index__head">
        <div className="index__titles">
          <h2 className="index__title">Tape index</h2>
          <p className="index__sub">
            {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
            {total > 0 ? ` / ${formatTime(total)}` : ''} / sides A–B
          </p>
        </div>
        <button type="button" className="load" onClick={onLoad}>
          <PlusIcon />
          Load tapes
        </button>
      </header>

      <div className="index__list">
        {tracks.length === 0 && (
          <div className="row row--empty">
            <span className="row__no">--</span>
            <span className="row__title">The deck is empty. Load an MP3 to record a tape.</span>
          </div>
        )}

        {tracks.map((track, i) => {
          const current = i === index
          return (
            <div key={track.id} className={`row ${current ? 'is-active' : ''}`}>
              <button
                type="button"
                className="row__main"
                onClick={() => onSelect(i)}
                aria-current={current ? 'true' : undefined}
              >
                <span className="sr-only">Play </span>
                <span className="row__no">{tapeIndex(i)}</span>
                <span className="row__title">{track.title}</span>
                <span className="row__artist">{track.artist}</span>
                <span className="row__dur">{track.duration ? formatTime(track.duration) : '--:--'}</span>
                <span className="row__eq" aria-hidden="true">
                  {current && playing ? (
                    <span className="eq">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : current ? (
                    <span className="row__pause" />
                  ) : null}
                </span>
              </button>
              {track.local && (
                <button
                  type="button"
                  className="row__del"
                  onClick={() => onRemove(track.id)}
                  aria-label={`Remove ${track.title}`}
                  title="Remove from index"
                >
                  <TrashIcon />
                </button>
              )}
            </div>
          )
        })}

        <button type="button" className="row row--drop" onClick={onLoad}>
          <span className="row__no">+</span>
          <span className="row__title">Drop MP3s on the deck to add a tape</span>
        </button>
      </div>
    </section>
  )
}
