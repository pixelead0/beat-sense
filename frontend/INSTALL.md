# Instalación de Node.js y npm

## Opción 1: Usando nvm (Recomendado)

```bash
# Instalar nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recargar shell
source ~/.bashrc

# Instalar Node.js LTS
nvm install --lts
nvm use --lts

# Verificar instalación
node --version
npm --version
```

## Opción 2: Instalación directa (Ubuntu/Debian)

```bash
# Actualizar sistema
sudo apt update

# Instalar Node.js y npm
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar instalación
node --version
npm --version
```

## Opción 3: Usando snap (Ubuntu)

```bash
sudo snap install node --classic
```

## Después de instalar Node.js

```bash
cd frontend
npm install
npm run dev
```

El servidor se iniciará en http://localhost:8080

