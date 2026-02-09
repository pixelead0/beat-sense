#!/bin/bash
# Script para instalar Node.js y npm

echo "🔍 Verificando Node.js..."

if command -v node &> /dev/null; then
    echo "✅ Node.js ya está instalado: $(node --version)"
    echo "✅ npm versión: $(npm --version)"
    exit 0
fi

echo "📦 Node.js no encontrado. Instalando..."

# Detectar sistema operativo
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
else
    echo "❌ No se pudo detectar el sistema operativo"
    exit 1
fi

echo "🖥️  Sistema detectado: $OS"

# Instalar según el sistema
case $OS in
    ubuntu|debian)
        echo "📥 Instalando Node.js desde NodeSource..."
        curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
        sudo apt-get install -y nodejs
        ;;
    fedora|rhel|centos)
        echo "📥 Instalando Node.js desde NodeSource..."
        curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
        sudo yum install -y nodejs
        ;;
    *)
        echo "⚠️  Sistema no soportado automáticamente"
        echo "Por favor instala Node.js manualmente desde: https://nodejs.org/"
        exit 1
        ;;
esac

# Verificar instalación
if command -v node &> /dev/null; then
    echo "✅ Node.js instalado: $(node --version)"
    echo "✅ npm instalado: $(npm --version)"
    echo ""
    echo "🚀 Ahora puedes ejecutar:"
    echo "   cd frontend"
    echo "   npm install"
    echo "   npm run dev"
else
    echo "❌ Error en la instalación"
    exit 1
fi

