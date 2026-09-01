export const REPEAT_CYCLE = ["off", "all", "one"];
export const REPEAT_TITLE = {
  off: "Repetir: off",
  all: "Repetir: lista",
  one: "Repetir: canción",
};

export const state = {
  library: null,
  filter: "",
  openGroups: new Set(),
  current: null,
  usingMod: false,
  vizName: "tracker",
  lastVu: 0,
  triggered: new Set(),
  anim: null,
  htmlAudio: null,
  htmlPlaying: false,
  htmlTime: 0,
  mod: null,
  pt: null,
  ahx: null,
  modPlaying: false,
  modTitle: "",
  modStatus: "",
  modBpm: 0,
  modTime: 0,
  analyser: null,
  freqData: null,
  gainNode: null,
  htmlCtx: null,
  htmlGain: null,
  htmlAnalyser: null,
  volume: 0.8,
  muted: false,
  volumeBeforeMute: 0.8,
  repeat: "all",
  shuffle: false,
  seeking: false,
  userStop: false,
  patternCache: { pat: -1, data: null },
  lastTrackerKey: "",
  lastTrackerPat: -1,
  playSeq: 0,
  wantModUrl: "",
  converting: false,
  htmlBlobUrl: null,
};

export const clock = {
  playStartedAt: 0,
  elapsedAtPause: 0,
  tickTimer: null,
};

export function currentVolume() {
  return state.muted ? 0 : state.volume;
}

export function isPlaying() {
  return state.usingMod ? state.modPlaying : state.htmlPlaying;
}

export function playbackTime() {
  return state.usingMod ? state.modTime : state.htmlTime;
}

export function duration() {
  if (!state.usingMod && state.htmlAudio && isFinite(state.htmlAudio.duration)) {
    return state.htmlAudio.duration || 0;
  }
  if (state.usingMod && state.mod?.duration) return state.mod.duration;
  return 0;
}

export function fileUrl(group, name) {
  return `/library/file?group=${encodeURIComponent(group)}&name=${encodeURIComponent(name)}`;
}

export function wavUrl(group, name) {
  return `/library/wav?group=${encodeURIComponent(group)}&name=${encodeURIComponent(name)}`;
}

export function isTrackerViz() {
  return state.vizName === "tracker" || state.vizName === "channels";
}
