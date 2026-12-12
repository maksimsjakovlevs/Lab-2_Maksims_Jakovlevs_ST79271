// Small Web Audio synthesiser with three medieval-inspired voices and a drone.
// No sound files are used: every tone is generated in the browser.

export const VOICES = {
  organetto: 'Organetto (portative organ)',
  psaltery: 'Psaltery (plucked strings)',
  gurdy: 'Hurdy-gurdy (bowed wheel)',
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.active = new Map();
    this.drone = null;
    this.volume = 0.6;
  }

  /** Browsers only allow audio after a user gesture, so the context is created lazily. */
  ensure() {
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!this.ctx) {
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  setVolume(v) {
    this.volume = v;
    if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
  }

  noteOn(id, freq, voice = 'organetto') {
    const ctx = this.ensure();
    if (!ctx) return;
    this.noteOff(id, true);
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, now);
    out.connect(this.master);
    const nodes = [];

    if (voice === 'psaltery') {
      // Bright attack that fades by itself, like a plucked string.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq * 8, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 1.2);
      filter.connect(out);
      for (const [type, mult, gain] of [['sawtooth', 1, 0.25], ['triangle', 2, 0.15]]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq * mult;
        g.gain.value = gain;
        osc.connect(g).connect(filter);
        nodes.push(osc);
      }
      out.gain.linearRampToValueAtTime(0.9, now + 0.005);
      out.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
      nodes.forEach((n) => { n.start(now); n.stop(now + 2.3); });
      this.active.set(id, { out, nodes, plucked: true });
      return;
    }

    if (voice === 'gurdy') {
      // Buzzing bowed tone with a slow vibrato.
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 5.5;
      lfoGain.gain.value = freq * 0.006;
      lfo.connect(lfoGain).connect(osc.frequency);
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = freq * 3;
      band.Q.value = 0.8;
      osc.connect(band).connect(out);
      nodes.push(osc, lfo);
      out.gain.linearRampToValueAtTime(0.55, now + 0.08);
    } else {
      // Organetto: a soft square pipe with an octave sine above it.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = freq * 5;
      filter.connect(out);
      for (const [type, mult, gain] of [['square', 1, 0.18], ['sine', 2, 0.35], ['sine', 1, 0.4]]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq * mult;
        g.gain.value = gain;
        osc.connect(g).connect(filter);
        nodes.push(osc);
      }
      out.gain.linearRampToValueAtTime(0.6, now + 0.03);
    }
    nodes.forEach((n) => n.start(now));
    this.active.set(id, { out, nodes, plucked: false });
  }

  noteOff(id, immediate = false) {
    const v = this.active.get(id);
    if (!v || !this.ctx) return;
    this.active.delete(id);
    const now = this.ctx.currentTime;
    const release = immediate ? 0.01 : v.plucked ? 0.6 : 0.18;
    v.out.gain.cancelScheduledValues(now);
    v.out.gain.setValueAtTime(Math.max(v.out.gain.value, 0.0001), now);
    v.out.gain.exponentialRampToValueAtTime(0.0001, now + release);
    v.nodes.forEach((n) => { try { n.stop(now + release + 0.02); } catch { /* already stopped */ } });
  }

  allOff() {
    for (const id of [...this.active.keys()]) this.noteOff(id, true);
  }

  /** Continuous fifth (C3 + G3), the drone strings of a hurdy-gurdy. */
  setDrone(on, freqs = [130.81, 196]) {
    const ctx = on ? this.ensure() : this.ctx;
    if (!ctx) return;
    if (this.drone) {
      const { out, nodes } = this.drone;
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
      nodes.forEach((n) => n.stop(ctx.currentTime + 0.6));
      this.drone = null;
    }
    if (!on) return;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.setTargetAtTime(0.12, ctx.currentTime, 0.3);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.connect(out).connect(this.master);
    const nodes = freqs.map((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      osc.connect(filter);
      osc.start();
      return osc;
    });
    this.drone = { out, nodes };
  }

  /** Short wooden click for the treadle metronome. */
  tick(accent = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = accent ? 1400 : 900;
    g.gain.setValueAtTime(0.5, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const engine = new AudioEngine();
