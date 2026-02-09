<template>
  <div class="container">
    <h1>🎵 BeatSenseAI</h1>
    <p class="subtitle">AI-powered music analysis for rhythm games</p>
    
    <div class="upload-section" 
         :class="{ dragover: isDragging }"
         @drop.prevent="handleDrop"
         @dragover.prevent="isDragging = true"
         @dragleave.prevent="isDragging = false">
      <p style="margin-bottom: 20px; font-size: 18px;">Upload an audio file to analyze</p>
      <input type="file" ref="fileInput" @change="handleFileSelect" accept="audio/*" style="display: none;">
      <button class="upload-btn" @click="$refs.fileInput.click()">
        Choose Audio File
      </button>
      <p style="margin-top: 15px; color: #666; font-size: 14px;">
        Supports: MP3, WAV, FLAC, M4A, OGG, AAC
      </p>
    </div>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p style="margin-top: 15px;">Analyzing audio...</p>
    </div>
    
    <div v-if="error" class="error show">
      {{ error }}
    </div>
    
    <div v-if="results" class="results">
      <h2>Analysis Results</h2>
      <div class="result-grid">
        <div class="result-item">
          <div class="result-label">BPM</div>
          <div class="result-value">{{ results.bpm.toFixed(1) }}</div>
        </div>
        <div class="result-item">
          <div class="result-label">Duration</div>
          <div class="result-value">{{ formatTime(results.duration) }}</div>
        </div>
        <div class="result-item">
          <div class="result-label">Beats</div>
          <div class="result-value">{{ results.beats.length }}</div>
        </div>
        <div class="result-item">
          <div class="result-label">Onsets</div>
          <div class="result-value">{{ results.onsets.length }}</div>
        </div>
      </div>
      
      <div class="actions">
        <button class="action-btn" @click="downloadJSON">📥 Download JSON</button>
        <router-link to="/visualizers" class="action-btn">
          🎨 Open Visualizers
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const fileInput = ref(null)
const loading = ref(false)
const error = ref(null)
const results = ref(null)
const isDragging = ref(false)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    uploadFile(file)
  }
}

const handleDrop = (event) => {
  isDragging.value = false
  const file = event.dataTransfer.files[0]
  if (file && file.type.startsWith('audio/')) {
    uploadFile(file)
  }
}

const uploadFile = async (file) => {
  loading.value = true
  error.value = null
  results.value = null
  
  try {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await axios.post(`${API_URL}/analyze`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    
    results.value = response.data
  } catch (err) {
    error.value = err.response?.data?.detail || 'Error analyzing audio file'
    console.error('Upload error:', err)
  } finally {
    loading.value = false
  }
}

const downloadJSON = () => {
  if (!results.value) return
  
  const dataStr = JSON.stringify(results.value, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'analysis.json'
  link.click()
  URL.revokeObjectURL(url)
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.upload-section {
  border: 3px dashed #667eea;
  border-radius: 15px;
  padding: 40px;
  text-align: center;
  margin-bottom: 30px;
  transition: all 0.3s;
}

.upload-section:hover {
  background: #f8f9ff;
  border-color: #764ba2;
}

.upload-section.dragover {
  background: #e8ebff;
  border-color: #764ba2;
}

.upload-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 15px 40px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  cursor: pointer;
  transition: transform 0.2s;
}

.upload-btn:hover {
  transform: scale(1.05);
}

.loading {
  text-align: center;
  padding: 40px;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error {
  background: #f8d7da;
  color: #721c24;
  padding: 15px;
  border-radius: 8px;
  margin-top: 20px;
  display: none;
}

.error.show {
  display: block;
}

.results {
  margin-top: 30px;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 30px 0;
}

.result-item {
  background: #f8f9ff;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
}

.result-label {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
}

.result-value {
  color: #667eea;
  font-size: 2em;
  font-weight: bold;
}

.actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 30px;
}

.action-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 12px 30px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  transition: transform 0.2s;
}

.action-btn:hover {
  transform: scale(1.05);
}
</style>

