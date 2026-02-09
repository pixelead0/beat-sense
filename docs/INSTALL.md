# Installation Guide

This guide covers all installation options for BeatSenseAI.

## Prerequisites

- **Python 3.8+** and `pip`
- (Optional) **Node.js 16+** for the Vue-based frontend and visualizers

## Quick Setup (Recommended)

From the project root:

```bash
./setup.sh
```

This creates a virtual environment (`venv`), activates it, and installs backend dependencies. Then start the backend with:

```bash
./start_server.sh
```

## Manual Installation

### 1. Create and activate virtual environment

**Linux / macOS:**
```bash
python3 -m venv venv
source venv/bin/activate
```

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

When active, your prompt will show `(venv)`.

### 2. Install backend dependencies

```bash
pip install --upgrade pip
pip install -r backend/requirements.txt
```

If you hit SSL errors (e.g. corporate proxy), try:

```bash
pip install --trusted-host pypi.org --trusted-host pypi.python.org --trusted-host files.pythonhosted.org -r backend/requirements.txt
```

### 3. Run the backend

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Or from the project root (with venv active):

```bash
./start_server.sh
```

API will be at `http://localhost:8000` and interactive docs at `http://localhost:8000/docs`.

## Frontend Options

### Option A: Static HTML (no Node required)

Serve the plain HTML frontend:

```bash
cd frontend
python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html`. You can also open `frontend/index.html` directly in a browser, but some features (e.g. CORS) work better with a local server.

### Option B: Vue.js app (visualizers, modern UI)

If you use the Vue-based UI:

```bash
cd frontend
npm install
npm run dev
```

See [frontend/README.md](../frontend/README.md) and [frontend/INSTALL.md](../frontend/INSTALL.md) for details.

## Verifying the installation

1. **Health check**
   ```bash
   curl http://localhost:8000/
   ```
   Expected: `{"status":"ok","service":"BeatSenseAI API"}`

2. **Analyze a file** (with backend running)
   ```bash
   curl -X POST "http://localhost:8000/analyze" -F "file=@/path/to/audio.mp3"
   ```

3. Or use the script: `python test_api.py /path/to/audio.mp3`

## Troubleshooting

| Problem | Solution |
|--------|----------|
| `ModuleNotFoundError: No module named 'fastapi'` | Activate venv and run `pip install -r backend/requirements.txt` |
| `venv/bin/activate: No such file` | Recreate venv: `rm -rf venv && python3 -m venv venv` then install deps again |
| "Unable to decode audio file" | Use a supported format (MP3, WAV, FLAC, M4A, OGG, AAC); ensure file is not corrupted |
| Frontend can't reach API | Ensure backend is running on `http://localhost:8000`; check browser console for CORS/URL errors |
| SSL errors with pip | Use the `--trusted-host` command above |

## Next steps

- [README.md](../README.md) – Usage and examples  
- [API.md](API.md) – API reference  
- [ARCHITECTURE.md](ARCHITECTURE.md) – System overview  
