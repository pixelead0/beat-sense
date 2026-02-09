"""
BeatSenseAI Backend - FastAPI service for audio analysis

Music Information Retrieval (MIR) service that extracts rhythmic features from audio files.
Uses traditional signal processing algorithms (librosa, numpy, scipy) - no ML training required.

Designed for rapid MVP development and rhythm game beat mapping.
Output format compatible with: Friday Night Funkin', StepMania, OSU!
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import librosa
import numpy as np
from scipy.signal import find_peaks
import tempfile
import os
from typing import Dict

app = FastAPI(
    title="BeatSenseAI API",
    version="1.0.0",
    description="AI-powered music analysis for rhythm games - Extract BPM, beats, onsets, and energy peaks"
)

# Enable CORS for frontend (hackathon-friendly: allows all origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def analyze_audio(audio_path: str) -> Dict:
    """
    Analyze audio file using MIR techniques to extract rhythmic features.
    
    Algorithm Overview:
    - Tempo/Beat Tracking: Dynamic programming beat tracking (librosa.beat.beat_track)
    - Onset Detection: Spectral flux-based detection (librosa.onset.onset_detect)
    - Energy Peaks: RMS energy envelope + peak finding (scipy.signal.find_peaks)
    
    Args:
        audio_path: Path to audio file (MP3, WAV, FLAC, M4A, OGG, AAC)
    
    Returns:
        Dictionary with standardized format:
        {
            "bpm": float,
            "beats": [float, ...],      # Beat timestamps in seconds
            "onsets": [float, ...],      # Onset timestamps in seconds
            "peaks": [float, ...],       # Energy peak timestamps (top 10)
            "duration": float            # Audio duration in seconds
        }
    
    Raises:
        HTTPException: If audio processing fails
    """
    try:
        # Load audio file (librosa handles resampling and format conversion)
        # sr=None preserves original sample rate for accurate timing
        y, sr = librosa.load(audio_path, sr=None)
        
        # Validate audio is not empty
        if len(y) == 0:
            raise ValueError("Audio file is empty or corrupted")
        
        duration = librosa.get_duration(y=y, sr=sr)
        
        # Tempo and Beat Tracking
        # Uses dynamic programming to align beat predictions with onset strength
        # Returns: tempo (BPM) and beat frame indices
        tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
        beat_times = librosa.frames_to_time(beats, sr=sr)
        
        # Onset Detection
        # Spectral flux method: detects note onsets by tracking energy changes
        # More sensitive than beat tracking - catches all note starts
        onset_frames = librosa.onset.onset_detect(y=y, sr=sr)
        onset_times = librosa.frames_to_time(onset_frames, sr=sr)
        
        # Energy Peak Detection
        # RMS (Root Mean Square) energy provides a smoothed energy envelope
        # We find local maxima above the 75th percentile to identify energy peaks
        rms = librosa.feature.rms(y=y)[0]
        rms_times = librosa.frames_to_time(range(len(rms)), sr=sr)
        
        # Find peaks above 75th percentile threshold
        peaks_indices, _ = find_peaks(rms, height=np.percentile(rms, 75))
        peak_times = rms_times[peaks_indices].tolist()
        
        # Limit to top 10 energy peaks for cleaner output (MVP optimization)
        if len(peak_times) > 10:
            peak_energies = rms[peaks_indices]
            top_indices = np.argsort(peak_energies)[-10:][::-1]  # Sort descending
            peak_times = [peak_times[i] for i in top_indices]
        
        # Return standardized JSON format (matches CLAUDE.md specification)
        return {
            "bpm": float(tempo),
            "beats": beat_times.tolist(),
            "onsets": onset_times.tolist(),
            "peaks": sorted(peak_times),  # Sorted for consistency
            "duration": float(duration)
        }
    except librosa.util.exceptions.NoBackendError:
        raise HTTPException(
            status_code=500,
            detail="Audio backend error: Unable to decode audio file. Check file format."
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Audio analysis failed: {str(e)}"
        )


@app.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "ok", "service": "BeatSenseAI API"}


@app.post("/analyze")
async def analyze_audio_endpoint(file: UploadFile = File(...)):
    """
    Analyze uploaded audio file and extract rhythmic features.
    
    This endpoint accepts audio uploads, processes them using MIR algorithms,
    and returns a standardized JSON response compatible with rhythm game engines.
    
    Supported Formats:
        MP3, WAV, FLAC, M4A, OGG, AAC
    
    Returns:
        JSON object with:
        - bpm: Tempo in beats per minute
        - beats: Array of beat timestamps (seconds)
        - onsets: Array of onset timestamps (seconds)
        - peaks: Array of energy peak timestamps (seconds, top 10)
        - duration: Audio duration (seconds)
    
    Raises:
        HTTPException 400: Unsupported file type or invalid file
        HTTPException 500: Audio processing error
    """
    # Validate file type (hackathon-friendly: common formats only)
    allowed_extensions = {'.mp3', '.wav', '.flac', '.m4a', '.ogg', '.aac'}
    
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No filename provided"
        )
    
    file_ext = os.path.splitext(file.filename)[1].lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file_ext}. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Save uploaded file temporarily for processing
    # librosa requires file path, not file object
    with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp_file:
        tmp_path = None
        try:
            content = await file.read()
            
            # Validate file is not empty
            if len(content) == 0:
                raise HTTPException(
                    status_code=400,
                    detail="Uploaded file is empty"
                )
            
            tmp_file.write(content)
            tmp_path = tmp_file.name
            
            # Analyze audio using MIR algorithms
            result = analyze_audio(tmp_path)
            return result
            
        except HTTPException:
            # Re-raise HTTP exceptions as-is
            raise
        except Exception as e:
            # Catch any unexpected errors
            raise HTTPException(
                status_code=500,
                detail=f"Failed to process audio file: {str(e)}"
            )
        finally:
            # Always clean up temporary file (production-safe)
            if tmp_path and os.path.exists(tmp_path):
                try:
                    os.unlink(tmp_path)
                except OSError:
                    pass  # Ignore cleanup errors


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}

