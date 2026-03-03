# BeatSenseAI

**AI-powered music analysis for rhythm games and hackathon MVPs**

Extract **BPM**, **beat timings**, **onsets**, **energy peaks**, and rhythmic structure from any audio file. Use the output to build beat maps for **Friday Night Funkin'**, **StepMania**, **OSU!** or any rhythm game engine.

- **Zero-training AI** — Uses established MIR algorithms (librosa), no custom ML.
- **Structured JSON** — Same output format for every run; easy to plug into game engines.
- **Fast setup** — Backend + static frontend in minutes; optional Vue app with visualizers.

---

## Quick start

**Prerequisites:** Python 3.8+, `pip`

```bash
git clone https://github.com/pixelead0/beat-sense.git
cd beat-sense
./setup.sh
./start_server.sh
```

Then open the frontend:

- **Static:** `cd frontend && python3 -m http.server 8080` → http://localhost:8080/index.html  
- **Vue (visualizers):** `cd frontend && npm install && npm run dev`

Full install options (venv, Windows, SSL, frontend): **[docs/INSTALL.md](docs/INSTALL.md)**

---

## Usage

1. **Web UI:** Upload an audio file (MP3, WAV, FLAC, M4A, OGG, AAC). See BPM, beats, onsets, waveform with markers, and export JSON.
2. **API:**
   ```bash
   curl -X POST "http://localhost:8000/analyze" -F "file=@your_audio.mp3"
   ```
3. **Script:** `python test_api.py /path/to/audio.mp3`

---

## Output format

Every analysis returns this JSON:

```json
{
  "bpm": 128.5,
  "beats": [0.52, 1.04, 1.56, ...],
  "onsets": [0.51, 0.99, 1.50, ...],
  "peaks": [2.13, 7.24, ...],
  "duration": 180.5
}
```

Compatible with FNF, StepMania, OSU! and custom engines. See [docs/API.md](docs/API.md) for details.

---

## Project structure

```
beat-sense/
├── backend/              # FastAPI service
│   ├── main.py           # API and analysis
│   └── requirements.txt
├── frontend/             # Web UI
│   ├── index.html       # Static upload + waveform (no build)
│   ├── src/             # Vue app (analysis + visualizers)
│   ├── visualizer*.html # Standalone visualizers (load JSON + audio)
│   ├── package.json     # Optional Vue/dev tooling
│   └── README.md
├── docs/                 # Documentation
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── INSTALL.md
│   ├── VISUALIZER.md / VISUALIZERS.md
│   └── ...
├── examples/             # Sample output and demos
│   └── example_output.json
├── setup.sh              # One-time venv + deps
├── start_server.sh       # Run backend (Linux/macOS)
├── start_server.bat      # Run backend (Windows)
├── test_api.py           # CLI test script
├── CONTRIBUTING.md
├── LICENSE               # MIT
└── CLAUDE.md             # Guidelines for AI-assisted development
```

---

## Documentation

| Doc | Description |
|-----|-------------|
| [docs/INSTALL.md](docs/INSTALL.md) | Full installation (venv, Windows, SSL, frontend) |
| [docs/API.md](docs/API.md) | API reference |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System overview |
| [docs/VISUALIZERS.md](docs/VISUALIZERS.md) | Visualizers (load JSON + audio, sync effects) |
| [frontend/README.md](frontend/README.md) | Frontend and Vue setup |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |

---

## Troubleshooting

- **`ModuleNotFoundError: No module named 'fastapi'`** → Activate venv and run `pip install -r backend/requirements.txt`
- **"Unable to decode audio file"** → Use a supported format; ensure file isn’t corrupted
- **Frontend can’t reach API** → Backend must be running at `http://localhost:8000`; check browser console

More: [docs/INSTALL.md](docs/INSTALL.md#troubleshooting)

---

## License and contributing

- **License:** [MIT](LICENSE)
- **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md)

---

## Inicio rápido (español)

**Requisitos:** Python 3.8+, pip

```bash
cd beat-sense
./setup.sh
./start_server.sh
```

Frontend: `cd frontend && python3 -m http.server 8080` y abre http://localhost:8080/index.html.

Instalación detallada (venv, Windows, SSL): [docs/INSTALL.md](docs/INSTALL.md).

**Uso:** Sube un audio en la web, o usa `curl -X POST "http://localhost:8000/analyze" -F "file=@audio.mp3"`, o `python test_api.py audio.mp3`.
