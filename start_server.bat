@echo off
REM Script para iniciar el servidor BeatSenseAI con venv (Windows)

cd /d "%~dp0"

REM Activar entorno virtual
if not exist "venv" (
    echo ❌ Entorno virtual no encontrado. Creando...
    python -m venv venv
    echo ✅ Entorno virtual creado
)

echo 🔧 Activando entorno virtual...
call venv\Scripts\activate.bat

REM Verificar si las dependencias están instaladas
python -c "import fastapi" 2>nul
if errorlevel 1 (
    echo 📦 Instalando dependencias...
    pip install -r backend\requirements.txt
)

REM Iniciar servidor
echo.
echo 🚀 Iniciando servidor BeatSenseAI...
echo 📍 Servidor disponible en: http://localhost:8000
echo 📖 Documentación API: http://localhost:8000/docs
echo.
echo Presiona CTRL+C para detener el servidor
echo.

cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000

