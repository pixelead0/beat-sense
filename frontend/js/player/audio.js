import { $ } from "./dom.js";
import { currentVolume, state } from "./state.js";

export function useAnalyser(node) {
  if (!node) return;
  state.analyser = node;
  if (!state.freqData || state.freqData.length !== node.frequencyBinCount) {
    state.freqData = new Uint8Array(node.frequencyBinCount);
  }
}

export function applyVolume() {
  const v = currentVolume();
  if (state.htmlGain) {
    state.htmlGain.gain.value = v;
    if (state.htmlAudio) state.htmlAudio.volume = 1;
  } else if (state.htmlAudio) {
    state.htmlAudio.volume = v;
  }
  if (typeof state.mod?.setVolume === "function") state.mod.setVolume(v);
  if (state.gainNode) state.gainNode.gain.value = v;
  $("btnMute").textContent = state.muted || v === 0 ? "🔇" : v < 0.4 ? "🔉" : "🔊";
}

export function attachAudioGraph(mod) {
  if (!mod.context) return;
  if (!state.gainNode || state.gainNode.context !== mod.context) {
    state.gainNode = mod.context.createGain();
  }
  state.gainNode.gain.value = currentVolume();
  if (state.analyser && state.analyser.context === mod.context) {
    applyVolume();
    return;
  }
  const node = mod.context.createAnalyser();
  node.fftSize = 256;
  node.smoothingTimeConstant = 0.7;
  try {
    mod.lowpassNode.disconnect();
    mod.lowpassNode.connect(node);
    node.connect(state.gainNode);
    state.gainNode.connect(mod.context.destination);
  } catch {
    try {
      mod.lowpassNode.connect(mod.context.destination);
    } catch {
      /* keep playback even if the analyser graph fails */
    }
    return;
  }
  useAnalyser(node);
}

export function attachHtmlGraph(audio) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!state.htmlCtx) state.htmlCtx = new AC();
  if (state.htmlCtx.state === "suspended") state.htmlCtx.resume();
  if (!state.htmlGain) {
    state.htmlGain = state.htmlCtx.createGain();
    state.htmlAnalyser = state.htmlCtx.createAnalyser();
    state.htmlAnalyser.fftSize = 256;
    state.htmlAnalyser.smoothingTimeConstant = 0.7;
    state.htmlGain.connect(state.htmlAnalyser);
    state.htmlAnalyser.connect(state.htmlCtx.destination);
  }
  state.htmlGain.gain.value = currentVolume();
  try {
    const src = state.htmlCtx.createMediaElementSource(audio);
    src.connect(state.htmlGain);
  } catch {
    /* already connected */
  }
  useAnalyser(state.htmlAnalyser);
  applyVolume();
}

export function sampleAnalyser() {
  if (state.analyser && state.freqData) {
    state.analyser.getByteFrequencyData(state.freqData);
  }
}

export function htmlEnergy() {
  if (!state.freqData) return 0;
  let sum = 0;
  for (let i = 0; i < state.freqData.length; i++) sum += state.freqData[i];
  return sum / (state.freqData.length * 255);
}

export function vuEnergy() {
  if (state.usingMod && state.mod?.chvu) {
    let sum = 0;
    for (let i = 0; i < state.mod.chvu.length; i++) sum += state.mod.chvu[i];
    return Math.min(1, sum / Math.max(1, state.mod.chvu.length));
  }
  return htmlEnergy();
}
