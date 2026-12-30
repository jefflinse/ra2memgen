/* ============================================================
   audio.js — synthesized Soviet UI sounds via Web Audio.
   No game assets: every effect is generated with oscillators
   and noise buffers.
   ============================================================ */

(function (global) {
  "use strict";

  const AudioFX = {
    ctx: null,
    master: null,
    enabled: true,

    ensure() {
      if (!this.ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },

    setEnabled(on) {
      this.enabled = on;
      if (on) this.ensure();
    },

    // Basic tone with an envelope.
    tone(opts) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + (opts.delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || "square";
      osc.frequency.setValueAtTime(opts.freq, t0);
      if (opts.freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.freqEnd), t0 + opts.dur);
      }
      const vol = opts.gain === undefined ? 0.08 : opts.gain;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + opts.dur + 0.05);
    },

    // White-noise burst through a filter.
    noise(opts) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + (opts.delay || 0);
      const dur = opts.dur;
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType || "bandpass";
      filter.frequency.setValueAtTime(opts.freq, t0);
      if (opts.freqEnd) filter.frequency.exponentialRampToValueAtTime(Math.max(1, opts.freqEnd), t0 + dur);
      filter.Q.value = opts.q === undefined ? 1 : opts.q;
      const gain = ctx.createGain();
      const vol = opts.gain === undefined ? 0.1 : opts.gain;
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.05);
    },

    /* ----- named effects ----- */

    hover() {
      this.tone({ freq: 1500, dur: 0.035, type: "square", gain: 0.025 });
    },

    click() {
      // RA2-style double blip
      this.tone({ freq: 880, dur: 0.05, type: "square", gain: 0.06 });
      this.tone({ freq: 660, dur: 0.06, type: "square", gain: 0.06, delay: 0.055 });
    },

    select() {
      this.tone({ freq: 520, dur: 0.07, type: "square", gain: 0.06 });
      this.tone({ freq: 780, dur: 0.09, type: "square", gain: 0.06, delay: 0.07 });
      this.tone({ freq: 1040, dur: 0.12, type: "square", gain: 0.05, delay: 0.15 });
    },

    error() {
      this.tone({ freq: 220, dur: 0.16, type: "sawtooth", gain: 0.07 });
      this.tone({ freq: 180, dur: 0.22, type: "sawtooth", gain: 0.07, delay: 0.14 });
    },

    alarm() {
      // Soviet two-tone alert, three cycles
      for (let i = 0; i < 3; i++) {
        this.tone({ freq: 440, freqEnd: 880, dur: 0.18, type: "sawtooth", gain: 0.05, delay: i * 0.42 });
        this.tone({ freq: 880, freqEnd: 440, dur: 0.18, type: "sawtooth", gain: 0.05, delay: i * 0.42 + 0.2 });
      }
    },

    zap() {
      this.noise({ freq: 3000, freqEnd: 400, dur: 0.22, q: 6, gain: 0.12 });
      this.tone({ freq: 1800, freqEnd: 120, dur: 0.2, type: "sawtooth", gain: 0.05 });
    },

    boom() {
      this.noise({ freq: 900, freqEnd: 60, dur: 0.9, filterType: "lowpass", q: 0.7, gain: 0.22 });
      this.tone({ freq: 90, freqEnd: 30, dur: 0.8, type: "sine", gain: 0.18 });
    },

    launch() {
      this.noise({ freq: 400, freqEnd: 2400, dur: 0.7, q: 2, gain: 0.1 });
      this.tone({ freq: 160, freqEnd: 640, dur: 0.7, type: "sawtooth", gain: 0.05 });
    },

    // Spoken unit voice via speechSynthesis (opt-in).
    voiceEnabled: false,
    speak(text) {
      if (!this.voiceEnabled) return;
      try {
        const synth = global.speechSynthesis;
        if (!synth) return;
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.9;
        utter.pitch = 0.55; // deep Soviet comrade
        utter.volume = 1;
        synth.speak(utter);
      } catch (e) { /* voice is best-effort */ }
    }
  };

  global.AudioFX = AudioFX;
})(typeof window !== "undefined" ? window : globalThis);