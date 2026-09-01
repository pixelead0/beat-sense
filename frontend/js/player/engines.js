import { $ } from "./dom.js";
import { clock, state } from "./state.js";

export function syncModState() {
  const mod = state.mod;
  if (typeof mod?.sync === "function") mod.sync();
  const p = mod?.player;
  if (!mod || !p) return;
  mod.row = p.row;
  mod.position = p.position;
  mod.speed = p.speed;
  mod.bpm = p.bpm;
  if (!mod.songlen) mod.songlen = p.songlen;
  if (!mod.patterns) mod.patterns = p.patterns;
  if (!mod.channels) mod.channels = p.channels;
}

export function stopHtml() {
  const audio = state.htmlAudio;
  state.htmlAudio = null;
  state.htmlPlaying = false;
  state.htmlTime = 0;
  if (state.htmlBlobUrl) {
    URL.revokeObjectURL(state.htmlBlobUrl);
    state.htmlBlobUrl = null;
  }
  if (!audio) return;
  try {
    audio.pause();
  } catch {
    /* already torn down */
  }
  audio.removeAttribute("src");
  try {
    audio.load();
  } catch {
    /* aborting a pending fetch is expected */
  }
}

export function stopTicker() {
  if (clock.tickTimer) {
    clearInterval(clock.tickTimer);
    clock.tickTimer = null;
  }
}

export function stopMod() {
  state.pt?.stop();
  state.ahx?.stop();
  state.modPlaying = false;
  state.modTime = 0;
  clock.elapsedAtPause = 0;
  stopTicker();
}

export function stopAll() {
  state.userStop = true;
  stopMod();
  stopHtml();
  state.usingMod = false;
  state.userStop = false;
}
