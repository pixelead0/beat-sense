import { $, formatTime } from "./dom.js";
import { REPEAT_TITLE, duration, isPlaying, playbackTime, state } from "./state.js";
import { flatTracks } from "./library.js";
import { TrackerView } from "../tracker.js";

export function updateProgress() {
  const t = playbackTime();
  const d = duration();
  $("timeCur").textContent = formatTime(t);
  $("timeDur").textContent = d ? formatTime(d) : "--:--";
  const seek = $("seek");
  seek.disabled = !state.current;
  if (!state.seeking) {
    seek.value = d > 0 ? Math.min(1000, Math.round((t / d) * 1000)) : 0;
  }
}

export function updateNowPlaying() {
  if (!state.current) {
    $("nowTitle").textContent = "Elige una pista de la biblioteca";
  } else {
    $("nowTitle").textContent = `${state.current.group} — ${state.current.name}`;
  }
  const bits = [];
  if (state.modTitle) bits.push(state.modTitle);
  if (state.usingMod && state.mod) {
    bits.push(TrackerView.status(state.mod) || "");
  } else if (state.converting) {
    bits.push("Convirtiendo a WAV…");
  } else {
    bits.push(state.modStatus || (isPlaying() ? "reproduciendo" : "listo"));
  }
  $("nowMeta").textContent = bits.join(" · ");
  $("btnPlay").textContent = isPlaying() ? "⏸" : "▶";
  $("btnPlay").title = isPlaying() ? "Pausa" : "Reproducir";
  const n = flatTracks().length;
  $("btnPrev").disabled = !state.current || n < 2;
  $("btnNext").disabled = !state.current || n < 2;
  $("btnRepeat").classList.toggle("on", state.repeat !== "off");
  $("btnRepeat").title = REPEAT_TITLE[state.repeat];
  $("btnRepeat").textContent = state.repeat === "one" ? "🔂" : "🔁";
  $("btnShuffle").classList.toggle("on", state.shuffle);
  updateProgress();
}
