<template>
  <div class="container">
    <h1>✨ Visualizador Simple</h1>
    <p class="subtitle">Visualización básica de beats y onsets</p>
    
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
    </div>
    
    <div v-if="error" class="error show">{{ error }}</div>
    
    <div v-if="analysisData && audioUrl" class="visualizer-section">
      <canvas ref="canvas" id="visualizerCanvas"></canvas>
      
      <VisualizerControls 
        :audio="audio"
        :analysis-data="analysisData"
        @seek="handleSeek"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useAudio } from '../composables/useAudio'
import VisualizerControls from '../components/VisualizerControls.vue'

const jsonInput = ref(null)
const audioInput = ref(null)
const canvas = ref(null)
const ctx = ref(null)

const analysisData = ref(null)
const audioUrl = ref(null)
const error = ref(null)
const animationId = ref(null)

const audio = useAudio()

const handleJSON = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  try {
    const text = await file.text()
    analysisData.value = JSON.parse(text)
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
  if (!canvas.value) return false
  
  ctx.value = canvas.value.getContext('2d')
  canvas.value.width = canvas.value.offsetWidth
  canvas.value.height = canvas.value.offsetHeight
  
  return true
}

const drawVisualization = (currentTime) => {
  if (!ctx.value || !canvas.value || !analysisData.value) return
  
  // Fondo
  ctx.value.fillStyle = '#000'
  ctx.value.fillRect(0, 0, canvas.value.width, canvas.value.height)
  
  // Dibujar beats
  analysisData.value.beats.forEach(beat => {
    const x = (beat / analysisData.value.duration) * canvas.value.width
    const timeDiff = Math.abs(currentTime - beat)
    
    if (timeDiff < 0.2) {
      const alpha = 1 - (timeDiff / 0.2)
      ctx.value.fillStyle = `rgba(255, 107, 107, ${alpha})`
      ctx.value.fillRect(x - 2, 0, 4, canvas.value.height)
    }
  })
  
  // Dibujar onsets
  analysisData.value.onsets.forEach(onset => {
    const x = (onset / analysisData.value.duration) * canvas.value.width
    const timeDiff = Math.abs(currentTime - onset)
    
    if (timeDiff < 0.15) {
      const alpha = 1 - (timeDiff / 0.15)
      ctx.value.fillStyle = `rgba(78, 205, 196, ${alpha})`
      ctx.value.fillRect(x - 1, 0, 2, canvas.value.height)
    }
  })
  
  // Línea de tiempo actual
  const currentX = (currentTime / analysisData.value.duration) * canvas.value.width
  ctx.value.strokeStyle = '#fff'
  ctx.value.lineWidth = 2
  ctx.value.beginPath()
  ctx.value.moveTo(currentX, 0)
  ctx.value.lineTo(currentX, canvas.value.height)
  ctx.value.stroke()
}

const startVisualization = () => {
  if (!analysisData.value || !audio.audioElement.value) return
  
  const animate = () => {
    if (!audio.isPlaying.value) {
      animationId.value = null
      return
    }
    
    drawVisualization(audio.currentTime.value)
    animationId.value = requestAnimationFrame(animate)
  }
  
  animate()
}

watch(() => audio.isPlaying.value, (playing) => {
  if (playing) {
    startVisualization()
  } else if (animationId.value) {
    cancelAnimationFrame(animationId.value)
    animationId.value = null
  }
})

onMounted(() => {
  initCanvas()
  window.addEventListener('resize', () => {
    initCanvas()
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

#visualizerCanvas {
  width: 100%;
  height: 600px;
  background: #000;
  border-radius: 15px;
  display: block;
  margin-bottom: 20px;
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

