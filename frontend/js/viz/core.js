export function vizSize(canvas) {
  return { w: canvas.width || 1, h: canvas.height || 1 };
}

export function isLive(data) {
  return !!(data && data.playing);
}

export function vizEnergy(data) {
  if (!isLive(data)) return 0;
  const e = Number(data.energy);
  return Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 0;
}

export function vizFreq(data, i, n) {
  if (!isLive(data)) return 0;
  const freq = data.freqData;
  if (!freq || !freq.length) return 0;
  const idx = Math.min(freq.length - 1, Math.floor((i / n) * freq.length));
  return freq[idx] / 255;
}

export function idleCanvas(canvas, ctx) {
  const { w, h } = vizSize(canvas);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
}

export function tracker(data) {
  return data?.tracker || null;
}

export function levels(data, fallbackN) {
  const n = Math.max(1, fallbackN || 32);
  const freq = data?.freqData;
  if (isLive(data) && freq && freq.length) {
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = vizFreq(data, i, n);
    return out;
  }
  const src = tracker(data)?.chvu;
  if (src?.length) {
    const out = new Array(n);
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : (i / (n - 1)) * (src.length - 1);
      const a = Math.floor(t);
      const b = Math.min(src.length - 1, a + 1);
      const f = t - a;
      out[i] = src[a] * (1 - f) + src[b] * f;
    }
    return out;
  }
  return new Array(n).fill(0);
}

export function bandCount(canvas, px = 8) {
  const { w } = vizSize(canvas);
  return Math.max(24, Math.min(128, Math.floor(w / Math.max(4, px))));
}

export function noteHue(note, ch, n) {
  if (note != null && note < 254) return ((note & 0x0f) / 12) * 280 + 30;
  return (ch / Math.max(1, n)) * 240 + 170;
}

export function hex2(n) {
  return ((Number(n) || 0) & 0xff).toString(16).toUpperCase().padStart(2, "0");
}

export function channelX(ch, n, w) {
  return ((ch + 0.5) / Math.max(1, n)) * w;
}

export function hitNotes(data) {
  return tracker(data)?.events?.notes || [];
}

export function rainColumnCount(canvas, colW = 14) {
  const { w } = vizSize(canvas);
  return Math.max(1, Math.floor(w / Math.max(10, colW)));
}

export function spawnRainDrops(canvas, data, { colW = 14, pick } = {}) {
  const { h } = vizSize(canvas);
  const nch = tracker(data)?.channels || 0;
  const columns = rainColumnCount(canvas, colW);
  const drops = [];
  for (let i = 0; i < columns; i++) {
    const length = 14 + Math.floor(Math.random() * 20);
    const glyphs = [];
    if (typeof pick === "function") {
      for (let k = 0; k < length; k++) glyphs.push(pick());
    }
    drops.push({
      x: i * colW + 1,
      y: Math.random() * (h + length * 16) - length * 8,
      speed: 1.2 + Math.random() * 3.4,
      length,
      glyphs,
      ch: nch ? i % nch : i,
    });
  }
  return { drops, colW, columns };
}

export function drawTrackerHud(ctx, data, w, h) {
  const tr = tracker(data);
  if (!tr) return;
  ctx.save();
  ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillStyle = "rgba(190, 180, 255, 0.72)";
  ctx.textBaseline = "bottom";
  ctx.fillText(
    `pos ${hex2(tr.pos)}/${hex2(tr.songlen)}  row ${hex2(tr.row)}  speed ${tr.speed ?? "-"}  ${tr.bpm || 0} BPM  ${tr.channels} ch`,
    10,
    h - 8
  );
  ctx.restore();
}
