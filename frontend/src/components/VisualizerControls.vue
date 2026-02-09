<template>
  <div class="audio-controls">
    <div class="seek-bar-container" @click="handleSeekClick">
      <div class="seek-bar" :style="{ width: progress + '%' }">
        <div class="seek-bar-handle"></div>
      </div>
    </div>
    
    <div class="control-group">
      <button class="control-btn secondary" @click="skipBackward" title="Retroceder 10s">
        ⏪ -10s
      </button>
      <button v-if="!isPlaying" class="control-btn" @click="play">
        ▶️ Reproducir
      </button>
      <button v-else class="control-btn pause" @click="pause">
        ⏸️ Pausa
      </button>
      <button class="control-btn secondary" @click="skipForward" title="Avanzar 10s">
        +10s ⏩
      </button>
      <button class="control-btn stop" @click="stop" :disabled="!isPlaying">
        ⏹️ Detener
      </button>
    </div>
    
    <div class="control-group">
      <div class="volume-control">
        <i :class="volumeIcon" @click="toggleMute"></i>
        <input 
          type="range" 
          v-model.number="volumeValue" 
          min="0" 
          max="100" 
          class="volume-slider"
          @input="updateVolume"
        >
        <span>{{ Math.round(volumeValue) }}%</span>
      </div>
      
      <select v-model.number="speedValue" @change="updateSpeed" class="speed-select">
        <option :value="0.5">0.5x</option>
        <option :value="0.75">0.75x</option>
        <option :value="1.0">1.0x</option>
        <option :value="1.25">1.25x</option>
        <option :value="1.5">1.5x</option>
        <option :value="2.0">2.0x</option>
      </select>
      
      <div class="time-display-large">
        {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  audio: {
    type: Object,
    required: true
  },
  analysisData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['seek'])

const volumeValue = ref(100)
const speedValue = ref(1.0)
const volumeBeforeMute = ref(100)

const isPlaying = computed(() => props.audio.isPlaying.value)
const currentTime = computed(() => props.audio.currentTime.value)
const duration = computed(() => props.analysisData?.duration || props.audio.duration.value)
const progress = computed(() => props.audio.progress.value)

const volumeIcon = computed(() => {
  if (volumeValue.value === 0) return 'fas fa-volume-mute'
  if (volumeValue.value < 50) return 'fas fa-volume-down'
  return 'fas fa-volume-up'
})

watch(() => props.audio.volume.value, (vol) => {
  volumeValue.value = Math.round(vol * 100)
})

watch(() => props.audio.playbackRate.value, (rate) => {
  speedValue.value = rate
})

const play = () => {
  props.audio.play()
}

const pause = () => {
  props.audio.pause()
}

const stop = () => {
  props.audio.stop()
}

const skipForward = () => {
  props.audio.skipForward(10)
}

const skipBackward = () => {
  props.audio.skipBackward(10)
}

const updateVolume = () => {
  props.audio.setVolume(volumeValue.value / 100)
  if (volumeValue.value > 0) {
    volumeBeforeMute.value = volumeValue.value
  }
}

const toggleMute = () => {
  if (volumeValue.value > 0) {
    volumeBeforeMute.value = volumeValue.value
    volumeValue.value = 0
  } else {
    volumeValue.value = volumeBeforeMute.value
  }
  updateVolume()
}

const updateSpeed = () => {
  props.audio.setPlaybackRate(speedValue.value)
}

const handleSeekClick = (event) => {
  if (!props.analysisData) return
  
  const container = event.currentTarget
  const clickX = event.clientX - container.getBoundingClientRect().left
  const newTime = (clickX / container.offsetWidth) * duration.value
  emit('seek', newTime)
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>

<style scoped>
@import '../assets/visualizer-common.css';
</style>

