#!/bin/bash
# Script de configuración inicial del proyecto

cd "$(dirname "$0")"

echo "🎵 BeatSenseAI - Configuración Inicial"
echo "======================================"
echo ""

# Crear venv si no existe
if [ ! -d "venv" ]; then
    echo "📦 Creando entorno virtual..."
    python3 -m venv venv
    echo "✅ Entorno virtual creado"
else
    echo "✅ Entorno virtual ya existe"
fi

# Activar venv
echo ""
echo "🔧 Activando entorno virtual..."
source venv/bin/activate

# Actualizar pip
echo ""
echo "⬆️  Actualizando pip..."
pip install --upgrade pip --quiet

# Instalar dependencias
echo ""
echo "📥 Instalando dependencias del proyecto..."
echo "   Esto puede tardar unos minutos..."

# Intentar con configuración de SSL más permisiva si hay problemas
if ! pip install -r backend/requirements.txt; then
    echo ""
    echo "⚠️  Error con SSL. Intentando con --trusted-host..."
    pip install --trusted-host pypi.org --trusted-host pypi.python.org --trusted-host files.pythonhosted.org -r backend/requirements.txt
fi

echo ""
echo "✅ Configuración completada!"
echo ""
echo "📖 Para iniciar el servidor, ejecuta:"
echo "   ./start_server.sh"
echo ""
echo "   O manualmente:"
echo "   source venv/bin/activate"
echo "   cd backend && uvicorn main:app --reload"
echo ""

