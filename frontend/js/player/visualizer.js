import { $ } from "./dom.js";
import { isPlaying, isTrackerViz, playbackTime, state } from "./state.js";
import { sampleAnalyser, vuEnergy } from "./audio.js";
import { readTracker } from "./snapshot.js";
import { VisualizerModules } from "../viz/effects.js";
import { TrackerView } from "../tracker.js";

function canvasEls() {
  const canvas = $("vizCanvas");
  return { canvas, ctx: canvas?.getContext("2d") };
}

export function trackerHint() {
  const name = state.current?.name || "";
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
  if (!state.current) return "Elige un .mod / .xm / .s3m para ver el patrón";
  if (state.current.playback === "modplayer" || state.current.playback === "ahxplayer") {
    return "Cargando patrón…";
  }
  return `.${ext} no trae patrón de tracker. Cambia a Espectro o elige un .mod / .xm / .s3m.`;
}

export function initCanvas() {
  const { canvas, ctx } = canvasEls();
  if (!canvas || !ctx) return { w: 0, h: 0, resized: false };
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(Math.min(Math.floor(rect.width || canvas.clientWidth || canvas.offsetWidth || 800), 1920), 2);
  const h = Math.max(Math.min(Math.floor(rect.height || canvas.clientHeight || canvas.offsetHeight || 420), 800), 2);
  const resized = canvas.width !== w || canvas.height !== h;
  if (resized) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return { w, h, resized };
}

export function stopViz() {
  if (state.anim) {
    cancelAnimationFrame(state.anim);
    state.anim = null;
  }
}

export function paintIdle() {
  const { canvas, ctx } = canvasEls();
  if (!canvas || !ctx || canvas.hidden) return;
  initCanvas();
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function vizPayload(t, consume) {
  const playing = isPlaying();
  if (playing) sampleAnalyser();
  const tr = playing && state.usingMod ? readTracker(state.mod, consume !== false) : null;
  return {
    time: t,
    playing,
    energy: playing ? vuEnergy() : 0,
    freqData: playing ? state.freqData : null,
    tracker: tr,
  };
}

export function startViz() {
  stopViz();
  const { canvas, ctx } = canvasEls();
  if (!canvas || !ctx || canvas.hidden) return;
  if (!isPlaying()) {
    paintIdle();
    return;
  }
  const size = initCanvas();
  const module = VisualizerModules[state.vizName];
  if (!module) {
    ctx.fillStyle = "#100";
    ctx.fillRect(0, 0, size.w, size.h);
    ctx.fillStyle = "#f88";
    ctx.font = "16px sans-serif";
    ctx.fillText("Visualizador no encontrado", 16, 32);
    return;
  }
  const boot = vizPayload(playbackTime(), false);
  module.init?.(canvas, ctx, boot);
  state.triggered.clear();

  const animate = () => {
    if (!isPlaying()) {
      paintIdle();
      state.anim = null;
      return;
    }
    const next = VisualizerModules[state.vizName] || module;
    const sized = initCanvas();
    if (sized.resized) next.init?.(canvas, ctx, vizPayload(playbackTime(), false));
    const t = playbackTime();
    const data = vizPayload(t, true);
    const ev = data.tracker?.events;
    if (ev?.newRow) {
      if (ev.beat) next.triggerEffect?.("beat", canvas, ctx, data);
      if (ev.notes.length) {
        const kind =
          ev.notes.length >= Math.max(3, Math.ceil((data.tracker.channels || 1) / 2))
            ? "peak"
            : "onset";
        next.triggerEffect?.(kind, canvas, ctx, data);
      }
    } else if (!data.tracker && data.energy > 0.45 && data.energy > state.lastVu * 1.25) {
      next.triggerEffect?.("onset", canvas, ctx, data);
      state.lastVu = data.energy;
    } else {
      state.lastVu = data.energy;
    }
    try {
      next.drawVisualization?.(t, canvas, ctx, data);
    } catch (err) {
      console.error("visualizer", err);
    }
    state.anim = requestAnimationFrame(animate);
  };
  animate();
}

export function applyVizMode() {
  const tracker = isTrackerViz();
  const trackerEl = $("trackerView");
  const { canvas } = canvasEls();
  if (trackerEl) trackerEl.hidden = !tracker;
  if (canvas) canvas.hidden = tracker;
  if (tracker) {
    stopViz();
    TrackerView.start(state.usingMod ? state.mod : null, state.vizName, trackerHint());
  } else {
    TrackerView.stop();
    startViz();
  }
}
