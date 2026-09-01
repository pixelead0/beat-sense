# Contributing

BeatSense is a chiptune library player. Keep the surface small.

- Python 3.8+, `make setup`, `make dev`
- Frontend is static HTML/JS ES modules (no npm/bundler). Modplayer and ahx.js stay as classic scripts.
- Do not add MIR/librosa, upload-to-analyze, or rhythm-game JSON exporters
- Playback: JS engines for MOD/XM/S3M/AHX; HTML5 or FFmpeg WAV for the rest
