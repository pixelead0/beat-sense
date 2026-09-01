import {
  vizSize,
  isLive,
  vizEnergy,
  idleCanvas,
  tracker,
  levels,
  bandCount,
  noteHue,
  hex2,
  channelX,
  hitNotes,
  drawTrackerHud,
  rainColumnCount,
  spawnRainDrops,
} from "./core.js";

const particles = {
  particles: [],
  init() {
    this.particles = [];
  },
  burst(x, y, count, color, speed) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const velocity = (1.5 + Math.random() * 3) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        color,
        size: 2 + Math.random() * 4,
        life: 1,
        decay: 0.012 + Math.random() * 0.02,
      });
    }
  },
  triggerEffect(type, canvas, _ctx, data) {
    const { w, h } = vizSize(canvas);
    const n = bandCount(canvas, 28);
    const notes = hitNotes(data);
    if (notes.length) {
      notes.forEach((note) => {
        const x = channelX(note.note & 0x0f, 12, w);
        const color = `hsl(${noteHue(note.note, note.ch, 12)}, 85%, 62%)`;
        this.burst(x, h * (0.35 + Math.random() * 0.35), type === "peak" ? 28 : 16, color, 1.1);
      });
      return;
    }
    const lv = levels(data, n);
    let bursted = false;
    lv.forEach((vu, i) => {
      if (vu < 0.42) return;
      bursted = true;
      this.burst(channelX(i, n, w), h * 0.5, type === "peak" ? 18 : 10, `hsl(${(i / n) * 280 + 20}, 85%, 62%)`, 1);
    });
    if (bursted) return;
    const count = type === "peak" ? 80 : type === "beat" ? 48 : 28;
    const color = type === "beat" ? "#ff6b6b" : type === "onset" ? "#4ecdc4" : "#ffd93d";
    this.burst(w * Math.random(), h * (0.3 + Math.random() * 0.4), count, color, 1.2);
  },
  drawVisualization(_t, canvas, ctx, data) {
    if (!isLive(data)) {
      idleCanvas(canvas, ctx);
      this.particles = [];
      return;
    }
    const { w, h } = vizSize(canvas);
    ctx.fillStyle = "#050510";
    ctx.fillRect(0, 0, w, h);
    const n = bandCount(canvas, 22);
    const lv = levels(data, n);
    lv.forEach((vu, i) => {
      if (vu < 0.05) return;
      const x = channelX(i, n, w);
      ctx.globalAlpha = 0.1 + vu * 0.4;
      ctx.fillStyle = `hsl(${(i / n) * 260 + 30}, 80%, 55%)`;
      ctx.beginPath();
      ctx.arc(x, h * 0.55, 8 + vu * 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    this.particles = this.particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.vx *= 0.985;
      p.life -= p.decay;
      p.size *= 0.992;
      if (p.life <= 0 || p.size < 0.4) return false;
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      return true;
    });
    drawTrackerHud(ctx, data, w, h);
  },
};

const spectrum = {
  bars: [],
  init() {
    this.bars = [];
  },
  triggerEffect() {},
  drawVisualization(_t, canvas, ctx, data) {
    if (!isLive(data)) {
      idleCanvas(canvas, ctx);
      this.bars = [];
      return;
    }
    const { w, h } = vizSize(canvas);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const n = bandCount(canvas, 7);
    const lv = levels(data, n);
    if (this.bars.length !== lv.length) {
      this.bars = lv.map(() => ({ height: 0 }));
    }
    const barWidth = w / n;
    this.bars.forEach((bar, i) => {
      const target = lv[i] * h * 0.88;
      bar.height += (target - bar.height) * 0.35;
      const bh = bar.height;
      if (bh < 1) return;
      const hue = (i / n) * 280 + 20;
      const x = i * barWidth;
      const g = ctx.createLinearGradient(x, h, x, h - bh);
      g.addColorStop(0, `hsl(${hue}, 100%, 42%)`);
      g.addColorStop(1, `hsl(${hue}, 100%, 72%)`);
      ctx.fillStyle = g;
      ctx.fillRect(x + 1, h - bh - 18, Math.max(1, barWidth - 2), bh);
    });
    drawTrackerHud(ctx, data, w, h);
  },
};

const circles = {
  rings: [],
  init() {
    this.rings = [];
  },
  triggerEffect(type, canvas, _ctx, data) {
    const { w, h } = vizSize(canvas);
    const n = bandCount(canvas, 36);
    const notes = hitNotes(data);
    if (notes.length) {
      notes.forEach((note) => {
        this.rings.push({
          x: channelX(note.note & 0x0f, 12, w),
          y: h * (0.35 + (note.ch % 5) * 0.1),
          r: 8,
          max: Math.max(w, h) * 0.55,
          color: `hsl(${noteHue(note.note, note.ch, 12)}, 80%, 62%)`,
          a: 0.9,
          speed: type === "beat" ? 5 : 3.2,
        });
      });
      return;
    }
    const lv = levels(data, n);
    lv.forEach((vu, i) => {
      if (vu < 0.5) return;
      this.rings.push({
        x: channelX(i, n, w),
        y: h * 0.5,
        r: 8,
        max: Math.max(w, h) * 0.5,
        color: `hsl(${(i / n) * 260 + 40}, 80%, 62%)`,
        a: 0.75,
        speed: 3.4,
      });
    });
    if (this.rings.length) return;
    const color = type === "beat" ? "#ff6b6b" : type === "onset" ? "#4ecdc4" : "#ffd93d";
    this.rings.push({ x: w / 2, y: h / 2, r: 8, max: Math.max(w, h) * 0.7, color, a: 1, speed: 4 });
  },
  drawVisualization(_t, canvas, ctx, data) {
    if (!isLive(data)) {
      idleCanvas(canvas, ctx);
      this.rings = [];
      return;
    }
    const { w, h } = vizSize(canvas);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    const n = bandCount(canvas, 28);
    const lv = levels(data, n);
    lv.forEach((vu, i) => {
      const x = channelX(i, n, w);
      const y = h * 0.52;
      ctx.strokeStyle = `hsla(${(i / n) * 260 + 40}, 80%, 60%, ${0.2 + vu * 0.75})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 10 + vu * Math.min(w, h) * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    });
    this.rings = this.rings.filter((c) => {
      c.r += c.speed;
      c.a -= 0.014;
      if (c.a <= 0 || c.r > c.max) return false;
      ctx.globalAlpha = c.a;
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      return true;
    });
    drawTrackerHud(ctx, data, w, h);
  },
};

const MATRIX_GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ01<>*+|";

function matrixGlyph() {
  return MATRIX_GLYPHS[(Math.random() * MATRIX_GLYPHS.length) | 0];
}

function paintRain(ctx, drops, { w, h, tr, energy, fallback, headLive, headIdle, trail }) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.085)";
  ctx.fillRect(0, 0, w, h);
  ctx.font = "14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.textBaseline = "top";
  const nch = tr?.channels || 0;
  const rowH = 14;
  drops.forEach((drop) => {
    const vu = nch ? tr.chvu[drop.ch] || 0 : energy;
    const live = nch ? !!tr.voices?.[drop.ch]?.noteon : energy > 0.08;
    drop.y += drop.speed * (0.7 + vu * 2.2) + (live ? 1.1 : 0.55);
    if (drop.y > h + drop.length * rowH) {
      drop.y = -Math.random() * drop.length * rowH;
      drop.speed = 1.3 + Math.random() * 3.8;
    }
    drop.speed = Math.max(1.15, drop.speed * 0.99);
    for (let i = 0; i < drop.length; i++) {
      let glyph = drop.glyphs[i];
      if (!glyph || glyph === "·") {
        glyph = fallback(drop, i);
        drop.glyphs[i] = glyph;
      }
      const head = i === 0;
      const a = head ? 1 : Math.max(0.14, 1 - i / drop.length) * (0.4 + vu * 0.6);
      ctx.fillStyle = head ? (live ? headLive : headIdle) : trail(a);
      ctx.fillText(String(glyph).slice(0, 2), drop.x, drop.y - i * rowH);
    }
  });
}

const matrix = {
  drops: [],
  lastKey: "",
  init(canvas, _ctx, data) {
    this.lastKey = "";
    this.drops = spawnRainDrops(canvas, data, { colW: 12, pick: matrixGlyph }).drops;
  },
  triggerEffect(type, _canvas, _ctx, data) {
    const notes = hitNotes(data);
    const hit = new Set(notes.map((n) => n.ch));
    this.drops.forEach((d) => {
      if (!hit.size || hit.has(d.ch)) d.speed = Math.min(18, d.speed * (type === "beat" ? 1.7 : 1.4));
    });
  },
  drawVisualization(_t, canvas, ctx, data) {
    if (!isLive(data)) {
      idleCanvas(canvas, ctx);
      this.drops = [];
      this.lastKey = "";
      return;
    }
    const { w, h } = vizSize(canvas);
    const tr = tracker(data);
    const nch = tr?.channels || 0;
    const want = rainColumnCount(canvas, 12);
    if (this.drops.length !== want || (nch && this.drops[0]?.ch >= nch)) {
      this.init(canvas, ctx, data);
    }

    if (tr?.events?.newRow && tr.cells?.length) {
      const key = `${tr.pat}:${tr.row}:${tr.pos}`;
      if (key !== this.lastKey) {
        this.lastKey = key;
        this.drops.forEach((drop) => {
          const cell = tr.cells[drop.ch];
          const src = cell?.name || hex2(tr.row) || matrixGlyph();
          drop.glyphs.unshift(src[(drop.ch + tr.row) % src.length] || matrixGlyph());
          if (drop.glyphs.length > drop.length) drop.glyphs.length = drop.length;
        });
      }
    }

    paintRain(ctx, this.drops, {
      w,
      h,
      tr,
      energy: vizEnergy(data),
      fallback: matrixGlyph,
      headLive: "#eaffea",
      headIdle: "#9fd89f",
      trail: (a) => `rgba(0, 255, 70, ${a})`,
    });
    drawTrackerHud(ctx, data, w, h);
  },
};

const PY_LINES = [
  "import numpy as np",
  "from pathlib import Path",
  "bpm = tracker.bpm or 125",
  "row, pos = tracker.row, tracker.pos",
  "def onset(ch, note):",
  "    if note >= 254: return",
  "    play(sample=ch, pitch=note)",
  "for ch, vu in enumerate(chvu):",
  "    if vu > 0.2: mix(ch, vu)",
  "yield pattern[row]",
  "samples = Path(mod).read_bytes()",
  "tempo = 125 * speed_mul / max(1, speed)",
  "print(f'{note} ch={ch} vol={vol}')",
  "while playing:",
  "    tick += 1",
  "    if tick % speed == 0: row += 1",
  "envelope = np.linspace(1, 0, 64)",
  "fft = np.abs(np.fft.rfft(frame))",
  "if command == 'C': volume = data",
  "if command == 'B': jump(data)",
  "channels = range(nch)",
  "sample = currentsample(ch)",
  "# trigger ADSR on this row",
  "# mix ProTracker cell",
  "assert 0 <= volume <= 64",
  "return {'bpm': bpm, 'beats': beats}",
  "with open(mod, 'rb') as f:",
  "    header = f.read(1084)",
  "period = 856 / (2 ** (octave / 12))",
  "ctx.fillText(line, x, y)",
  "requestAnimationFrame(loop)",
  "for i, name in enumerate(samples):",
  "    if noteon(i): highlight(name)",
];

function pyPick() {
  return PY_LINES[(Math.random() * PY_LINES.length) | 0];
}

function pyTint(line, a, hot) {
  if (hot) return `rgba(255, 214, 102, ${a})`;
  const t = String(line || "").trim();
  if (t.startsWith("#")) return `rgba(106, 168, 122, ${a})`;
  if (/\bdef\b|\bclass\b/.test(t)) return `rgba(121, 187, 255, ${a})`;
  if (/\bimport\b|\bfrom\b/.test(t)) return `rgba(198, 146, 255, ${a})`;
  if (/\breturn\b|\byield\b|\bfor\b|\bwhile\b|\bif\b/.test(t)) return `rgba(255, 121, 198, ${a})`;
  if (/["']/.test(t)) return `rgba(255, 198, 130, ${a})`;
  return `rgba(210, 222, 236, ${a})`;
}

function pyNoteLine(note) {
  const name = note?.name || "C-4";
  const ch = note?.ch ?? 0;
  const variants = [
    `play(ch=${ch}, note="${name}")`,
    `pattern[row][${ch}] = "${name}"`,
    `samples[${ch}].trigger("${name}")`,
    `onset(${ch}, "${name}")`,
    `print("${name} @ ch ${ch}")`,
  ];
  return variants[(Math.random() * variants.length) | 0];
}

function pyColumnCount(canvas) {
  const { w } = vizSize(canvas);
  return Math.max(6, Math.floor(w / 128));
}

const python = {
  streams: [],
  lastKey: "",
  init(canvas, _ctx, data) {
    const { w, h } = vizSize(canvas);
    const nch = tracker(data)?.channels || 0;
    const n = pyColumnCount(canvas);
    const colW = w / n;
    this.streams = [];
    this.lastKey = "";
    for (let i = 0; i < n; i++) {
      const lines = [];
      for (let k = 0; k < 18; k++) lines.push({ text: pyPick(), hot: false });
      this.streams.push({
        x: i * colW + 8,
        y: Math.random() * h,
        speed: 0.32 + Math.random() * 0.5,
        lines,
        ch: nch ? i % nch : i,
      });
    }
  },
  triggerEffect(type, _canvas, _ctx, data) {
    const notes = hitNotes(data);
    if (!this.streams.length) return;
    if (notes.length) {
      notes.forEach((note) => {
        this.streams.forEach((stream) => {
          if (stream.ch !== note.ch) return;
          stream.lines.unshift({ text: pyNoteLine(note), hot: true });
          stream.speed = Math.min(2.4, stream.speed * (type === "beat" ? 1.7 : 1.35));
          if (stream.lines.length > 22) stream.lines.length = 22;
        });
      });
      return;
    }
    this.streams.forEach((s) => {
      s.speed = Math.min(2.2, s.speed * 1.2);
      if (type === "beat") s.lines.unshift({ text: pyPick(), hot: false });
    });
  },
  drawVisualization(_t, canvas, ctx, data) {
    if (!isLive(data)) {
      idleCanvas(canvas, ctx);
      this.streams = [];
      this.lastKey = "";
      return;
    }
    const { w, h } = vizSize(canvas);
    const tr = tracker(data);
    const nch = tr?.channels || 0;
    const want = pyColumnCount(canvas);
    if (this.streams.length !== want || (nch && this.streams[0]?.ch >= nch)) {
      this.init(canvas, ctx, data);
    }

    if (tr?.events?.newRow) {
      const key = `${tr.pat}:${tr.row}:${tr.pos}`;
      if (key !== this.lastKey) {
        this.lastKey = key;
        this.streams.forEach((stream) => {
          const cell = tr.cells?.[stream.ch];
          stream.lines.unshift({
            text: cell?.name ? pyNoteLine({ ...cell, ch: stream.ch }) : pyPick(),
            hot: !!cell?.name,
          });
          if (stream.lines.length > 22) stream.lines.length = 22;
        });
      }
    }

    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, w, h);
    const colW = w / this.streams.length;
    const lineH = 17;
    ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textBaseline = "top";

    this.streams.forEach((stream, i) => {
      const vu = nch ? tr?.chvu?.[stream.ch] || 0 : vizEnergy(data);
      const live = nch ? !!tr?.voices?.[stream.ch]?.noteon : vu > 0.12;
      stream.y += stream.speed * (0.7 + vu * 1.8) + (live ? 0.35 : 0.12);
      const block = stream.lines.length * lineH;
      if (stream.y > h + 24) stream.y -= block + h * 0.15;
      stream.speed = Math.max(0.28, stream.speed * 0.992);

      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.02)" : "rgba(80,120,255,0.04)";
      ctx.fillRect(i * colW, 0, colW, h);
      ctx.fillStyle = "rgba(90, 110, 160, 0.22)";
      ctx.fillRect(i * colW, 0, 1, h);

      stream.lines.forEach((line, n) => {
        const y = stream.y - n * lineH;
        if (y < -lineH || y > h - 22) return;
        const fade = line.hot ? 1 : Math.max(0.28, 1 - n / 16) * (0.45 + vu * 0.55);
        ctx.fillStyle = pyTint(line.text, fade, line.hot);
        ctx.fillText(line.text, stream.x, y, colW - 16);
      });
    });
    drawTrackerHud(ctx, data, w, h);
  },
};

export const VisualizerModules = { particles, spectrum, circles, matrix, python };
