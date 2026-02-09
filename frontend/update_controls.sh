#!/bin/bash
# Script para actualizar controles en todos los visualizadores

CONTROLS_TEMPLATE='        <!-- Controles de audio mejorados -->
        <div class="audio-controls">
            <!-- Barra de progreso interactiva -->
            <div class="seek-bar-container" id="seekBarContainer">
                <div class="seek-bar" id="seekBar">
                    <div class="seek-bar-handle"></div>
                </div>
            </div>
            
            <!-- Controles principales -->
            <div class="control-group">
                <button class="control-btn secondary" onclick="skipBackward()" title="Retroceder 10s">⏪ -10s</button>
                <button class="control-btn" id="playBtn" onclick="playAudio()">▶️ Reproducir</button>
                <button class="control-btn pause" id="pauseBtn" onclick="pauseAudio()" style="display: none;">⏸️ Pausa</button>
                <button class="control-btn secondary" onclick="skipForward()" title="Avanzar 10s">+10s ⏩</button>
                <button class="control-btn stop" id="stopBtn" onclick="stopAudio()">⏹️ Detener</button>
            </div>
            
            <!-- Controles secundarios -->
            <div class="control-group">
                <label>Volumen:</label>
                <div class="volume-control">
                    <span>🔇</span>
                    <input type="range" id="volumeSlider" class="volume-slider" min="0" max="100" value="100" 
                           oninput="setVolume(this.value)" onchange="setVolume(this.value)">
                    <span>🔊</span>
                    <span id="volumeDisplay" style="min-width: 50px; text-align: center;">100%</span>
                </div>
            </div>
            
            <div class="control-group">
                <label>Velocidad:</label>
                <div class="speed-control">
                    <select id="speedSelect" class="speed-select" onchange="setPlaybackSpeed(this.value)">
                        <option value="0.5">0.5x</option>
                        <option value="0.75">0.75x</option>
                        <option value="1.0" selected>1.0x (Normal)</option>
                        <option value="1.25">1.25x</option>
                        <option value="1.5">1.5x</option>
                        <option value="2.0">2.0x</option>
                    </select>
                </div>
                <div class="time-display-large" id="timeDisplayLarge">0:00 / 0:00</div>
            </div>
        </div>'

for file in visualizer-*.html; do
    if [ "$file" != "visualizer-selector.html" ] && [ "$file" != "visualizer-controls-template.html" ]; then
        echo "Actualizando $file..."
        # Esto es solo para mostrar, necesito hacerlo con sed o similar
    fi
done
