# 🎨 Visualizadores Musicales - Guía Completa

BeatSenseAI incluye **8 visualizadores diferentes** con efectos visuales impresionantes sincronizados con la música.

## 🎯 Selector de Visualizadores

Abre `frontend/visualizer-selector.html` para acceder a todos los visualizadores disponibles.

### Cómo Usar

1. **Carga el JSON**: Sube el archivo JSON del análisis
2. **Carga el Audio**: Sube el archivo de audio correspondiente
3. **Elige un Visualizador**: Haz clic en la tarjeta del visualizador que quieras ver
4. **Disfruta**: Presiona "Reproducir" y disfruta de los efectos

---

## 📊 Visualizadores Disponibles

### 1. 💥 Partículas Explosivas

**Efectos:**
- Explosiones de partículas en cada beat
- Partículas con física realista (gravedad, rotación)
- Efectos de estrella con brillo
- Pulso central basado en BPM
- Múltiples explosiones en círculo en los peaks

**Mejor para:** Música electrónica, EDM, música con beats fuertes

---

### 2. 📊 Espectro de Audio

**Efectos:**
- Barras de frecuencia animadas
- Análisis de audio en tiempo real (si está disponible)
- Gradientes de color por frecuencia
- Efectos de brillo en las barras
- Fallback animado basado en BPM

**Mejor para:** Música con muchos instrumentos, música clásica

---

### 3. ⭕ Círculos Concéntricos

**Efectos:**
- Ondas circulares que se expanden desde el centro
- Círculo central pulsante sincronizado con BPM
- Múltiples ondas simultáneas
- Gradientes radiales suaves

**Mejor para:** Música relajante, ambient, chill

---

### 4. 🌧️ Matrix Musical

**Efectos:**
- Efecto Matrix clásico con caracteres japoneses
- Columnas que caen al ritmo
- Aceleración en los beats
- Estilo cyberpunk con colores verdes
- Caracteres brillantes en la parte superior

**Mejor para:** Música electrónica, techno, cyberpunk

---

### 5. 🌀 Espiral de Energía

**Efectos:**
- Espirales rotantes que se expanden
- Espiral principal con gradiente de colores
- Rotación continua sincronizada
- Efectos psicodélicos
- Múltiples espirales superpuestas

**Mejor para:** Música psicodélica, trance, música experimental

---

### 6. 🌊 Olas del Océano

**Efectos:**
- Simulación de olas fluidas
- Múltiples capas de ondas
- Ripples (ondas circulares) en los beats
- Partículas de espuma
- Fondo oceánico con gradiente

**Mejor para:** Música relajante, ambient, música acuática

---

### 7. ⭐ Estrellas y Galaxias

**Efectos:**
- Campo de estrellas con efecto de parpadeo
- Explosiones de estrellas en los beats
- Nebulosa central pulsante
- Efectos de brillo y sombras
- Visualización cósmica

**Mejor para:** Música espacial, ambient, música épica

---

### 8. 🔥 Fuego y Llamas

**Efectos:**
- Simulación de llamas realistas
- Partículas de fuego que suben
- Base de fuego pulsante
- Gradientes de color naranja/rojo
- Efectos de calor y brillo

**Mejor para:** Música intensa, rock, metal, música con mucha energía

---

## 🎨 Características Comunes

Todos los visualizadores incluyen:

- ✅ **Timeline visual** con marcadores de beats, onsets y peaks
- ✅ **Controles de reproducción** (Play/Stop)
- ✅ **Información en tiempo real** (BPM, tiempo, contadores)
- ✅ **Sincronización precisa** con los timestamps del JSON
- ✅ **Diseño responsive** que se adapta a diferentes tamaños de pantalla
- ✅ **Efectos únicos** para cada tipo de evento (beat, onset, peak)

---

## 🔧 Personalización

Cada visualizador puede personalizarse editando su archivo HTML correspondiente:

- **Colores**: Modifica los valores de color en las funciones `triggerEffect()` y `drawVisualization()`
- **Intensidad**: Ajusta los parámetros de tamaño, velocidad y cantidad de efectos
- **Física**: Modifica la gravedad, velocidad y comportamiento de partículas

---

## 💡 Consejos de Uso

1. **Para mejor rendimiento**: Usa archivos de audio de calidad media (no necesitas máxima calidad)
2. **Para efectos más intensos**: Elige visualizadores con más partículas (Partículas Explosivas, Fuego)
3. **Para efectos suaves**: Elige visualizadores con ondas (Círculos, Olas)
4. **Para pantalla completa**: Presiona F11 en el navegador

---

## 🐛 Solución de Problemas

### Los efectos no se sincronizan

- Verifica que el JSON y el audio correspondan al mismo archivo
- Asegúrate de que los timestamps estén en segundos
- Verifica que la duración del JSON coincida con la del audio

### El visualizador no carga

- Verifica que hayas cargado primero el JSON y el audio en el selector
- Abre la consola del navegador (F12) para ver errores
- Asegúrate de que todos los archivos estén en la misma carpeta

### Los efectos son muy lentos

- Reduce la cantidad de partículas/elementos en el código
- Cierra otras pestañas del navegador
- Usa un navegador más moderno (Chrome, Firefox, Edge)

---

## 🚀 Próximos Visualizadores

Ideas para futuros visualizadores:

- [ ] Visualizador 3D con WebGL
- [ ] Visualizador de ondas de sonido
- [ ] Visualizador tipo "kaleidoscope"
- [ ] Visualizador de barras verticales
- [ ] Visualizador tipo "VU meter"
- [ ] Visualizador de formas geométricas

---

## 📝 Notas Técnicas

- Todos los visualizadores usan HTML5 Canvas
- La sincronización se basa en `audioElement.currentTime`
- Los efectos se activan cuando el tiempo actual está dentro de ±0.1 segundos del timestamp
- El rendimiento depende del navegador y la potencia del dispositivo

---

¡Disfruta de los visualizadores! 🎵✨

