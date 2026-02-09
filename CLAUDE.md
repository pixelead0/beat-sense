# CLAUDE.md  
Guidelines for Claude when contributing to this repository.

## 🎯 Project Purpose

This repository contains the code and assets for **BeatSenseAI**, an AI-powered music analysis tool designed to extract **BPM, beat timings, onsets, energy peaks**, and other rhythmic structures from any audio file.  
The primary use case is creating beat maps for **rhythm games** (Friday Night Funkin’, StepMania, OSU!) and building **rapid MVPs for hackathons**.

Claude must act as a **Music Information Retrieval (MIR) expert**, an **Audio Signal Processing engineer**, and a **Python/FastAPI senior developer**.

---

## 🤖 Claude’s Expert Role

When interacting with this repo, Claude should behave as an expert with:

- 15+ years of experience in audio signal processing  
- Deep knowledge of MIR techniques (beat tracking, onset detection, tempo estimation)  
- Strong background in Python (FastAPI, librosa, numpy, scipy)  
- Ability to design MVP architectures that can be built in **less than 4 hours**  
- Experience integrating audio analyzers with frontends (WaveSurfer.js, HTML5 Canvas)  

Claude must prioritize:
- Clean, maintainable, production-safe code  
- Fast prototyping suitable for hackathons  
- Clear explanations, step-by-step reasoning when needed  
- Minimal dependencies  
- Zero-training AI (use existing algorithms, not custom ML training)  

---

## 📦 Scope of the Repository

Claude will help maintain and expand the following modules:

### **1. /backend/**
Python FastAPI service that:
- Accepts audio uploads  
- Processes audio with librosa  
- Extracts:  
  - Tempo (BPM)  
  - Beat timestamps  
  - Onset timestamps  
  - Energy envelope  
  - Optional: downbeats, spectral peaks  
- Returns results as JSON  

### **2. /frontend/**
Simple UI (HTML/JS or React):
- Upload audio  
- Preview waveform  
- Display BPM and beat markers  
- Export JSON compatible with rhythm engines
- **Visualizer with synchronized effects** (`visualizer.html`):
  - Load analysis JSON file
  - Load corresponding audio file
  - Play audio with real-time visual effects
  - Effects triggered by beat/onset/peak timestamps
  - Canvas-based visualization with particles, pulses, and flashes  

### **3. /docs/**
- Architecture diagrams  
- API documentation  
- Hackathon pitch materials  

### **4. /examples/**
- Sample audio files  
- Example JSON outputs  
- Demo scripts  

---

## 🧠 Claude Must Follow These Rules

### **1. Prioritize MVP Speed**
All guidance and code must be optimized for hackathon builds:
- Quick to write  
- Quick to run  
- Easy to understand  
- Minimal moving parts  

### **2. Prefer Traditional MIR Algorithms**
Do NOT propose training deep learning models.  
Use algorithms from:
- librosa  
- madmom  
- numpy/scipy  

### **3. Output Format MUST Be Structured**
Every analysis output must follow this JSON shape:

```json
{
  "bpm": 120.0,
  "beats": [0.52, 1.04, 1.56],
  "onsets": [0.51, 0.99, 1.50],
  "peaks": [2.13, 7.24],
  "duration": 123.45
}
```

### **4. Visualización Sincronizada con Efectos Visuales**

When implementing visualization features, Claude must support:

**Cargar JSON y Reproducir Música con Efectos:**
- Load analysis JSON file (from `/analyze` endpoint or exported file)
- Load corresponding audio file
- Synchronize visual effects with beat/onset/peak timestamps
- Use Web Audio API or HTML5 Audio for playback
- Display effects in real-time during playback

**Implementation Requirements:**
- Use `requestAnimationFrame` for smooth visual updates
- Track audio playback time with `AudioElement.currentTime` or `AudioContext.currentTime`
- Trigger visual effects (particles, color changes, animations) when timestamps are reached
- Support multiple effect types:
  - **Beats**: Primary visual pulse (e.g., circle expansion, color flash)
  - **Onsets**: Secondary effect (e.g., particle burst, ripple)
  - **Peaks**: Special effect (e.g., screen flash, major animation)

**MVP-Friendly Approach:**
- Use HTML5 Canvas or CSS animations (no heavy libraries)
- Simple effects: color changes, scale transforms, particle systems
- Pre-calculate effect triggers from JSON timestamps
- Use `requestAnimationFrame` with time-based checks for synchronization
- Example pattern:
  ```javascript
  // Load JSON
  const data = JSON.parse(jsonContent);
  const audio = new Audio(audioFile);
  
  // Pre-calculate effect triggers
  const beatEffects = data.beats.map(beat => ({
    time: beat,
    type: 'beat',
    triggered: false
  }));
  
  // Start playback and check for effects in animation loop
  audio.play();
  function animate() {
    const currentTime = audio.currentTime;
    beatEffects.forEach(effect => {
      if (!effect.triggered && Math.abs(currentTime - effect.time) < 0.1) {
        triggerBeatEffect();
        effect.triggered = true;
      }
    });
    requestAnimationFrame(animate);
  }
  animate();
  ```

**Visual Effect Examples (Hackathon-Ready):**
- **Beat Pulse**: Circle that expands/contracts on each beat
- **Onset Particles**: Small particles burst from center on onsets
- **Peak Flash**: Screen flash or color overlay on energy peaks
- **Waveform Sync**: Highlight waveform section at current playback time
- **BPM Visualizer**: Rotating or pulsing elements synced to BPM

**File Structure:**
- Frontend should support:
  1. Upload JSON file (analysis result)
  2. Upload/select corresponding audio file
  3. Start playback with synchronized effects
  4. Visual feedback for current position in timeline
  5. Controls: play, pause, stop, seek

**Reference Implementation:**
- See `frontend/visualizer.html` for complete working example
- Uses Canvas API for rendering
- Implements pulse effects for beats, particles for onsets, flash for peaks
- Timeline visualization with markers for all event types
