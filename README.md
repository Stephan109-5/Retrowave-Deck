# Retrowave Deck - A React MP3 Player

A retro hi-fi MP3 player: brushed-aluminium chassis, phosphor CRT, analog VU meters and a
live Three.js synthwave scene that reacts to whatever is playing.

![status](https://img.shields.io/badge/build-vite-646cff) ![three](https://img.shields.io/badge/three.js-0.187-000)

## What it does

- **Plays MP3s** — one bundled track plus drag-and-drop for your own files (MP3, WAV, OGG, M4A, FLAC).
- **Live time-domain display** — sky, stars, wireframe ridges, a slatted synthwave sun, a reactive
  perspective grid and a 64-bar instanced spectrum skyline driven by a Web Audio `AnalyserNode`.
- **Real hi-fi controls** — physical transport keys, draggable volume knob, shuffle / repeat,
  analog VU meters with ballistics, a spinning cassette and a paper tape index.
- **CRT treatment** — scanlines, glass reflection, sweep, phosphor HUD, boot sequence and a
  power-on/off collapse.
- **Keyboard** — `Space` play/pause, `←`/`→` scrub, `N`/`P` skip, `M` mute.
- **Accessible** — sliders and keys are keyboard operable, with reduced-motion support.

## Stack

React 19 · TypeScript · Vite 8 · Three.js · @react-three/fiber · self-hosted fonts (Michroma,
Barlow Condensed, Doto).