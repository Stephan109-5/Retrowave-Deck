import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { deckAudio } from '../audio/engine'
import { clamp } from '../lib/format'

export interface Track {
  id: string
  title: string
  artist: string
  album?: string
  src: string
  duration?: number
  year?: number
  genre?: string
  local?: boolean
}

export type RepeatMode = 'off' | 'all' | 'one'

export const BUNDLED_TRACKS: Track[] = [
  {
    id: 'soundhelix-01',
    title: 'SoundHelix Song 01',
    artist: 'SoundHelix',
    album: 'Helix Sessions',
    src: `${import.meta.env.BASE_URL}songs/track01.mp3`,
    year: 2009,
    genre: 'Electronic',
  },
]

const AUDIO_PATTERN = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus)$/i

function titleFromFile(name: string): { title: string; artist: string } {
  const base = name.replace(/\.[^.]+$/, '').trim()
  const match = base.match(/^(.{1,60}?)\s+[-–—]\s+(.+)$/)
  if (match) return { artist: match[1].trim(), title: match[2].trim() }
  return { title: base || 'Untitled', artist: 'Local file' }
}

export function usePlayer() {
  const [tracks, setTracks] = useState<Track[]>(BUNDLED_TRACKS)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.72)
  const [muted, setMuted] = useState(false)
  const [repeat, setRepeat] = useState<RepeatMode>('all')
  const [shuffle, setShuffle] = useState(false)
  const [powered, setPowered] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const audio = useMemo(() => {
    const el = new Audio()
    el.preload = 'metadata'
    el.volume = 0.72
    el.src = BUNDLED_TRACKS[0].src
    return el
  }, [])

  const loadedId = useRef(BUNDLED_TRACKS[0].id)
  const probed = useRef(new Set<string>())
  const stateRef = useRef({ tracks, index, repeat, shuffle })
  stateRef.current = { tracks, index, repeat, shuffle }

  const report = useCallback((message: string) => {
    setError(message)
    window.setTimeout(() => setError((current) => (current === message ? null : current)), 4200)
  }, [])

  const playIndex = useCallback(
    (nextIndex: number, list: Track[] = stateRef.current.tracks) => {
      const track = list[nextIndex]
      if (!track) return
      if (loadedId.current !== track.id) {
        loadedId.current = track.id
        audio.src = track.src
        setTime(0)
        setDuration(track.duration ?? 0)
      }
      setIndex(nextIndex)
      deckAudio.attach(audio)
      void deckAudio.resume()
      deckAudio.click('clunk')
      audio.play().catch(() => {
        report('This file could not be played. Try another MP3.')
      })
    },
    [audio, report],
  )

  const toggle = useCallback(() => {
    if (!powered) {
      setPowered(true)
      return
    }
    deckAudio.attach(audio)
    void deckAudio.resume()
    deckAudio.click('tick')
    if (audio.paused) {
      audio.play().catch(() => report('Press play again to allow audio in this browser.'))
    } else {
      audio.pause()
    }
  }, [audio, powered, report])

  const stop = useCallback(() => {
    audio.pause()
    audio.currentTime = 0
    setTime(0)
    deckAudio.click('tick')
  }, [audio])

  const next = useCallback(
    (auto = false) => {
      const { tracks: list, index: current, repeat: mode, shuffle: random } = stateRef.current
      if (!list.length) return
      if (auto && mode === 'one') {
        audio.currentTime = 0
        void audio.play()
        return
      }
      if (auto && mode === 'off' && !random && current === list.length - 1) {
        audio.pause()
        audio.currentTime = 0
        setTime(0)
        return
      }
      let target = (current + 1) % list.length
      if (random && list.length > 1) {
        do {
          target = Math.floor(Math.random() * list.length)
        } while (target === current)
      }
      playIndex(target)
    },
    [audio, playIndex],
  )

  const prev = useCallback(() => {
    if (audio.currentTime > 3) {
      audio.currentTime = 0
      setTime(0)
      return
    }
    const list = stateRef.current.tracks
    if (!list.length) return
    playIndex((stateRef.current.index - 1 + list.length) % list.length)
  }, [audio, playIndex])

  const seek = useCallback(
    (seconds: number) => {
      const total = Number.isFinite(audio.duration) ? audio.duration : duration
      const target = clamp(seconds, 0, total || 0)
      if (!Number.isFinite(target)) return
      try {
        audio.currentTime = target
        setTime(target)
      } catch {
        /* seeking before metadata is ready */
      }
    },
    [audio, duration],
  )

  const setVolume = useCallback((value: number) => {
    setVolumeState(clamp(value))
    setMuted(false)
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((m) => !m)
    deckAudio.click('tick')
  }, [])

  const cycleRepeat = useCallback(() => {
    setRepeat((mode) => (mode === 'all' ? 'one' : mode === 'one' ? 'off' : 'all'))
    deckAudio.click('tick')
  }, [])

  const toggleShuffle = useCallback(() => {
    setShuffle((s) => !s)
    deckAudio.click('tick')
  }, [])

  const togglePower = useCallback(() => {
    if (powered) audio.pause()
    setPowered((on) => !on)
    deckAudio.click('clunk')
  }, [audio, powered])

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const incoming = Array.from(files).filter(
        (file) => file.type.startsWith('audio/') || AUDIO_PATTERN.test(file.name),
      )
      if (!incoming.length) {
        report('No audio files in that drop. Use MP3, WAV, OGG, M4A or FLAC.')
        return 0
      }
      const created: Track[] = incoming.map((file, i) => {
        const { title, artist } = titleFromFile(file.name)
        return {
          id: `local-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          title,
          artist,
          album: 'Local tape',
          src: URL.createObjectURL(file),
          local: true,
        }
      })
      setTracks((list) => [...list, ...created])
      return created.length
    },
    [report],
  )

  const removeTrack = useCallback(
    (id: string) => {
      const list = stateRef.current.tracks
      const at = list.findIndex((track) => track.id === id)
      if (at < 0) return
      const track = list[at]
      const remaining = list.filter((t) => t.id !== id)
      const wasCurrent = at === stateRef.current.index

      setTracks(remaining)

      if (!remaining.length) {
        audio.pause()
        audio.removeAttribute('src')
        loadedId.current = ''
        setPlaying(false)
        setTime(0)
        setDuration(0)
        setIndex(0)
      } else if (wasCurrent) {
        const target = Math.min(at, remaining.length - 1)
        playIndex(target, remaining)
      } else if (at < stateRef.current.index) {
        setIndex((i) => i - 1)
      }

      if (track.local) window.setTimeout(() => URL.revokeObjectURL(track.src), 1200)
    },
    [audio, playIndex],
  )

  /* Keep the element's volume and mute in sync. */
  useEffect(() => {
    audio.volume = muted ? 0 : volume
    audio.muted = muted
  }, [audio, volume, muted])

  /* Power off means the transport stops. */
  useEffect(() => {
    if (!powered) audio.pause()
  }, [audio, powered])

  /* Element is the source of truth for transport state. */
  useEffect(() => {
    const onTime = () => setTime(audio.currentTime)
    const onMeta = () => {
      if (!Number.isFinite(audio.duration)) return
      setDuration(audio.duration)
      const id = loadedId.current
      setTracks((list) =>
        list.map((track) =>
          track.id === id && !track.duration ? { ...track, duration: audio.duration } : track,
        ),
      )
    }
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => next(true)
    const onError = () => {
      if (audio.currentSrc) report('This file could not be played. Try another MP3.')
    }
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('durationchange', onMeta)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('error', onError)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('durationchange', onMeta)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
    }
  }, [audio, next, report])

  /* Smooth-ish clock while playing. */
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setTime(audio.currentTime), 200)
    return () => window.clearInterval(id)
  }, [audio, playing])

  /* Read duration for tracks that have not been played yet. */
  useEffect(() => {
    for (const track of tracks) {
      if (track.duration || probed.current.has(track.id)) continue
      probed.current.add(track.id)
      const probe = new Audio()
      probe.preload = 'metadata'
      probe.src = track.src
      probe.addEventListener(
        'loadedmetadata',
        () => {
          if (Number.isFinite(probe.duration)) {
            setTracks((list) =>
              list.map((t) => (t.id === track.id ? { ...t, duration: probe.duration } : t)),
            )
          }
          probe.removeAttribute('src')
        },
        { once: true },
      )
    }
  }, [tracks])

  /* Global transport shortcuts. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (!target) return
      if (target.closest('input, textarea, select, [role="slider"]')) return
      const onButton = target.closest('button') !== null

      switch (event.code) {
        case 'Space':
          if (onButton) return
          event.preventDefault()
          toggle()
          break
        case 'ArrowRight':
          event.preventDefault()
          seek(audio.currentTime + 5)
          break
        case 'ArrowLeft':
          event.preventDefault()
          seek(audio.currentTime - 5)
          break
        case 'ArrowUp':
          event.preventDefault()
          setVolume(volume + 0.05)
          break
        case 'ArrowDown':
          event.preventDefault()
          setVolume(volume - 0.05)
          break
        case 'KeyN':
          next()
          break
        case 'KeyP':
          prev()
          break
        case 'KeyM':
          toggleMute()
          break
        default:
          break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [audio, next, prev, seek, setVolume, toggle, toggleMute, volume])

  return {
    tracks,
    track: tracks[index],
    index,
    playing,
    time,
    duration,
    volume,
    muted,
    repeat,
    shuffle,
    powered,
    error,
    playIndex,
    toggle,
    stop,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    cycleRepeat,
    toggleShuffle,
    togglePower,
    addFiles,
    removeTrack,
  }
}

export type Player = ReturnType<typeof usePlayer>
