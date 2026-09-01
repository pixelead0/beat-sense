/*
  Tracker visualization adapted from the Firehawk/TDA module player UI.
  (c) 2012-2021 Noora Halme et al. MIT: http://www.opensource.org/licenses/mit-license.php
*/

const NOTES = ["C-", "C#", "D-", "D#", "E-", "F-", "F#", "G-", "G#", "A-", "A#", "B-"];
const FT2_VOL = ["m", "v", "^", "-", "+", "s", "~", "p", "&lt;", "&gt;"];
const ROW_H = 16;

function hn(n) {
  if (typeof n === "undefined") return "0";
  return (n & 0x0f).toString(16).toUpperCase();
}

function hb(n) {
  if (typeof n === "undefined") return "00";
  const s = n.toString(16).toUpperCase();
  return s.length === 1 ? `0${s}` : s;
}

function pad(s, len) {
  let ps = String(s || "");
  if (ps.length > len) ps = ps.substring(0, len);
  while (ps.length < len) ps += " ";
  return ps;
}

function rpe(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function notef(n, s, v, c, d, cc) {
  const prn = (note) => {
    if (note === 254) return "===";
    const name = NOTES[note & 0x0f];
    if (!name) return "...";
    return `<span class="note">${name}${note >> 4}</span>`;
  };
  const prv = (vol) => {
    if (vol <= 0x40) return hb(vol);
    const cmd = FT2_VOL[(vol - 0x50) >> 4];
    return (cmd || "?") + hn(vol & 0x0f);
  };
  const note = n < 255 ? prn(n) : "...";
  const sample = s ? `<span class="sample">${hb(s)}</span>` : "..";
  const volume = v !== 255 ? `<span class="volume">${prv(v)}</span>` : "..";
  const cmd = c !== 0x2e ? `<span class="command">${String.fromCharCode(c)}${hb(d)}</span>` : "...";

  if (cc <= 8) return `${n < 255 ? `${prn(n)} ` : "... "}${s ? `${sample} ` : ".. "}${v !== 255 ? `${volume} ` : ".. "}${cmd}|`;
  if (cc <= 10) return `${note}${s ? sample : ".."}${v !== 255 ? volume : ".."}${cmd}|`;
  if (cc <= 12) return `${note}${s ? sample : v !== 255 ? volume : ".."}${cmd}|`;
  if (cc <= 16) return `${note}${c !== 0x2e ? cmd : s ? `${sample}.` : v !== 255 ? `${volume}.` : "..." }|`;
  return n < 255 ? prn(n) : s ? `.${sample}` : c !== 0x2e ? cmd : v !== 255 ? ` ${volume}` : "...";
}

function vu(level) {
  const f = Math.round((level || 0) * 20);
  let b = '<span class="vu-lo">';
  let i = 0;
  for (; i < 10; i++) b += i < f ? "»" : " ";
  b += '</span><span class="vu-mid">';
  for (; i < 16; i++) b += i < f ? "»" : " ";
  b += '</span><span class="vu-hi">';
  for (; i < 20; i++) b += i < f ? "»" : " ";
  return `${b}</span>`;
}

const view = {
  mode: "tracker",
  builtKey: "",
  oldPos: -1,
  oldRow: -1,
  oldPat: -1,
  anim: null,
  lastFrame: 0,

  els() {
    return {
      root: document.getElementById("trackerView"),
      pattern: document.getElementById("modpattern"),
      samples: document.getElementById("modsamples"),
      channels: document.getElementById("modchannels"),
      empty: document.getElementById("trackerEmpty"),
    };
  },

  hex: hb,

  patternCount(mod) {
    return mod?.patterns || mod?.player?.patterns || 0;
  },

  build(mod, force) {
    const { pattern, samples, empty } = this.els();
    if (!pattern || !samples) return;
    this.oldPos = -1;
    this.oldRow = -1;
    this.oldPat = -1;
    if (!mod) {
      this.builtKey = "";
      pattern.innerHTML = "";
      samples.innerHTML = "";
      if (empty) {
        empty.hidden = false;
        empty.textContent = this.emptyHint || "Elige un .mod / .xm / .s3m para ver el patrón";
      }
      return;
    }
    const nPat = this.patternCount(mod);
    if (!nPat) {
      if (empty) {
        empty.hidden = false;
        empty.textContent = "Cargando patrón…";
      }
      return;
    }
    const key = `${mod.title}|${nPat}|${mod.channels || mod.player?.channels}|${mod.songlen || mod.player?.songlen}|${mod.signature}`;
    if (!force && key === this.builtKey && pattern.querySelector(".patterndata")) return;
    this.builtKey = key;

    try {
      let sampleHtml = "";
      const names = mod.samplenames || [];
      for (let i = 0; i < 31; i++) {
        sampleHtml += `<span class="samplelist" id="sample${hb(i + 1)}">${hb(i + 1)} ${rpe(
          pad(names[i], 28)
        )}</span>\n`;
      }
      samples.innerHTML = sampleHtml;

      const channels = mod.channels || mod.player?.channels || 4;
      let pd = "";
      for (let p = 0; p < nPat; p++) {
        pd += `<div class="patterndata" id="pattern${hb(p)}">`;
        for (let i = 0; i < 12; i++) pd += "\n";
        let pdata;
        try {
          pdata = mod.patterndata(p);
        } catch {
          pdata = [];
        }
        const rows = pdata && channels ? pdata.length / (5 * channels) : 0;
        for (let i = 0; i < rows; i++) {
          const pp = i * 5 * channels;
          pd += `<span class="patternrow" id="pattern${hb(p)}_row${hb(i)}">${hb(i)}|`;
          for (let c = 0; c < channels; c++) {
            pd += notef(
              pdata[pp + c * 5 + 0],
              pdata[pp + c * 5 + 1],
              pdata[pp + c * 5 + 2],
              pdata[pp + c * 5 + 3],
              pdata[pp + c * 5 + 4],
              channels
            );
          }
          pd += "</span>\n";
        }
        for (let i = 0; i < 24; i++) pd += "\n";
        pd += "</div>";
      }
      pattern.innerHTML = pd;
      if (empty) empty.hidden = true;
    } catch (err) {
      console.error("tracker build", err);
      if (empty) {
        empty.hidden = false;
        empty.textContent = "No se pudo leer el patrón";
      }
    }
  },

  tick(mod) {
    if (!mod) return;
    const { pattern, samples, channels } = this.els();
    const row = mod.row ?? mod.player?.row ?? 0;
    const pos = mod.position ?? mod.player?.position ?? 0;
    const pat = typeof mod.currentpattern === "function" ? mod.currentpattern() : 0;

    if (this.mode === "channels" && channels) {
      let even = "<br/>";
      let odd = "<br/>";
      for (let ch = 0; ch < (mod.channels || 0); ch++) {
        const name = rpe(pad(mod.samplenames?.[mod.currentsample?.(ch)] || "", 28));
        const line = `<span class="channelnr">${hb(ch)}</span> [${vu(mod.chvu?.[ch] || 0)}] <span class="hl">${hb(
          mod.currentsample?.(ch)
        )}</span>:<span class="channelsample">${name}</span><br/>`;
        if (ch & 1) even += line;
        else odd += line;
      }
      const evenEl = document.getElementById("even-channels");
      const oddEl = document.getElementById("odd-channels");
      if (evenEl) evenEl.innerHTML = even;
      if (oddEl) oddEl.innerHTML = odd;
    } else if (pattern) {
      if (this.oldPat >= 0 && this.oldRow >= 0) {
        document.getElementById(`pattern${hb(this.oldPat)}_row${hb(this.oldRow)}`)?.classList.remove("currentrow");
      }
      const rowEl = document.getElementById(`pattern${hb(pat)}_row${hb(row)}`);
      rowEl?.classList.add("currentrow");
      const patEl = document.getElementById(`pattern${hb(pat)}`);
      if (patEl) {
        if (this.oldPat !== pat) {
          document.getElementById(`pattern${hb(this.oldPat)}`)?.classList.remove("currentpattern");
          patEl.classList.add("currentpattern");
        } else if (!patEl.classList.contains("currentpattern")) {
          patEl.classList.add("currentpattern");
        }
        patEl.scrollTop = row * ROW_H;
      }
    }

    if ((row !== this.oldRow || pos !== this.oldPos) && samples) {
      samples.querySelectorAll(".activesample").forEach((el) => el.classList.remove("activesample"));
      if (typeof mod.noteon === "function") {
        for (let c = 0; c < (mod.channels || 0); c++) {
          try {
            if (mod.noteon(c)) {
              document.getElementById(`sample${hb(mod.currentsample(c) + 1)}`)?.classList.add("activesample");
            }
          } catch {
            /* channel table not ready yet */
          }
        }
      }
    }

    this.oldPos = pos;
    this.oldRow = row;
    this.oldPat = pat;
  },

  status(mod) {
    if (!mod) return "";
    try {
      const p = mod.player || {};
      const row = mod.row ?? p.row ?? 0;
      const pos = mod.position ?? p.position ?? 0;
      const songlen = mod.songlen || p.songlen || 0;
      const speed = mod.speed ?? p.speed;
      const bpm = mod.bpm || p.bpm || 0;
      let len = 64;
      if (typeof mod.currentpattlen === "function") {
        try {
          len = mod.currentpattlen() || 64;
        } catch {
          len = 64;
        }
      }
      return `pos ${hb(pos)}/${hb(songlen)} · row ${hb(row)}/${hb(Math.max(0, len - 1))} · speed ${
        speed ?? "-"
      } · ${bpm} BPM`;
    } catch {
      return "";
    }
  },

  setMode(mode) {
    this.mode = mode === "channels" ? "channels" : "tracker";
    const { pattern, channels, samples } = this.els();
    if (pattern) pattern.hidden = this.mode === "channels";
    if (channels) channels.hidden = this.mode !== "channels";
    if (samples) samples.hidden = false;
  },

  start(mod, mode, emptyHint) {
    this.mod = mod;
    this.emptyHint = emptyHint || "";
    this.setMode(mode);
    this.build(mod);
    this.stop();
    const loop = (ts) => {
      if (ts - this.lastFrame >= 40) {
        this.lastFrame = ts;
        if (this.mod) this.tick(this.mod);
      }
      this.anim = requestAnimationFrame(loop);
    };
    this.anim = requestAnimationFrame(loop);
  },

  stop() {
    if (this.anim) {
      cancelAnimationFrame(this.anim);
      this.anim = null;
    }
  },
};

export const TrackerView = view;
