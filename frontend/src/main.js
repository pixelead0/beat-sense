import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './assets/main.css'

// Importar vistas
import AnalysisView from './views/AnalysisView.vue'
import VisualizerView from './views/VisualizerView.vue'
import VisualizerUnifiedView from './views/VisualizerUnifiedView.vue'

// Configurar rutas
const routes = [
  { path: '/', component: AnalysisView },
  { path: '/analysis', component: AnalysisView },
  { path: '/visualizer', component: VisualizerView },
  { path: '/visualizers', component: VisualizerUnifiedView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')

