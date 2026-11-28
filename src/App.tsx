import { useCallback, useEffect, useRef, useState } from 'react'
import type { DragEvent as ReactDragEvent } from 'react'
import { Cassette } from './components/Cassette'
import { MuteIcon, VolumeIcon } from './components/Icons'
import { Knob } from './components/Knob'
import { Playlist } from './components/Playlist'
import { PowerSwitch } from './components/PowerSwitch'
import { Screen } from './components/Screen'
import { SeekBar } from './components/SeekBar'
import { SignalBar } from './components/SignalBar'
import { Transport } from './components/Transport'
import { VUMeters } from './components/VUMeters'
import { formatTime, tapeIndex } from './lib/format'
import { usePlayer } from './player/usePlayer'

export default function App() {
  const player = usePlayer()
  const [dragging, setDragging] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const toastTimer = useRef<number | undefined>(undefined)

  const announce = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3600)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  useEffect(() => {
    const prevent = (event: DragEvent) => event.preventDefault()
    window.addEventListener('dragover', prevent)
    window.addEventListener('drop', prevent)
    return () => {
      window.removeEventListener('dragover', prevent)
      window.removeEventListener('drop', prevent)
    }
  }, [])

  const handleFiles = useCallback(
    (files: FileList | File[] | null) => {
      if (!files || !files.length) return
      const added = player.addFiles(files)
      if (added > 0) {
        announce(`${added} ${added === 1 ? 'tape' : 'tapes'} added to the index.`)
      }
    },
    [announce, player],
  )

  const openPicker = () => fileInput.current?.click()

  const onDragEnter = (event: ReactDragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    dragDepth.current += 1
    setDragging(true)
  }

  const onDragOver = (event: ReactDragEvent<HTMLElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  const onDragLeave = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }

  const onDrop = (event: ReactDragEvent<HTMLElement>) => {
    event.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    handleFiles(event.dataTransfer.files)
  }

  const selectTrack = (index: number) => {
    if (!player.powered) player.togglePower()
    player.playIndex(index)
  }

  const track = player.track
  const duration = player.duration || track?.duration || 0
  const progress = duration > 0 ? Math.min(1, player.time / duration) : 0
  const message = player.error ?? toast

  return (
    <div className="room">
      <div className="room__glow" aria-hidden="true" />
      <div className="room__grain" aria-hidden="true" />

      <main
        className={`deck ${dragging ? 'is-dragging' : ''}`}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <div className="deck__brushed" aria-hidden="true" />
        <span className="screw screw--tl" aria-hidden="true" />
        <span className="screw screw--tr" aria-hidden="true" />
        <span className="screw screw--bl" aria-hidden="true" />
        <span className="screw screw--br" aria-hidden="true" />

        <header className="rail">
          <div className="brand">
            <span className="brand__mark">RD-86</span>
            <span className="brand__sub">Retrowave deck</span>
          </div>

          <div className="rail__specs" aria-hidden="true">
            <span>Time domain</span>
            <span>Type II</span>
            <span>Stereo</span>
          </div>

          <div className="rail__right">
            <SignalBar />
            <PowerSwitch on={player.powered} onToggle={player.togglePower} />
          </div>
        </header>

        <div className="deck__body">
          <section className="bay bay--screen">
            <Screen
              playing={player.playing}
              powered={player.powered}
              track={track}
              index={player.index}
              total={player.tracks.length}
              time={player.time}
              duration={duration}
            />

            <Transport
              playing={player.playing}
              powered={player.powered}
              shuffle={player.shuffle}
              repeat={player.repeat}
              onPrev={player.prev}
              onToggle={player.toggle}
              onNext={() => player.next()}
              onStop={player.stop}
              onShuffle={player.toggleShuffle}
              onRepeat={player.cycleRepeat}
            />

            <div className="seekrow">
              <span className="seekrow__time">{formatTime(player.time)}</span>
              <SeekBar
                value={player.time}
                max={duration}
                disabled={!player.powered}
                onSeek={player.seek}
              />
              <span className="seekrow__time seekrow__time--total">{formatTime(duration)}</span>
            </div>
          </section>

          <aside className="bay bay--tape">
            <div className="bay__strip">
              <span>Tape bay</span>
              <span className="bay__strip-line" aria-hidden="true" />
              <span className="bay__strip-dim">Type II</span>
            </div>

            <Cassette
              title={track?.title ?? 'No tape'}
              artist={track?.artist ?? 'Load an MP3 to begin'}
              position={player.tracks.length ? tapeIndex(player.index) : '--'}
              duration={duration ? formatTime(duration) : '--:--'}
              progress={progress}
              playing={player.playing}
              powered={player.powered}
            />

            <div className="vu-block">
              <div className="panel-head">
                <span>VU meter</span>
                <span className="panel-head__dim">L / R</span>
              </div>
              <VUMeters active={player.powered && player.playing} />
            </div>

            <div className="knob-panel">
              <div className="knob-block">
                <span className="panel-head">Volume</span>
                <Knob value={player.volume} onChange={player.setVolume} />
              </div>
              <div className="knob-readout">
                <div className="knob-readout__digits">
                  <span className="knob-readout__value">
                    {String(Math.round(player.volume * 10)).padStart(2, '0')}
                  </span>
                  <span className="knob-readout__unit">/ 10</span>
                </div>
                <button
                  type="button"
                  className={`mute ${player.muted ? 'is-muted' : ''}`}
                  onClick={player.toggleMute}
                  aria-pressed={player.muted}
                >
                  {player.muted ? <MuteIcon /> : <VolumeIcon />}
                  {player.muted ? 'Unmute' : 'Mute'}
                </button>
              </div>
            </div>
          </aside>
        </div>

        <Playlist
          tracks={player.tracks}
          index={player.index}
          playing={player.playing}
          onSelect={selectTrack}
          onRemove={player.removeTrack}
          onLoad={openPicker}
        />

        <div className={`dropzone ${dragging ? 'is-visible' : ''}`} aria-hidden={!dragging}>
          <div className="dropzone__card">
            <span className="dropzone__mark">+</span>
            <p>Drop to load tape</p>
            <span className="dropzone__sub">MP3 / WAV / OGG / M4A / FLAC</span>
          </div>
        </div>
      </main>

      <p className="footnote">
        Drop audio anywhere on the deck. <kbd>Space</kbd> plays, <kbd>←</kbd> <kbd>→</kbd> scrub,{' '}
        <kbd>N</kbd> <kbd>P</kbd> skip tracks, <kbd>M</kbd> mutes.
      </p>

      <div className={`toast ${message ? 'is-visible' : ''}`} role="status" aria-live="polite">
        {message}
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.opus"
        multiple
        hidden
        onChange={(event) => {
          handleFiles(event.target.files)
          event.target.value = ''
        }}
      />
    </div>
  )
}
