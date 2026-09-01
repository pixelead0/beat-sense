import { $, isAbortError, readHttpError } from "./dom.js";
import {
  clock,
  currentVolume,
  duration,
  fileUrl,
  isPlaying,
  isTrackerViz,
  state,
  wavUrl,
} from "./state.js";
import { applyVolume, attachAudioGraph, attachHtmlGraph, sampleAnalyser } from "./audio.js";
import { currentIndex, flatTracks, renderLibrary } from "./library.js";
import { stopAll, stopTicker, syncModState } from "./engines.js";
import { applyVizMode, paintIdle, startViz, stopViz } from "./visualizer.js";
import { updateNowPlaying, updateProgress } from "./ui.js";
import { TrackerView } from "../tracker.js";

function startTicker() {
  stopTicker();
  clock.tickTimer = setInterval(() => {
    if (!state.modPlaying) return;
    state.modTime = clock.elapsedAtPause + (performance.now() - clock.playStartedAt) / 1000;
    if (state.mod) {
      state.modBpm = state.mod.bpm || state.modBpm;
      state.modStatus = state.mod.state;
      if (state.mod.endofsong) {
        state.modPlaying = false;
        stopTicker();
        updateNowPlaying();
        onTrackEnded();
        return;
      }
    }
    sampleAnalyser();
    syncModState();
    updateNowPlaying();
  }, 16);
}

function wireEngine(engine) {
  engine.onReady = () => {
    if (!state.usingMod || state.mod !== engine) return;
    if (state.wantModUrl && engine.url !== state.wantModUrl) return;
    if (engine.state === "error!") {
      $("playError").hidden = false;
      $("playError").textContent = engine.loadError || "No se pudo leer el módulo";
      updateNowPlaying();
      applyVizMode();
      return;
    }
    $("playError").hidden = true;
    state.modTitle = engine.title || "";
    state.modStatus = "ready";
    engine.setrepeat?.(state.repeat === "one");
    engine.play();
    attachAudioGraph(engine);
    if (engine.context?.state === "suspended") engine.context.resume();
    state.modPlaying = true;
    clock.playStartedAt = performance.now();
    clock.elapsedAtPause = 0;
    state.modTime = 0;
    startTicker();
    applyVolume();
    syncModState();
    TrackerView.build(engine, true);
    applyVizMode();
    updateNowPlaying();
  };
  engine.onStop = () => {
    if (state.mod !== engine) return;
    state.modPlaying = false;
    stopTicker();
    updateNowPlaying();
  };
}

function ensureMod() {
  if (typeof window.Modplayer !== "function") throw new Error("Motor MOD/XM no cargado");
  if (!state.pt) {
    state.pt = new window.Modplayer();
    wireEngine(state.pt);
  }
  return state.pt;
}

function ensureAhx() {
  if (typeof window.AhxPlayer !== "function") throw new Error("Motor AHX no cargado");
  if (!state.ahx) {
    state.ahx = new window.AhxPlayer();
    wireEngine(state.ahx);
  }
  return state.ahx;
}

export function seekToRatio(ratio) {
  const d = duration();
  const t = Math.max(0, Math.min(1, ratio)) * (d || 0);
  if (state.usingMod && state.mod?.player) {
    const len = state.mod.songlen || state.mod.player.songlen || 1;
    state.mod.player.position = Math.min(len - 1, Math.floor(ratio * len));
    state.mod.player.row = 0;
    state.mod.player.tick = 0;
    state.mod.player.flags = 1 + 2;
    clock.elapsedAtPause = t;
    clock.playStartedAt = performance.now();
    state.modTime = t;
  } else if (state.htmlAudio && d) {
    state.htmlAudio.currentTime = t;
    state.htmlTime = t;
  }
  updateProgress();
}

export function skip(delta) {
  const list = flatTracks();
  if (!list.length) return;
  let idx = currentIndex();
  if (state.shuffle) {
    if (list.length === 1) {
      idx = 0;
    } else {
      let next = idx;
      while (next === idx) next = Math.floor(Math.random() * list.length);
      idx = next;
    }
  } else {
    idx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
  }
  const item = list[idx];
  playTrack(item.group, item.track);
}

function onTrackEnded() {
  if (state.userStop || !state.current) return;
  if (state.repeat === "one") {
    const g = state.library.groups.find((x) => x.name === state.current.group);
    const track = g?.tracks.find((t) => t.name === state.current.name);
    if (track) playTrack(state.current.group, track);
    return;
  }
  if (state.repeat === "all" || state.shuffle) {
    skip(1);
    return;
  }
  updateNowPlaying();
}

export async function playTrack(group, track) {
  const seq = ++state.playSeq;
  $("playError").hidden = true;
  state.converting = track.playback === "convert";
  state.current = { group, name: track.name, playback: track.playback };
  stopAll();
  updateNowPlaying();
  renderLibrary();
  applyVizMode();
  try {
    if (track.playback === "modplayer" || track.playback === "ahxplayer") {
      state.usingMod = true;
      applyVizMode();
      state.pt?.stop();
      state.ahx?.stop();
      const mod = track.playback === "ahxplayer" ? ensureAhx() : ensureMod();
      state.mod = mod;
      if (mod.playing) mod.stop();
      state.modPlaying = false;
      state.modStatus = "loading";
      state.modTitle = "";
      state.patternCache = { pat: -1, data: null };
      state.lastTrackerKey = "";
      state.lastTrackerPat = -1;
      const url = fileUrl(group, track.name);
      state.wantModUrl = url;
      TrackerView.build(mod);
      if (!mod.load(url)) {
        throw new Error("Formato no soportado por el player");
      }
    } else {
      state.usingMod = false;
      state.wantModUrl = "";
      applyVizMode();
      let url;
      if (track.playback === "html") {
        url = fileUrl(group, track.name);
      } else {
        const res = await fetch(wavUrl(group, track.name));
        if (seq !== state.playSeq) return;
        if (!res.ok) throw new Error(await readHttpError(res));
        const blob = await res.blob();
        if (seq !== state.playSeq) return;
        url = URL.createObjectURL(blob);
        state.htmlBlobUrl = url;
        state.converting = false;
      }
      const audio = new Audio();
      audio.crossOrigin = "anonymous";
      audio.preload = "auto";
      audio.addEventListener("error", () => {
        if (seq !== state.playSeq || audio !== state.htmlAudio) return;
        if (audio.error?.code === 1) return;
        $("playError").hidden = false;
        $("playError").textContent = audio.error?.message || "No se pudo reproducir";
      });
      audio.addEventListener("timeupdate", () => {
        if (audio !== state.htmlAudio) return;
        state.htmlTime = audio.currentTime;
        updateProgress();
      });
      audio.addEventListener("play", () => {
        if (audio !== state.htmlAudio) return;
        state.htmlPlaying = true;
        updateNowPlaying();
      });
      audio.addEventListener("pause", () => {
        if (audio !== state.htmlAudio) return;
        state.htmlPlaying = false;
        updateNowPlaying();
      });
      audio.addEventListener("ended", () => {
        if (audio !== state.htmlAudio) return;
        state.htmlPlaying = false;
        updateNowPlaying();
        onTrackEnded();
      });
      state.htmlAudio = audio;
      audio.src = url;
      attachHtmlGraph(audio);
      audio.volume = state.htmlGain ? 1 : currentVolume();
      try {
        await audio.play();
      } catch (err) {
        if (seq !== state.playSeq || audio !== state.htmlAudio || isAbortError(err)) return;
        throw err;
      }
    }
    if (seq !== state.playSeq) return;
    state.converting = false;
    applyVizMode();
    updateNowPlaying();
  } catch (err) {
    if (seq !== state.playSeq || isAbortError(err)) return;
    $("playError").hidden = false;
    $("playError").textContent = err.message || "No se pudo reproducir";
    state.converting = false;
    updateNowPlaying();
    applyVizMode();
  }
}

export async function togglePlay() {
  if (!state.current) return;
  if (state.usingMod) {
    if (!state.mod) return;
    state.mod.pause();
    if (state.modPlaying) {
      clock.elapsedAtPause = state.modTime;
      state.modPlaying = false;
      stopTicker();
    } else {
      state.modPlaying = true;
      clock.playStartedAt = performance.now();
      startTicker();
      if (state.mod.context?.state === "suspended") state.mod.context.resume();
    }
    updateNowPlaying();
    if (isTrackerViz()) {
      if (isPlaying()) TrackerView.start(state.mod, state.vizName);
      else TrackerView.stop();
    } else if (isPlaying()) {
      startViz();
    } else {
      stopViz();
      paintIdle();
    }
    return;
  }
  if (!state.htmlAudio) return;
  if (state.htmlPlaying) {
    state.htmlAudio.pause();
    stopViz();
    paintIdle();
  } else {
    try {
      await state.htmlAudio.play();
      startViz();
    } catch (err) {
      if (!isAbortError(err)) throw err;
    }
  }
  updateNowPlaying();
}

export function hardStop() {
  state.playSeq += 1;
  state.wantModUrl = "";
  stopAll();
  updateNowPlaying();
  if (isTrackerViz()) TrackerView.stop();
  else {
    stopViz();
    paintIdle();
  }
}
