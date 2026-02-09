#!/bin/bash
# Script para iniciar el servidor BeatSenseAI con venv

cd "$(dirname "$0")"

# Activar entorno virtual
if [ ! -d "venv" ]; then
    echo "❌ Entorno virtual no encontrado. Creando..."
    python3 -m venv venv
    echo "✅ Entorno virtual creado"
fi

echo "🔧 Activando entorno virtual..."
source venv/bin/activate

# Verificar si las dependencias están instaladas
if ! python -c "import fastapi" 2>/dev/null; then
    echo "📦 Instalando dependencias..."
    pip install -r backend/requirements.txt
fi

# Iniciar servidor
echo "🚀 Iniciando servidor BeatSenseAI..."
echo "📍 Servidor disponible en: http://localhost:8000"
echo "📖 Documentación API: http://localhost:8000/docs"
echo ""
echo "Presiona CTRL+C para detener el servidor"
echo ""

cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000

