<template>
  <nav class="nav-menu">
    <div class="nav-container">
      <router-link to="/" class="nav-link nav-logo">
        <span class="nav-link-icon">🎵</span>
        <span>BeatSenseAI</span>
      </router-link>
      
      <button class="menu-toggle" @click="toggleMenu" :class="{ active: menuOpen }">
        ☰
      </button>
      
      <div class="nav-links" :class="{ open: menuOpen }">
        <router-link to="/analysis" class="nav-link" @click="closeMenu">
          <span class="nav-link-icon">📊</span>
          <span>Análisis</span>
        </router-link>
        <router-link to="/visualizers" class="nav-link" @click="closeMenu">
          <span class="nav-link-icon">🎨</span>
          <span>Visualizadores</span>
        </router-link>
        <router-link to="/visualizer" class="nav-link" @click="closeMenu">
          <span class="nav-link-icon">✨</span>
          <span>Visualizador Simple</span>
        </router-link>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const menuOpen = ref(false)

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const closeMenu = () => {
  if (window.innerWidth <= 768) {
    menuOpen.value = false
  }
}

const handleResize = () => {
  if (window.innerWidth > 768) {
    menuOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
@import '../assets/menu.css';
</style>

