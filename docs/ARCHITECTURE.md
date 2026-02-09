# BeatSenseAI Architecture

## Overview

BeatSenseAI is a full-stack application for extracting rhythmic features from audio files, designed for rapid MVP development and rhythm game beat mapping.

## System Architecture

```
┌─────────────┐
│   Frontend  │  HTML/JS/CSS
│  (Browser)  │  - File upload
│             │  - Waveform visualization
│             │  - Results display
└──────┬──────┘
       │ HTTP POST /analyze
       │ (multipart/form-data)
       ▼
┌─────────────┐
│   Backend   │  FastAPI (Python)
│  (FastAPI)  │  - File upload handling
│             │  - Audio processing
│             │  - JSON response
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   librosa   │  MIR Library
│             │  - Beat tracking
│             │  - Onset detection
│             │  - Tempo estimation
└─────────────┘
```

## Components

### Frontend (`/frontend/`)

**Two ways to run:**

1. **Static (no build):** `index.html` — pure HTML/CSS/JS, file upload, waveform, JSON export. Serve with any static server (e.g. `python -m http.server 8080`).
2. **Vue app (optional):** `src/` — Vue 3 + Vite; analysis view + unified visualizer. Run with `npm run dev`. Standalone `visualizer*.html` pages load analysis JSON + audio and sync effects to beats/onsets/peaks.

**Tech:** HTML5 Canvas, Web Audio API; Vue 3, Vue Router, Axios for the app.

**Key files:**
- `index.html` — static single-page app
- `src/` — Vue app (AnalysisView, VisualizerView, VisualizerUnifiedView)
- `visualizer.html`, `visualizer-*.html` — standalone sync visualizers

### Backend (`/backend/`)

**Technology Stack:**
- FastAPI (Python web framework)
- librosa (Music Information Retrieval)
- NumPy/SciPy (Signal processing)
- Uvicorn (ASGI server)

**Features:**
- RESTful API with `/analyze` endpoint
- CORS enabled for frontend integration
- Temporary file handling for uploads
- Error handling and validation

**Key Files:**
- `main.py`: FastAPI application with analysis logic
- `requirements.txt`: Python dependencies

## Data Flow

1. **Upload**: User selects/drops audio file in frontend
2. **Request**: Frontend sends POST request with file to `/analyze`
3. **Processing**: Backend:
   - Saves file temporarily
   - Loads audio with librosa
   - Extracts features (BPM, beats, onsets, peaks)
   - Cleans up temporary file
4. **Response**: Backend returns JSON with analysis results
5. **Display**: Frontend:
   - Renders metrics (BPM, counts)
   - Draws waveform with markers
   - Enables JSON export

## Output Format

All analysis results follow this standardized JSON structure:

```json
{
  "bpm": 120.0,
  "beats": [0.52, 1.04, 1.56],
  "onsets": [0.51, 0.99, 1.50],
  "peaks": [2.13, 7.24],
  "duration": 123.45
}
```

This format is compatible with:
- Friday Night Funkin' beat maps
- StepMania step charts
- OSU! beat maps
- Custom rhythm game engines

## MIR Algorithms Used

### Tempo Estimation
- **Method**: Dynamic programming beat tracking
- **Library**: `librosa.beat.beat_track()`
- **Output**: BPM value

### Beat Tracking
- **Method**: Dynamic programming alignment
- **Library**: `librosa.beat.beat_track()`
- **Output**: Array of beat timestamps

### Onset Detection
- **Method**: Spectral flux-based detection
- **Library**: `librosa.onset.onset_detect()`
- **Output**: Array of onset timestamps

### Energy Peaks
- **Method**: RMS energy envelope + peak finding
- **Library**: `librosa.feature.rms()` + `scipy.signal.find_peaks()`
- **Output**: Top 10 energy peak timestamps

## Deployment

### Development

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend:**
- Static: serve `frontend/` (e.g. `cd frontend && python -m http.server 8080`) and open `index.html`
- Vue: `cd frontend && npm install && npm run dev`
- See [INSTALL.md](INSTALL.md) and [frontend/README.md](../frontend/README.md)

### Production

**Backend:**
- Use production ASGI server (Gunicorn + Uvicorn workers)
- Configure reverse proxy (Nginx)
- Set up proper CORS origins
- Add rate limiting

**Frontend:**
- Deploy to static hosting (Netlify, Vercel, GitHub Pages)
- Or serve from same domain as backend

## Performance Considerations

- **Audio Processing**: librosa operations are CPU-intensive
- **File Size**: Large audio files may take several seconds to process
- **Memory**: librosa loads entire audio into memory
- **Concurrency**: FastAPI handles async requests efficiently

## Future Enhancements

- Real-time streaming analysis
- Batch processing for multiple files
- Custom algorithm parameters
- Downbeat detection
- Spectral peak analysis
- Export to rhythm game formats (FNF, StepMania, OSU!)

## MVP Philosophy

This architecture prioritizes:
- **Speed**: Minimal dependencies, simple stack
- **Clarity**: Easy to understand and modify
- **Functionality**: Core features work out of the box
- **Hackathon-ready**: Can be built and demoed in < 4 hours

