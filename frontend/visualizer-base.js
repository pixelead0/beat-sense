// Base functionality shared by all visualizers
let analysisData = null;
let audioElement = null;
let canvas = null;
let ctx = null;
let animationId = null;
let effects = [];
let isPlaying = false;
let audioState = {
    currentTime: 0,
    isPlaying: false,
    volume: 1.0,
    playbackRate: 1.0
};

// Load data from sessionStorage (set by selector)
function loadDataFromStorage() {
    try {
        const dataStr = sessionStorage.getItem('analysisData');
        const audioUrl = sessionStorage.getItem('audioUrl');
        
        if (!dataStr || !audioUrl) {
            throw new Error("No se encontraron datos. Por favor regresa al selector.");
        }
        
        analysisData = JSON.parse(dataStr);
        audioElement = new Audio(audioUrl);
        
        // Setup audio event listeners
        audioElement.addEventListener('ended', stopAudio);
        audioElement.addEventListener('timeupdate', updateTimeDisplay);
        audioElement.addEventListener('play', () => {
            isPlaying = true;
            updatePlayPauseButtons();
        });
        audioElement.addEventListener('pause', () => {
            isPlaying = false;
            updatePlayPauseButtons();
        });
        
        // Función para actualizar y enviar estado del audio
        function updateAudioState() {
            if (!audioElement) return;
            
            audioState = {
                currentTime: audioElement.currentTime,
                isPlaying: !audioElement.paused,
                volume: audioElement.volume,
                playbackRate: audioElement.playbackRate
            };
            
            // Guardar en sessionStorage
            sessionStorage.setItem('audioState', JSON.stringify(audioState));
            
            // Enviar a página padre si está en iframe
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({
                    type: 'audioStateUpdate',
                    ...audioState
                }, '*');
            }
        }
        
        // Restaurar estado del audio si existe
        const savedState = sessionStorage.getItem('audioState');
        if (savedState) {
            try {
                const state = JSON.parse(savedState);
                audioState = state;
                
                // Restaurar después de que el audio esté listo
                audioElement.addEventListener('loadedmetadata', () => {
                    audioElement.currentTime = Math.min(state.currentTime || 0, audioElement.duration);
                    audioElement.volume = state.volume || 1.0;
                    audioElement.playbackRate = state.playbackRate || 1.0;
                    
                    // Actualizar controles UI
                    const volumeSlider = document.getElementById('volumeSlider');
                    if (volumeSlider) {
                        volumeSlider.value = (audioElement.volume * 100);
                        const volumeDisplay = document.getElementById('volumeDisplay');
                        if (volumeDisplay) {
                            volumeDisplay.textContent = Math.round(audioElement.volume * 100) + '%';
                        }
                    }
                    
                    const speedSelect = document.getElementById('speedSelect');
                    if (speedSelect) {
                        speedSelect.value = audioElement.playbackRate.toString();
                    }
                    
                    // Si estaba reproduciéndose, continuar
                    if (state.isPlaying) {
                        setTimeout(() => {
                            audioElement.play().catch(e => {
                                console.log('No se pudo reproducir automáticamente (puede requerir interacción del usuario)');
                            });
                        }, 200);
                    }
                }, { once: true });
            } catch (e) {
                console.log('Error restaurando estado del audio:', e);
            }
        }
        
        // Initialize volume (solo si no hay estado guardado)
        if (!savedState) {
            audioElement.volume = 1.0;
        }
        const volumeSlider = document.getElementById('volumeSlider');
        if (volumeSlider) {
            volumeSlider.value = (audioElement.volume * 100);
            setVolume(audioElement.volume * 100);
        }
        
        // Initialize playback speed
        const speedSelect = document.getElementById('speedSelect');
        if (speedSelect) {
            speedSelect.value = audioElement.playbackRate.toString();
            setPlaybackSpeed(audioElement.playbackRate.toString());
        }
        
        // Actualizar estado periódicamente
        audioElement.addEventListener('timeupdate', updateAudioState);
        audioElement.addEventListener('play', updateAudioState);
        audioElement.addEventListener('pause', updateAudioState);
        audioElement.addEventListener('volumechange', updateAudioState);
        audioElement.addEventListener('ratechange', updateAudioState);
        
        // Escuchar mensajes de la página padre
        window.addEventListener('message', (event) => {
            // Restaurar estado del audio
            if (event.data && event.data.type === 'restoreAudioState') {
                const state = event.data.state;
                if (state && audioElement) {
                    // Esperar a que el audio esté listo
                    const restoreState = () => {
                        if (audioElement.readyState >= 1) {
                            audioElement.currentTime = Math.min(state.currentTime || 0, audioElement.duration || Infinity);
                            audioElement.volume = state.volume || 1.0;
                            audioElement.playbackRate = state.playbackRate || 1.0;
                            
                            // Actualizar controles
                            const volSlider = document.getElementById('volumeSlider');
                            if (volSlider) {
                                volSlider.value = (audioElement.volume * 100);
                                const volumeDisplay = document.getElementById('volumeDisplay');
                                if (volumeDisplay) {
                                    volumeDisplay.textContent = Math.round(audioElement.volume * 100) + '%';
                                }
                            }
                            const spdSelect = document.getElementById('speedSelect');
                            if (spdSelect) {
                                spdSelect.value = audioElement.playbackRate.toString();
                            }
                            
                            if (state.isPlaying) {
                                setTimeout(() => {
                                    audioElement.play().catch(e => {
                                        console.log('No se pudo reproducir automáticamente (puede requerir interacción)');
                                    });
                                }, 300);
                            }
                        } else {
                            setTimeout(restoreState, 100);
                        }
                    };
                    restoreState();
                }
            }
            
            // Responder con estado actual del audio
            if (event.data && event.data.type === 'getAudioState') {
                if (audioElement) {
                    updateAudioState();
                }
            }
        });
        
        // Setup seek bar
        const seekBarContainer = document.getElementById('seekBarContainer');
        if (seekBarContainer) {
            seekBarContainer.addEventListener('click', seekToPosition);
        }
        
        // Pre-calculate effects
        effects = [];
        analysisData.beats.forEach(beat => {
            effects.push({ time: beat, type: 'beat', triggered: false });
        });
        analysisData.onsets.forEach(onset => {
            effects.push({ time: onset, type: 'onset', triggered: false });
        });
        if (analysisData.peaks) {
            analysisData.peaks.forEach(peak => {
                effects.push({ time: peak, type: 'peak', triggered: false });
            });
        }
        effects.sort((a, b) => a.time - b.time);
        
        // Update UI
        document.getElementById('bpmDisplay').textContent = analysisData.bpm.toFixed(1);
        document.getElementById('beatsCount').textContent = analysisData.beats.length;
        document.getElementById('onsetsCount').textContent = analysisData.onsets.length;
        
        return true;
    } catch (error) {
        console.error('Error loading data:', error);
        showError(error.message);
        return false;
    }
}

// Initialize canvas
function initCanvas(canvasId) {
    canvas = document.getElementById(canvasId);
    if (!canvas) {
        console.error('Canvas not found:', canvasId);
        return false;
    }
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    return true;
}

// Play audio
function playAudio() {
    if (!audioElement || !analysisData) {
        showError("Datos no cargados correctamente");
        return;
    }
    
    audioElement.play();
    isPlaying = true;
    startVisualization();
    updatePlayPauseButtons();
    const stopBtn = document.getElementById('stopBtn');
    if (stopBtn) stopBtn.disabled = false;
}

// Pause audio
function pauseAudio() {
    if (audioElement) {
        audioElement.pause();
        isPlaying = false;
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        updatePlayPauseButtons();
    }
}

// Stop audio
function stopAudio() {
    if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
    }
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    isPlaying = false;
    resetVisualization();
    updatePlayPauseButtons();
    const stopBtn = document.getElementById('stopBtn');
    if (stopBtn) stopBtn.disabled = true;
    updateTimeDisplay();
    updateSeekBar();
}

// Update play/pause buttons
function updatePlayPauseButtons() {
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    
    if (playBtn && pauseBtn) {
        if (isPlaying && !audioElement.paused) {
            playBtn.style.display = 'none';
            pauseBtn.style.display = 'inline-block';
        } else {
            playBtn.style.display = 'inline-block';
            pauseBtn.style.display = 'none';
        }
    }
}

// Skip forward (10 seconds)
function skipForward() {
    if (audioElement && analysisData) {
        audioElement.currentTime = Math.min(
            audioElement.currentTime + 10,
            analysisData.duration
        );
        // Reset effects around new time
        const newTime = audioElement.currentTime;
        effects.forEach(effect => {
            if (Math.abs(effect.time - newTime) > 0.5) {
                effect.triggered = false;
            }
        });
    }
}

// Skip backward (10 seconds)
function skipBackward() {
    if (audioElement) {
        audioElement.currentTime = Math.max(audioElement.currentTime - 10, 0);
        // Reset effects around new time
        const newTime = audioElement.currentTime;
        effects.forEach(effect => {
            if (Math.abs(effect.time - newTime) > 0.5) {
                effect.triggered = false;
            }
        });
    }
}

// Set volume
function setVolume(value) {
    if (audioElement) {
        audioElement.volume = value / 100;
        const volumeDisplay = document.getElementById('volumeDisplay');
        if (volumeDisplay) {
            volumeDisplay.textContent = Math.round(value) + '%';
        }
    }
}

// Set playback speed
function setPlaybackSpeed(value) {
    if (audioElement) {
        audioElement.playbackRate = parseFloat(value);
    }
}

// Seek to position
function seekToPosition(event) {
    if (!audioElement || !analysisData) return;
    
    const seekBar = event.currentTarget;
    const rect = seekBar.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * analysisData.duration;
    
    audioElement.currentTime = Math.max(0, Math.min(newTime, analysisData.duration));
    
    // Reset effects around new time
    effects.forEach(effect => {
        if (Math.abs(effect.time - newTime) > 0.5) {
            effect.triggered = false;
        }
    });
}

// Update seek bar
function updateSeekBar() {
    if (!audioElement || !analysisData) return;
    
    const seekBar = document.getElementById('seekBar');
    if (seekBar) {
        const progress = (audioElement.currentTime / analysisData.duration) * 100;
        seekBar.style.width = `${progress}%`;
    }
}

// Start visualization loop (to be overridden by each visualizer)
function startVisualization() {
    // Reset triggered flags
    effects.forEach(effect => effect.triggered = false);
    
    // This will be overridden by each visualizer
    animate();
}

// Animation loop (to be overridden)
function animate() {
    if (!isPlaying || !audioElement || audioElement.paused) {
        return;
    }
    
    const currentTime = audioElement.currentTime;
    const progress = (currentTime / analysisData.duration) * 100;
    const timelineProgress = document.getElementById('timelineProgress');
    if (timelineProgress) {
        timelineProgress.style.width = `${progress}%`;
    }
    updateSeekBar();
    
    // Check for effects to trigger
    effects.forEach(effect => {
        const timeDiff = Math.abs(currentTime - effect.time);
        if (timeDiff < 0.1 && !effect.triggered) {
            triggerEffect(effect.type);
            effect.triggered = true;
        }
    });
    
    // Draw visualization (to be implemented by each visualizer)
    drawVisualization(currentTime);
    
    animationId = requestAnimationFrame(animate);
}

// Trigger effect (to be overridden by each visualizer)
function triggerEffect(type) {
    // Override in each visualizer
}

// Draw visualization (to be overridden by each visualizer)
function drawVisualization(currentTime) {
    // Override in each visualizer
}

// Reset visualization (to be overridden)
function resetVisualization() {
    if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    document.getElementById('timelineProgress').style.width = '0%';
}

// Update time display
function updateTimeDisplay() {
    if (!audioElement || !analysisData) return;
    
    const current = formatTime(audioElement.currentTime);
    const total = formatTime(analysisData.duration);
    const timeDisplay = document.getElementById('timeDisplay');
    if (timeDisplay) {
        timeDisplay.textContent = `${current} / ${total}`;
    }
    
    // Update large time display if exists
    const timeDisplayLarge = document.getElementById('timeDisplayLarge');
    if (timeDisplayLarge) {
        timeDisplayLarge.textContent = `${current} / ${total}`;
    }
    
    // Update seek bar
    updateSeekBar();
}

// Format time
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Show error
function showError(message) {
    const errorDiv = document.getElementById('error');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
    }
}

// Hide error
function hideError() {
    const errorDiv = document.getElementById('error');
    if (errorDiv) {
        errorDiv.classList.remove('show');
    }
}

// Handle window resize
window.addEventListener('resize', () => {
    if (canvas) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
});

// Go back to selector
function goBack() {
    window.location.href = 'visualizer-selector.html';
}
