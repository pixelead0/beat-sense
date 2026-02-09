#!/bin/bash
# Script para iniciar servidor frontend con Vite

cd "$(dirname "$0")"

# Verificar si node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

PORT=${1:-8080}

echo "🚀 Iniciando servidor frontend con Vite en http://localhost:$PORT"
echo ""
echo "🌐 Abre en tu navegador:"
echo "   http://localhost:$PORT"
echo ""
echo "Presiona CTRL+C para detener el servidor"
echo ""

npm run dev -- --port $PORT
