# BeatSenseAI API Documentation

## Overview

BeatSenseAI is a FastAPI service that analyzes audio files to extract rhythmic features for rhythm game beat mapping.

## Base URL

```
http://localhost:8000
```

## Endpoints

### `GET /`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "BeatSenseAI API"
}
```

### `GET /health`

Health check endpoint (alternative).

**Response:**
```json
{
  "status": "healthy"
}
```

### `POST /analyze`

Analyzes an uploaded audio file and extracts rhythmic features.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: Form data with `file` field containing audio file

**Supported Formats:**
- MP3 (`.mp3`)
- WAV (`.wav`)
- FLAC (`.flac`)
- M4A (`.m4a`)
- OGG (`.ogg`)
- AAC (`.aac`)

**Response:**
```json
{
  "bpm": 120.0,
  "beats": [0.52, 1.04, 1.56, 2.08, ...],
  "onsets": [0.51, 0.99, 1.50, 2.01, ...],
  "peaks": [2.13, 7.24, 12.45, ...],
  "duration": 123.45
}
```

**Response Fields:**
- `bpm` (float): Detected tempo in beats per minute
- `beats` (array of floats): Timestamps of detected beats in seconds
- `onsets` (array of floats): Timestamps of detected onsets in seconds
- `peaks` (array of floats): Timestamps of energy peaks in seconds (top 10)
- `duration` (float): Total duration of audio in seconds

**Error Responses:**

400 Bad Request:
```json
{
  "detail": "Unsupported file type. Allowed: .mp3, .wav, .flac, .m4a, .ogg, .aac"
}
```

500 Internal Server Error:
```json
{
  "detail": "Audio analysis failed: [error message]"
}
```

## Example Usage

### cURL

```bash
curl -X POST "http://localhost:8000/analyze" \
  -F "file=@/path/to/audio.mp3"
```

### Python

```python
import requests

url = "http://localhost:8000/analyze"
files = {"file": open("audio.mp3", "rb")}
response = requests.post(url, files=files)
data = response.json()
print(f"BPM: {data['bpm']}")
print(f"Beats: {len(data['beats'])}")
```

### JavaScript (Fetch API)

```javascript
const formData = new FormData();
formData.append('file', audioFile);

const response = await fetch('http://localhost:8000/analyze', {
  method: 'POST',
  body: formData
});

const data = await response.json();
console.log(`BPM: ${data.bpm}`);
```

## Algorithm Details

### Tempo Detection
- Uses `librosa.beat.beat_track()` with dynamic programming beat tracking
- Estimates tempo using autocorrelation of onset strength

### Beat Tracking
- Detects beat positions using dynamic programming
- Aligns beats to the estimated tempo

### Onset Detection
- Uses `librosa.onset.onset_detect()` with spectral flux
- Detects note onsets and transients

### Energy Peaks
- Computes RMS energy envelope
- Finds local maxima above 75th percentile
- Returns top 10 peaks by energy

## Rate Limiting

Currently no rate limiting is implemented. For production use, consider adding rate limiting middleware.

## CORS

CORS is enabled for all origins. For production, restrict to specific domains.

