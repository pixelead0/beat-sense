# 🎨 Guía del Visualizador con Efectos Sincronizados

## Descripción

El visualizador permite cargar un archivo JSON de análisis y su audio correspondiente para reproducir la música con efectos visuales sincronizados con los beats, onsets y peaks detectados.

## Cómo Usar

### Paso 1: Obtener el JSON de Análisis

Primero necesitas analizar un archivo de audio para obtener el JSON:

1. **Opción A: Usar el frontend principal**
   - Abre `frontend/index.html`
   - Sube un archivo de audio
   - Haz clic en "Export JSON"
   - Guarda el archivo JSON

2. **Opción B: Usar la API directamente**
   ```bash
   curl -X POST "http://localhost:8000/analyze" \
     -F "file=@audio.mp3" \
     > analisis.json
   ```

### Paso 2: Cargar en el Visualizador

1. Abre `frontend/visualizer.html` en tu navegador
2. Haz clic en "📄 Cargar JSON" y selecciona el archivo JSON del análisis
3. Haz clic en "🎵 Cargar Audio" y selecciona el mismo archivo de audio que analizaste
4. Haz clic en "▶️ Reproducir" para iniciar la visualización

## Efectos Visuales

### Beats (Pulso Rojo)
- **Efecto**: Círculo que se expande desde el centro
- **Color**: Rojo (#ff6b6b)
- **Cuándo**: En cada timestamp de beat detectado

### Onsets (Partículas Verdes)
- **Efecto**: Partículas que explotan desde el centro
- **Color**: Verde azulado (#4ecdc4)
- **Cuándo**: En cada timestamp de onset detectado

### Peaks (Flash Amarillo)
- **Efecto**: Flash de pantalla completo
- **Color**: Amarillo (#ffd93d)
- **Cuándo**: En cada timestamp de energy peak detectado

## Características

- **Timeline Visual**: Barra de progreso con marcadores de colores para cada tipo de evento
- **Sincronización Precisa**: Efectos se activan exactamente en los timestamps del JSON
- **Controles de Reproducción**: Play, Stop, y visualización del tiempo actual
- **Información en Tiempo Real**: Muestra BPM, tiempo actual, y contadores de eventos

## Estructura del JSON Requerido

El JSON debe seguir este formato:

```json
{
  "bpm": 120.0,
  "beats": [0.52, 1.04, 1.56, ...],
  "onsets": [0.51, 0.99, 1.50, ...],
  "peaks": [2.13, 7.24, ...],
  "duration": 180.5
}
```

## Personalización

### Modificar Efectos

Puedes personalizar los efectos editando las funciones en `visualizer.html`:

- `triggerEffect(type)`: Define qué efecto se activa para cada tipo
- `createPulse()`: Crea el efecto de pulso para beats
- `createParticles()`: Crea partículas para onsets
- `createFlash()`: Crea el flash para peaks
- `drawVisualization()`: Renderiza todos los efectos en el canvas

### Agregar Nuevos Efectos

```javascript
function triggerEffect(type) {
    if (type === 'beat') {
        // Tu efecto personalizado aquí
        createCustomEffect();
    }
    // ... otros tipos
}
```

## Solución de Problemas

### Los efectos no se sincronizan correctamente

- Verifica que el JSON y el audio correspondan al mismo archivo
- Asegúrate de que los timestamps en el JSON estén en segundos
- Verifica que la duración del JSON coincida con la del audio

### El audio no se reproduce

- Verifica que el navegador soporte el formato de audio (MP3, WAV, etc.)
- Algunos navegadores requieren interacción del usuario antes de reproducir audio
- Asegúrate de hacer clic en "Reproducir" después de cargar los archivos

### Los efectos no se ven

- Verifica que el canvas tenga tamaño (debe ser visible en pantalla)
- Abre la consola del navegador (F12) para ver errores
- Verifica que el JSON tenga los campos `beats`, `onsets`, y `peaks`

## Ejemplo de Uso Completo

```bash
# 1. Analizar audio
curl -X POST "http://localhost:8000/analyze" \
  -F "file=@mi_cancion.mp3" \
  > analisis.json

# 2. Abrir visualizador
# Abre frontend/visualizer.html en el navegador

# 3. Cargar archivos
# - Carga analisis.json
# - Carga mi_cancion.mp3
# - Presiona Reproducir
```

## Integración con Otros Proyectos

El visualizador puede integrarse fácilmente en otros proyectos:

1. **Cargar JSON desde URL:**
   ```javascript
   const response = await fetch('/api/analysis/123');
   const data = await response.json();
   analysisData = data;
   ```

2. **Cargar audio desde URL:**
   ```javascript
   audioElement = new Audio('/audio/song.mp3');
   ```

3. **Integrar en React/Vue:**
   - Extrae la lógica de visualización a un componente
   - Usa hooks/state management para los datos
   - Mantén el canvas y la lógica de efectos igual

## Mejoras Futuras

- [ ] Soporte para múltiples pistas de audio
- [ ] Efectos 3D usando WebGL
- [ ] Personalización de colores y efectos desde UI
- [ ] Exportar video de la visualización
- [ ] Modo de pantalla completa
- [ ] Sincronización con múltiples visualizadores

