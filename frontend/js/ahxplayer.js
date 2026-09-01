/* Thin Modplayer-shaped wrapper around bartman/Abyss AHX.js */

function AhxPlayer() {
  this.engine = "ahx";
  this.url = "";
  this.format = "ahx";
  this.state = "idle";
  this.loading = false;
  this.playing = false;
  this.paused = false;
  this.repeat = false;
  this.endofsong = false;
  this.onReady = function () {};
  this.onPlay = function () {};
  this.onStop = function () {};
  this.master = null;
  this.song = null;
  this.player = { row: 0, position: 0, speed: 6, bpm: 125, songlen: 0, patterns: 0, channels: 4 };
  this.title = "";
  this.signature = "AHX";
  this.songlen = 0;
  this.channels = 4;
  this.patterns = 0;
  this.samplenames = [];
  this.chvu = new Float32Array(4);
  this.duration = 0;
  this.context = null;
  this.gainNode = null;
  this._loadSeq = 0;
}

AhxPlayer.prototype._core = function () {
  return this.master?.Output?.Player || null;
};

AhxPlayer.prototype.load = function (url) {
  if (typeof AHXSong !== "function" || typeof AHXMaster !== "function") return false;
  this.url = url;
  this.format = "ahx";
  this.state = "loading..";
  this.loading = true;
  this.endofsong = false;
  const seq = ++this._loadSeq;
  const self = this;
  fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error("No se pudo cargar el AHX");
      return r.arrayBuffer();
    })
    .then((buf) => {
      if (seq !== self._loadSeq) return;
      const u8 = new Uint8Array(buf);
      const mag = String.fromCharCode(u8[0] || 0, u8[1] || 0, u8[2] || 0);
      if (mag !== "THX") throw new Error("No es un archivo AHX válido");
      const dt = new dataType();
      let bin = "";
      for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
      dt.data = bin;
      const song = new AHXSong();
      try {
        song.InitSong(dt);
      } catch (err) {
        throw new Error("AHX ilegible o corrupto");
      }
      self.song = song;
      self.title = (song.Name || "").split("\0")[0];
      self.signature = `AHX${song.Revision}`;
      self.songlen = song.PositionNr || 0;
      self.patterns = song.PositionNr || 0;
      self.channels = 4;
      self.samplenames = [];
      for (let i = 1; i < 32; i++) {
        self.samplenames.push(song.Instruments[i]?.Name || "");
      }
      const tempo = 6;
      const mul = song.SpeedMultiplier || 1;
      self.duration = (song.PositionNr * song.TrackLength * tempo) / (50 * mul);
      self.player.songlen = self.songlen;
      self.player.patterns = self.patterns;
      self.player.channels = 4;
      self.state = "ready.";
      self.loading = false;
      self.onReady();
    })
    .catch((err) => {
      if (seq !== self._loadSeq) return;
      self.state = "error!";
      self.loading = false;
      self.loadError = err.message || "No se pudo leer el AHX";
      self.onReady();
    });
  return true;
};

AhxPlayer.prototype.play = function () {
  if (this.loading || !this.song) return false;
  if (!this.master) this.master = AHXMaster();
  if (this.paused && this.master.AudioNode && this.gainNode) {
    try {
      this.master.AudioNode.connect(this.gainNode);
    } catch {
      /* already connected */
    }
    this.paused = false;
    this.playing = true;
    this.onPlay();
    return true;
  }
  this.master.Play(this.song);
  const ctx = this.master.AudioContext;
  this.context = ctx;
  if (ctx && this.master.AudioNode) {
    try {
      this.master.AudioNode.disconnect();
    } catch {
      /* first connect */
    }
    if (!this.gainNode || this.gainNode.context !== ctx) {
      this.gainNode = ctx.createGain();
    }
    this.master.AudioNode.connect(this.gainNode);
    this.gainNode.connect(ctx.destination);
  }
  this.paused = false;
  this.playing = true;
  this.endofsong = false;
  this.onPlay();
  return true;
};

AhxPlayer.prototype.pause = function () {
  if (!this.master?.AudioNode) return;
  if (this.paused) {
    try {
      this.master.AudioNode.connect(this.gainNode || this.master.AudioContext.destination);
    } catch {
      /* ignore */
    }
    this.paused = false;
    this.playing = true;
  } else {
    try {
      this.master.AudioNode.disconnect();
    } catch {
      /* ignore */
    }
    this.paused = true;
    this.playing = false;
  }
};

AhxPlayer.prototype.stop = function () {
  this.paused = false;
  this.playing = false;
  try {
    this.master?.Stop();
  } catch {
    /* ignore */
  }
  this.onStop();
};

AhxPlayer.prototype.setrepeat = function (rep) {
  this.repeat = !!rep;
};

AhxPlayer.prototype.setVolume = function (v) {
  if (this.gainNode) this.gainNode.gain.value = Number(v) || 0;
};

AhxPlayer.prototype.sync = function () {
  const p = this._core();
  const song = this.song;
  if (!p || !song) return;
  this.row = p.NoteNr || 0;
  this.position = p.PosNr || 0;
  this.speed = p.Tempo || 6;
  this.bpm = Math.round(50 * (song.SpeedMultiplier || 1) * (15 / Math.max(1, this.speed)));
  this.player.row = this.row;
  this.player.position = this.position;
  this.player.speed = this.speed;
  this.player.bpm = this.bpm;
  this.player.songlen = song.PositionNr;
  for (let ch = 0; ch < 4; ch++) {
    const vol = p.Voices[ch]?.AudioVolume || p.Voices[ch]?.VoiceVolume || 0;
    this.chvu[ch] = Math.min(1, vol / 48);
  }
  if (p.SongEndReached) {
    p.SongEndReached = 0;
    if (!this.repeat) this.endofsong = true;
  }
};

AhxPlayer.prototype.currentpattern = function () {
  return this._core()?.PosNr || 0;
};

AhxPlayer.prototype.currentpattlen = function () {
  return this.song?.TrackLength || 64;
};

AhxPlayer.prototype.noteon = function (ch) {
  const v = this._core()?.Voices?.[ch];
  return v && (v.AudioVolume || v.VoiceVolume) > 0 ? 1 : 0;
};

AhxPlayer.prototype.currentsample = function (ch) {
  const v = this._core()?.Voices?.[ch];
  const inst = v?.Instrument;
  if (!inst || !this.song) return 0;
  const idx = this.song.Instruments.indexOf(inst);
  return idx > 0 ? idx : 0;
};

AhxPlayer.prototype.patterndata = function (pn) {
  const song = this.song;
  if (!song?.Positions?.[pn]) return [];
  const nch = 4;
  const rows = song.TrackLength || 0;
  const out = new Uint8Array(rows * 5 * nch);
  const pos = song.Positions[pn];
  for (let row = 0; row < rows; row++) {
    for (let ch = 0; ch < nch; ch++) {
      const trackIdx = pos.Track[ch] || 0;
      const step = song.Tracks[trackIdx]?.[row] || { Note: 0, Instrument: 0, FX: 0, FXParam: 0 };
      const o = (row * nch + ch) * 5;
      if (!step.Note) {
        out[o] = 255;
      } else {
        const n = step.Note - 1;
        out[o] = ((Math.floor(n / 12) + 1) << 4) | (n % 12);
      }
      out[o + 1] = step.Instrument || 0;
      out[o + 2] = 255;
      if (!step.FX && !step.FXParam) {
        out[o + 3] = 0x2e;
        out[o + 4] = 0;
      } else {
        const fx = step.FX & 0x0f;
        out[o + 3] = fx < 10 ? 0x30 + fx : 0x41 + fx - 10;
        out[o + 4] = step.FXParam & 0xff;
      }
    }
  }
  return out;
};
