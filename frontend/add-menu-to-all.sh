#!/bin/bash
# Script para agregar el menú a todos los visualizadores

MENU_CSS='    <link rel="stylesheet" href="menu.css">'
MENU_HTML='    <nav class="nav-menu">
        <div class="nav-container">
            <a href="index.html" class="nav-link nav-logo">
                <span class="nav-link-icon">🎵</span>
                <span>BeatSenseAI</span>
            </a>
            <button class="menu-toggle" id="menuToggle">☰</button>
            <div class="nav-links">
                <a href="index.html" class="nav-link">
                    <span class="nav-link-icon">📊</span>
                    <span>Análisis</span>
                </a>
                <a href="visualizer-selector.html" class="nav-link">
                    <span class="nav-link-icon">🎨</span>
                    <span>Visualizadores</span>
                </a>
                <a href="visualizer.html" class="nav-link">
                    <span class="nav-link-icon">✨</span>
                    <span>Visualizador Simple</span>
                </a>
            </div>
        </div>
    </nav>'
MENU_JS='    <script src="menu.js"></script>'

echo "✅ Menú ya agregado a index.html, visualizer-selector.html y visualizer-particles.html"
echo "📝 Para agregar a otros visualizadores, ver menu.html como referencia"
