# 🌐 Servidor Frontend - Guía Rápida

## ¿Necesito un servidor?

**Respuesta corta: Sí, es recomendable usar un servidor.**

### ¿Por qué?

Los archivos HTML del frontend:
- ✅ **Pueden abrirse directamente** (doble clic) - Funciona básicamente
- ⚠️ **Pero es mejor con servidor** - Evita problemas de CORS y rutas

### Problemas al abrir directamente (file://)

1. **Rutas relativas**: Los archivos CSS/JS pueden no cargarse correctamente
2. **CORS**: Algunos navegadores bloquean recursos locales
3. **sessionStorage**: Funciona, pero puede tener limitaciones
4. **Fetch API**: Puede tener restricciones en algunos navegadores

### Solución: Servidor Simple

## 🚀 Opción 1: Script Automático (Recomendado)

```bash
cd frontend
./start-frontend.sh
```

O especifica un puerto:
```bash
./start-frontend.sh 3000
```

## 🚀 Opción 2: Python (Simple)

```bash
cd frontend
python3 -m http.server 8080
```

Luego abre: `http://localhost:8080/index.html`

## 🚀 Opción 3: Node.js (si tienes npm)

```bash
cd frontend
npx http-server -p 8080
```

## 🚀 Opción 4: PHP (si tienes PHP)

```bash
cd frontend
php -S localhost:8080
```

## 📋 Archivos Disponibles

Una vez que el servidor esté corriendo:

- **http://localhost:8080/index.html**
  - Análisis de audio principal
  - Sube audio y obtén JSON

- **http://localhost:8080/visualizer-selector.html**
  - Selector de visualizadores
  - Carga JSON y audio, elige visualizador

- **http://localhost:8080/visualizer-particles.html**
  - Visualizador de partículas (y otros)
  - Se abre automáticamente desde el selector

## 🔧 Configuración Completa

### Terminal 1: Backend
```bash
cd backend
source ../venv/bin/activate
uvicorn main:app --reload
```

### Terminal 2: Frontend
```bash
cd frontend
python3 -m http.server 8080
```

### Navegador
- Abre: `http://localhost:8080/index.html`
- O: `http://localhost:8080/visualizer-selector.html`

## ⚠️ Nota sobre index.html

El `index.html` hace fetch a `http://localhost:8000` (el backend). Asegúrate de que:
1. El backend esté corriendo en el puerto 8000
2. O cambia `API_URL` en el código si usas otro puerto

## ✅ Verificación

Si todo funciona correctamente, deberías ver:
- ✅ Los estilos CSS cargados (colores, diseño)
- ✅ Los scripts JS funcionando (botones, interacciones)
- ✅ Sin errores en la consola del navegador (F12)

## 🐛 Problemas Comunes

### "Failed to load resource"
- **Solución**: Usa un servidor en lugar de abrir directamente

### "CORS policy"
- **Solución**: El backend ya tiene CORS habilitado, pero asegúrate de usar el servidor frontend

### "Cannot GET /"
- **Solución**: Especifica el archivo: `http://localhost:8080/index.html`

---

**Recomendación Final**: Siempre usa un servidor para desarrollo. Es más confiable y evita problemas.

