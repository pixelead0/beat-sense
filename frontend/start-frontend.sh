#!/bin/bash
# Script para iniciar servidor frontend simple

cd "$(dirname "$0")"

PORT=${1:-8080}

echo "🚀 Iniciando servidor frontend en http://localhost:$PORT"
echo ""
echo "📁 Archivos disponibles:"
echo "   - index.html (Análisis de audio)"
echo "   - visualizer-selector.html (Selector de visualizadores)"
echo "   - visualizer-*.html (Visualizadores individuales)"
echo ""
echo "🌐 Abre en tu navegador:"
echo "   http://localhost:$PORT/index.html"
echo "   o"
echo "   http://localhost:$PORT/visualizer-selector.html"
echo ""
echo "Presiona CTRL+C para detener el servidor"
echo ""

python3 -m http.server $PORT

