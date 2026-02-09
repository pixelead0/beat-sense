import { ref, computed } from 'vue'

export function useAudio() {
  const audioElement = ref(null)
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const volume = ref(1.0)
  const playbackRate = ref(1.0)

  const initAudio = (url) => {
    if (audioElement.value) {
      audioElement.value.pause()
      audioElement.value = null
    }

    audioElement.value = new Audio(url)
    
    audioElement.value.addEventListener('timeupdate', () => {
      currentTime.value = audioElement.value.currentTime
    })

    audioElement.value.addEventListener('loadedmetadata', () => {
      duration.value = audioElement.value.duration
    })

    audioElement.value.addEventListener('play', () => {
      isPlaying.value = true
    })

    audioElement.value.addEventListener('pause', () => {
      isPlaying.value = false
    })

    audioElement.value.addEventListener('ended', () => {
      isPlaying.value = false
      currentTime.value = 0
    })

    audioElement.value.volume = volume.value
    audioElement.value.playbackRate = playbackRate.value
  }

  const play = async () => {
    if (audioElement.value) {
      try {
        await audioElement.value.play()
        isPlaying.value = true
      } catch (error) {
        console.error('Error playing audio:', error)
      }
    }
  }

  const pause = () => {
    if (audioElement.value) {
      audioElement.value.pause()
      isPlaying.value = false
    }
  }

  const stop = () => {
    if (audioElement.value) {
      audioElement.value.pause()
      audioElement.value.currentTime = 0
      isPlaying.value = false
      currentTime.value = 0
    }
  }

  const seek = (time) => {
    if (audioElement.value) {
      audioElement.value.currentTime = Math.max(0, Math.min(time, duration.value))
    }
  }

  const setVolume = (value) => {
    volume.value = Math.max(0, Math.min(1, value))
    if (audioElement.value) {
      audioElement.value.volume = volume.value
    }
  }

  const setPlaybackRate = (rate) => {
    playbackRate.value = rate
    if (audioElement.value) {
      audioElement.value.playbackRate = rate
    }
  }

  const skipForward = (seconds = 10) => {
    if (audioElement.value) {
      seek(currentTime.value + seconds)
    }
  }

  const skipBackward = (seconds = 10) => {
    if (audioElement.value) {
      seek(currentTime.value - seconds)
    }
  }

  const progress = computed(() => {
    return duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0
  })

  return {
    audioElement,
    isPlaying,
    currentTime,
    duration,
    volume,
    playbackRate,
    progress,
    initAudio,
    play,
    pause,
    stop,
    seek,
    setVolume,
    setPlaybackRate,
    skipForward,
    skipBackward
  }
}

