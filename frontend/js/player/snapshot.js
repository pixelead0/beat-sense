import { state } from "./state.js";

const NOTE_NAMES = ["C-", "C#", "D-", "D#", "E-", "F-", "F#", "G-", "G#", "A-", "A#", "B-"];

export function noteName(n) {
  if (n === 254) return "===";
  if (n == null || n >= 255) return "";
  const name = NOTE_NAMES[n & 0x0f];
  return name ? `${name}${n >> 4}` : "";
}

export function readTracker(mod, consume) {
  if (!mod?.player) return null;
  const p = mod.player;
  const nch = mod.channels || p.channels || 0;
  if (!nch) return null;
  const row = mod.row ?? p.row ?? 0;
  const pos = mod.position ?? p.position ?? 0;
  let pat = 0;
  try {
    pat = typeof mod.currentpattern === "function" ? mod.currentpattern() || 0 : 0;
  } catch {
    pat = 0;
  }
  const cache = state.patternCache;
  if (cache.pat !== pat) {
    cache.pat = pat;
    try {
      cache.data = mod.patterndata(pat);
    } catch {
      cache.data = null;
    }
  }
  const cells = [];
  const pdata = cache.data;
  if (pdata && pdata.length) {
    const pp = row * 5 * nch;
    for (let c = 0; c < nch; c++) {
      const note = pdata[pp + c * 5] ?? 255;
      cells.push({
        note,
        sample: pdata[pp + c * 5 + 1] || 0,
        vol: pdata[pp + c * 5 + 2] ?? 255,
        cmd: pdata[pp + c * 5 + 3],
        data: pdata[pp + c * 5 + 4],
        name: noteName(note),
      });
    }
  }
  const chvu = [];
  const voices = [];
  for (let c = 0; c < nch; c++) {
    const vu = Math.min(1, Math.max(0, Number(mod.chvu?.[c]) || 0));
    chvu.push(vu);
    let noteon = false;
    let sample = 0;
    try {
      noteon = !!mod.noteon(c);
      sample = mod.currentsample(c) || 0;
    } catch {
      /* channel table not ready */
    }
    voices.push({ vu, noteon, sample });
  }
  const key = `${pat}:${row}:${pos}`;
  const newRow = key !== state.lastTrackerKey;
  const newPattern = state.lastTrackerPat !== pat;
  if (consume) {
    if (newRow) state.lastTrackerKey = key;
    state.lastTrackerPat = pat;
  }
  const notes = newRow
    ? cells.map((cell, ch) => ({ ch, ...cell })).filter((cell) => cell.note < 254)
    : [];
  return {
    channels: nch,
    row,
    pos,
    pat,
    bpm: mod.bpm || p.bpm || 0,
    speed: mod.speed ?? p.speed,
    songlen: mod.songlen || p.songlen || 0,
    chvu,
    cells,
    voices,
    events: {
      newRow,
      newPattern,
      beat: newRow && (row === 0 || newPattern),
      notes,
    },
  };
}
