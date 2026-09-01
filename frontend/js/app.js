import { $ } from "./player/dom.js";
import { REPEAT_CYCLE, isTrackerViz, state } from "./player/state.js";
import { applyVolume } from "./player/audio.js";
import { loadLibrary, renderLibrary } from "./player/library.js";
import { updateNowPlaying } from "./player/ui.js";
import { applyVizMode, startViz } from "./player/visualizer.js";
import { hardStop, playTrack, seekToRatio, skip, togglePlay } from "./player/playback.js";

$("filter").addEventListener("input", (e) => {
  state.filter = e.target.value;
  renderLibrary();
});

$("groupList").addEventListener("click", (e) => {
  const toggle = e.target.closest("[data-open]");
  if (toggle) {
    const name = decodeURIComponent(toggle.dataset.open);
    if (state.openGroups.has(name)) state.openGroups.delete(name);
    else state.openGroups.add(name);
    renderLibrary();
    return;
  }
  const btn = e.target.closest(".track");
  if (!btn) return;
  const group = decodeURIComponent(btn.dataset.group);
  const name = decodeURIComponent(btn.dataset.name);
  const g = state.library.groups.find((x) => x.name === group);
  const track = g?.tracks.find((t) => t.name === name);
  if (track) playTrack(group, track);
});

$("btnPlay").addEventListener("click", togglePlay);
$("btnStop").addEventListener("click", hardStop);
$("btnPrev").addEventListener("click", () => skip(-1));
$("btnNext").addEventListener("click", () => skip(1));
$("btnRepeat").addEventListener("click", () => {
  const i = REPEAT_CYCLE.indexOf(state.repeat);
  state.repeat = REPEAT_CYCLE[(i + 1) % REPEAT_CYCLE.length];
  state.mod?.setrepeat(state.repeat === "one");
  updateNowPlaying();
});
$("btnShuffle").addEventListener("click", () => {
  state.shuffle = !state.shuffle;
  updateNowPlaying();
});
$("btnMute").addEventListener("click", () => {
  if (state.muted) {
    state.muted = false;
    state.volume = state.volumeBeforeMute || 0.8;
    $("volume").value = Math.round(state.volume * 100);
  } else {
    state.volumeBeforeMute = state.volume;
    state.muted = true;
  }
  applyVolume();
  updateNowPlaying();
});
$("volume").addEventListener("input", (e) => {
  state.volume = Number(e.target.value) / 100;
  state.muted = state.volume === 0;
  applyVolume();
});
$("seek").addEventListener("pointerdown", () => {
  state.seeking = true;
});
$("seek").addEventListener("pointerup", (e) => {
  seekToRatio(Number(e.target.value) / 1000);
  state.seeking = false;
});
$("seek").addEventListener("change", (e) => {
  seekToRatio(Number(e.target.value) / 1000);
  state.seeking = false;
});
$("vizSelect").addEventListener("change", (e) => {
  state.vizName = e.target.value;
  applyVizMode();
});

window.addEventListener("resize", () => {
  if (!isTrackerViz()) startViz();
});

document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, select, textarea")) return;
  if (e.code === "Space") {
    e.preventDefault();
    togglePlay();
  } else if (e.code === "ArrowRight") skip(1);
  else if (e.code === "ArrowLeft") skip(-1);
  else if (e.code === "ArrowUp") {
    e.preventDefault();
    state.volume = Math.min(1, state.volume + 0.05);
    $("volume").value = Math.round(state.volume * 100);
    state.muted = false;
    applyVolume();
  } else if (e.code === "ArrowDown") {
    e.preventDefault();
    state.volume = Math.max(0, state.volume - 0.05);
    $("volume").value = Math.round(state.volume * 100);
    applyVolume();
  } else if (e.key === "m" || e.key === "M") $("btnMute").click();
});

applyVizMode();
loadLibrary().then(updateNowPlaying);
