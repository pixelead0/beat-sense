# CLAUDE.md

BeatSense is a **local chiptune player**: library browser, in-browser module playback, and visualizers. It is not an AI/MIR product. Do not add librosa, beat-map JSON, file-upload analysis, or rhythm-game exporters.

## Role

Act as a tracker/chiptune player engineer (Web Audio, FastAPI static+file serving). Prefer small, maintainable code and zero extra build tools (no Vue/npm).

## What this repo is

- **backend/** — FastAPI: list/serve the music folder, optional FFmpeg WAV for formats the JS engines cannot play, static `frontend/`.
  - `formats.py` — extensions and playback mode
  - `library.py` — scan and resolve tracks
  - `convert.py` — FFmpeg WAV
  - `main.py` — routes + static mount
- **frontend/** — ES modules, no bundler. Classic scripts only for Modplayer + `ahx.js`.
  - `js/app.js` — bind UI and boot
  - `js/player/` — state, library, engines, playback, visualizer loop
  - `js/viz/` — canvas helpers + effects
  - `js/tracker.js` — pattern grid
- Playback in the browser: `.mod` / `.xm` / `.s3m` (Modplayer), `.ahx` (AHX.js). MP3/WAV/OGG via HTML5 audio. Other extensions via `/library/wav` when FFmpeg can decode them.

## Rules

1. Do not train models or add analysis APIs.
2. Tracker/Canales/canvas effects for modules must use player state (row, notes, `chvu`), not fake oscillators or librosa timestamps.
3. Keep the JSON library listing and file URLs; do not bring back upload-to-analyze UI.
4. One process on port 8000 (`make dev`).
