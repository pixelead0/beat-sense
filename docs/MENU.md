# 🍔 Menú de Navegación

## Descripción

Menú de navegación sticky (se mantiene fijo al hacer scroll) que permite acceder fácilmente a todas las secciones de BeatSenseAI.

## Archivos

- `menu.css` - Estilos del menú
- `menu.js` - Funcionalidad del menú (detección de página activa, toggle móvil)
- `menu.html` - Template HTML del menú (referencia)

## Características

✅ **Sticky Navigation** - Se mantiene visible al hacer scroll
✅ **Responsive** - Menú hamburguesa en móviles
✅ **Detección automática** - Marca la página actual como activa
✅ **Diseño moderno** - Gradiente y animaciones suaves
✅ **Iconos** - Emojis para mejor identificación visual

## Páginas con Menú

Actualmente el menú está integrado en:
- ✅ `index.html` - Página principal de análisis
- ✅ `visualizer-selector.html` - Selector de visualizadores
- ✅ `visualizer-particles.html` - Visualizador de partículas

## Agregar Menú a Otras Páginas

Para agregar el menú a cualquier página HTML:

### 1. En el `<head>`, después de otros CSS:
```html
<link rel="stylesheet" href="menu.css">
```

### 2. Al inicio del `<body>`, antes de `<div class="container">`:
```html
<nav class="nav-menu">
    <div class="nav-container">
        <a href="index.html" class="nav-link nav-logo">
            <span class="nav-link-icon">🎵</span>
            <span>BeatSenseAI</span>
        </a>
        <button class="menu-toggle" id="menuToggle">☰</button>
        <div class="nav-links">
            <a href="index.html" class="nav-link">
                <span class="nav-link-icon">📊</span>
                <span>Análisis</span>
            </a>
            <a href="visualizer-selector.html" class="nav-link">
                <span class="nav-link-icon">🎨</span>
                <span>Visualizadores</span>
            </a>
            <a href="visualizer.html" class="nav-link">
                <span class="nav-link-icon">✨</span>
                <span>Visualizador Simple</span>
            </a>
        </div>
    </div>
</nav>
```

### 3. Antes de `</body>`, después de otros scripts:
```html
<script src="menu.js"></script>
```

## Personalización

### Cambiar colores

Edita `menu.css`:
```css
.nav-menu {
    background: linear-gradient(135deg, #TU_COLOR_1 0%, #TU_COLOR_2 100%);
}
```

### Agregar más enlaces

Agrega más elementos `<a>` dentro de `.nav-links`:
```html
<a href="nueva-pagina.html" class="nav-link">
    <span class="nav-link-icon">🔗</span>
    <span>Nueva Página</span>
</a>
```

### Cambiar iconos

Reemplaza los emojis en `nav-link-icon`:
```html
<span class="nav-link-icon">🎵</span> <!-- Cambia el emoji -->
```

## Responsive

El menú se adapta automáticamente:
- **Desktop**: Menú horizontal completo
- **Tablet/Móvil**: Menú hamburguesa (☰) que se expande al hacer clic

## Compatibilidad

- ✅ Chrome/Edge (últimas versiones)
- ✅ Firefox (últimas versiones)
- ✅ Safari (últimas versiones)
- ✅ Móviles (iOS/Android)

---

**Nota**: El menú funciona mejor cuando las páginas se sirven desde un servidor HTTP (no file://).

