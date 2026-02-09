<template>
  <div class="container">
    <h1>🎨 Visualizadores BeatSenseAI</h1>
    <p class="subtitle">Cambia entre visualizadores sin recargar</p>
    
    <div class="upload-section">
      <p style="margin-bottom: 15px; font-size: 16px;">Carga los archivos necesarios</p>
      <div>
        <input type="file" ref="jsonInput" @change="handleJSON" accept=".json" style="display: none;">
        <button class="upload-btn" @click="$refs.jsonInput.click()">
          📄 Cargar JSON
        </button>
        
        <input type="file" ref="audioInput" @change="handleAudio" accept="audio/*" style="display: none;">
        <button class="upload-btn" @click="$refs.audioInput.click()">
          🎵 Cargar Audio
        </button>
      </div>
      <div class="file-status" :class="{ error: !isReady }">
        <div v-if="analysisData">
          ✅ JSON: {{ analysisData.bpm.toFixed(1) }} BPM, {{ analysisData.beats.length }} beats
        </div>
        <div v-else>❌ JSON no cargado</div>
        <div v-if="audioUrl">
          ✅ Audio cargado
        </div>
        <div v-else>❌ Audio no cargado</div>
      </div>
    </div>
    
    <div v-if="error" class="error show">{{ error }}</div>
    
    <div v-if="isReady" class="visualizer-selector-bar">
      <div class="selector-group">
        <label>Visualizador:</label>
        <select v-model="selectedVisualizer" class="visualizer-select">
          <option value="">Selecciona un visualizador...</option>
          <option value="particles">💥 Partículas Explosivas</option>
          <option value="spectrum">📊 Espectro de Audio</option>
          <option value="circles">⭕ Círculos Concéntricos</option>
          <option value="matrix">🌧️ Matrix Musical</option>
          <option value="spiral">🌀 Espiral de Energía</option>
          <option value="waves">🌊 Olas del Océano</option>
          <option value="stars">⭐ Estrellas y Galaxias</option>
          <option value="fire">🔥 Fuego y Llamas</option>
        </select>
      </div>
    </div>
    
    <div v-if="selectedVisualizer && isReady" class="visualizer-section">
      <div class="header">
        <h2>{{ visualizerTitles[selectedVisualizer] }}</h2>
      </div>
      
      <canvas 
        ref="canvas" 
        id="visualizerCanvas"
        style="width: 100%; height: 600px; background: #000; border-radius: 15px; display: block;"
      ></canvas>
      
      <VisualizerControls 
        :audio="audio"
        :analysis-data="analysisData"
        @seek="handleSeek"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useAudio } from '../composables/useAudio'
import VisualizerControls from '../components/VisualizerControls.vue'
import VisualizerModules from '../utils/visualizer-modules.js'

const jsonInput = ref(null)
const audioInput = ref(null)
const canvas = ref(null)
const ctx = ref(null)

const analysisData = ref(null)
const audioUrl = ref(null)
const selectedVisualizer = ref('')
const error = ref(null)
const animationId = ref(null)
const triggeredEffects = ref(new Set())

const audio = useAudio()

const visualizerTitles = {
  particles: '💥 Partículas Explosivas',
  spectrum: '📊 Espectro de Audio',
  circles: '⭕ Círculos Concéntricos',
  matrix: '🌧️ Matrix Musical',
  spiral: '🌀 Espiral de Energía',
  waves: '🌊 Olas del Océano',
  stars: '⭐ Estrellas y Galaxias',
  fire: '🔥 Fuego y Llamas'
}

const isReady = computed(() => {
  return analysisData.value && audioUrl.value
})

const handleJSON = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  try {
    const text = await file.text()
    analysisData.value = JSON.parse(text)
    
    if (!analysisData.value.beats || !analysisData.value.onsets || !analysisData.value.bpm) {
      throw new Error("JSON inválido: debe contener beats, onsets y bpm")
    }
    
    error.value = null
  } catch (err) {
    error.value = `Error al cargar JSON: ${err.message}`
    analysisData.value = null
  }
}

const handleAudio = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  if (audioUrl.value) {
    URL.revokeObjectURL(audioUrl.value)
  }
  
  audioUrl.value = URL.createObjectURL(file)
  audio.initAudio(audioUrl.value)
  error.value = null
}

const handleSeek = (time) => {
  audio.seek(time)
}

const initCanvas = () => {
  if (!canvas.value) {
    console.warn('Canvas no encontrado')
    return false
  }
  
  try {
    ctx.value = canvas.value.getContext('2d')
    if (!ctx.value) {
      console.error('No se pudo obtener contexto 2d')
      return false
    }
    
    // Asegurar dimensiones válidas
    const width = canvas.value.offsetWidth || 800
    const height = canvas.value.offsetHeight || 600
    
    canvas.value.width = width
    canvas.value.height = height
    
    return true
  } catch (err) {
    console.error('Error inicializando canvas:', err)
    return false
  }
}

const startVisualization = () => {
  if (!selectedVisualizer.value || !analysisData.value || !audio.audioElement.value || !canvas.value || !ctx.value) {
    console.warn('startVisualization: condiciones no cumplidas', {
      hasVisualizer: !!selectedVisualizer.value,
      hasData: !!analysisData.value,
      hasAudio: !!audio.audioElement.value,
      hasCanvas: !!canvas.value,
      hasCtx: !!ctx.value
    })
    return
  }
  
  const module = VisualizerModules[selectedVisualizer.value]
  if (!module) {
    console.error('Módulo no encontrado:', selectedVisualizer.value)
    return
  }
  
  // Asegurar que el canvas esté inicializado
  if (!canvas.value.width || !canvas.value.height) {
    if (!initCanvas()) {
      console.error('No se pudo inicializar el canvas')
      return
    }
  }
  
  // Inicializar módulo
  if (module.init) {
    module.init(canvas.value, ctx.value, analysisData.value)
  }
  
  // Resetear efectos
  triggeredEffects.value.clear()
  
  // Cancelar animación anterior si existe
  if (animationId.value) {
    cancelAnimationFrame(animationId.value)
    animationId.value = null
  }
  
  const animate = () => {
    if (!audio.isPlaying.value || !audio.audioElement.value || !canvas.value || !ctx.value) {
      animationId.value = null
      return
    }
    
    const currentTime = audio.currentTime.value
    
    // Trigger effects (solo una vez por beat/onset)
    analysisData.value.beats.forEach(beat => {
      const key = `beat-${beat.toFixed(3)}`
      if (Math.abs(currentTime - beat) < 0.1 && !triggeredEffects.value.has(key)) {
        if (module.triggerEffect) {
          module.triggerEffect('beat', canvas.value, ctx.value, analysisData.value)
        }
        triggeredEffects.value.add(key)
      }
    })
    
    analysisData.value.onsets.forEach(onset => {
      const key = `onset-${onset.toFixed(3)}`
      if (Math.abs(currentTime - onset) < 0.1 && !triggeredEffects.value.has(key)) {
        if (module.triggerEffect) {
          module.triggerEffect('onset', canvas.value, ctx.value, analysisData.value)
        }
        triggeredEffects.value.add(key)
      }
    })
    
    // Limpiar efectos antiguos
    const keysToDelete = []
    triggeredEffects.value.forEach(key => {
      const parts = key.split('-')
      if (parts.length >= 2) {
        const timeValue = parseFloat(parts[1])
        if (Math.abs(currentTime - timeValue) > 1.0) {
          keysToDelete.push(key)
        }
      }
    })
    keysToDelete.forEach(key => triggeredEffects.value.delete(key))
    
    // Draw visualization
    if (module.drawVisualization) {
      try {
        module.drawVisualization(currentTime, canvas.value, ctx.value, analysisData.value)
      } catch (err) {
        console.error('Error en drawVisualization:', err)
        animationId.value = null
        return
      }
    }
    
    animationId.value = requestAnimationFrame(animate)
  }
  
  animate()
}

watch(selectedVisualizer, (newVal, oldVal) => {
  if (newVal && isReady.value) {
    // Detener animación anterior
    if (animationId.value) {
      cancelAnimationFrame(animationId.value)
      animationId.value = null
    }
    
    // Limpiar efectos anteriores
    triggeredEffects.value.clear()
    
    // Limpiar canvas del visualizador anterior
    if (oldVal && canvas.value && ctx.value) {
      const oldModule = VisualizerModules[oldVal]
      if (oldModule && oldModule.resetVisualization) {
        oldModule.resetVisualization(canvas.value, ctx.value)
      } else {
        ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height)
      }
    }
    
    // Esperar a que el canvas esté en el DOM y reinicializar
    nextTick(() => {
      setTimeout(() => {
        if (!canvas.value) {
          console.error('Canvas no disponible después de nextTick')
          return
        }
        
        if (!initCanvas()) {
          console.error('No se pudo inicializar el canvas')
          return
        }
        
        const module = VisualizerModules[newVal]
        if (!module) {
          error.value = `Visualizador "${newVal}" no encontrado`
          console.error('Módulo no encontrado:', newVal, 'Disponibles:', Object.keys(VisualizerModules))
          return
        }
        
        console.log('Inicializando visualizador:', newVal)
        
        // Inicializar nuevo módulo
        if (module.init) {
          try {
            module.init(canvas.value, ctx.value, analysisData.value)
          } catch (err) {
            console.error('Error en init del módulo:', err)
            error.value = `Error inicializando visualizador: ${err.message}`
            return
          }
        }
        
        // Limpiar canvas
        if (module.resetVisualization) {
          try {
            module.resetVisualization(canvas.value, ctx.value)
          } catch (err) {
            console.error('Error en resetVisualization:', err)
          }
        } else {
          ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height)
        }
        
        // Dibujar frame inicial siempre
        if (module.drawVisualization) {
          const currentTime = audio.audioElement.value ? audio.currentTime.value : 0
          try {
            console.log('Dibujando frame inicial para:', newVal, 'tiempo:', currentTime, 'canvas:', canvas.value.width, 'x', canvas.value.height)
            module.drawVisualization(currentTime, canvas.value, ctx.value, analysisData.value)
            console.log('✅ Frame inicial dibujado correctamente')
          } catch (err) {
            console.error('Error dibujando frame inicial:', err)
            error.value = `Error al renderizar visualizador: ${err.message}`
          }
        } else {
          console.warn('Módulo no tiene función drawVisualization')
        }
        
        // Si el audio está reproduciéndose, reiniciar visualización
        if (audio.isPlaying.value) {
          startVisualization()
        }
      }, 150)
    })
  } else if (!newVal) {
    // Si no hay visualizador seleccionado, limpiar
    if (animationId.value) {
      cancelAnimationFrame(animationId.value)
      animationId.value = null
    }
    if (canvas.value && ctx.value) {
      ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height)
    }
  }
})

watch(() => audio.isPlaying.value, (playing, wasPlaying) => {
  if (playing && selectedVisualizer.value && isReady.value) {
    // Reiniciar efectos cuando se reanuda
    if (!wasPlaying) {
      triggeredEffects.value.clear()
    }
    startVisualization()
  } else if (animationId.value) {
    cancelAnimationFrame(animationId.value)
    animationId.value = null
  }
})

onMounted(() => {
  const handleResize = () => {
    if (canvas.value && selectedVisualizer.value) {
      initCanvas()
      // Reinicializar módulo después de resize
      const module = VisualizerModules[selectedVisualizer.value]
      if (module && module.init) {
        module.init(canvas.value, ctx.value, analysisData.value)
      }
      // Si está reproduciéndose, reiniciar visualización
      if (audio.isPlaying.value) {
        startVisualization()
      }
    }
  }
  
  window.addEventListener('resize', handleResize)
  
  // Cleanup
  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })
})

onUnmounted(() => {
  if (animationId.value) {
    cancelAnimationFrame(animationId.value)
  }
  if (audioUrl.value) {
    URL.revokeObjectURL(audioUrl.value)
  }
})
</script>

<style scoped>
.upload-section {
  border: 3px dashed #667eea;
  border-radius: 15px;
  padding: 30px;
  text-align: center;
  margin-bottom: 30px;
  background: #f8f9ff;
}

.upload-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 12px 30px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  cursor: pointer;
  margin: 5px;
  transition: transform 0.2s;
}

.upload-btn:hover {
  transform: scale(1.05);
}

.file-status {
  padding: 10px;
  background: #e8f5e9;
  border-radius: 8px;
  font-size: 12px;
  color: #2e7d32;
  margin-top: 15px;
}

.file-status.error {
  background: #ffebee;
  color: #c62828;
}

.visualizer-selector-bar {
  background: #f8f9ff;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.visualizer-select {
  padding: 10px 20px;
  border: 2px solid #667eea;
  border-radius: 8px;
  background: white;
  color: #333;
  font-size: 14px;
  cursor: pointer;
  min-width: 250px;
}

.visualizer-section {
  margin-top: 20px;
}

#visualizerCanvas {
  width: 100%;
  height: 600px;
  background: #000;
  border-radius: 15px;
  display: block;
}

.error {
  background: #f8d7da;
  color: #721c24;
  padding: 15px;
  border-radius: 8px;
  margin: 20px 0;
  display: none;
}

.error.show {
  display: block;
}
</style>

