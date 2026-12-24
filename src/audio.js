import { save } from './save.js';
import { BANK } from './soundbank.js';
// Recorded music, effects and voices live in public/audio. The synthesised versions below play until those have loaded, or if they can't.
const TRACK = ['yeti', 'surf', 'jungle', 'dragon', 'menu', 'robot'], CLIP = { mini: 'boost', pad: 'boost', slip: 'boost', launch: 'boost', trickBoost: 'boost', wall: 'crash', bump: 'crash' };
const LEVEL = { soda: 0.7, slip: 0.7, banana: 0.7, sling: 0.7, missile: 0.65, blast: 0.8, boom: 0.85, side: 0.6, coin: 0.45, hop: 0.4, land: 0.5, trick: 0.55, tier: 0.4, win: 0.8, lose: 0.7, lap: 0.6,  boost: 0.55, spin: 0.75, hen: 0.7, box: 0.55, snow: 0.8, comet: 0.7, crash: 0.5, cheer: 0.6, roar: 1 };
const N = (n) => 440 * 2 ** ((n - 69) / 12);
const SONGS = [ // root, scale, tempo, lead pattern seed, wave
  { root: 60, bpm: 138, ch: [0, 5, 7, 5], sc: [0, 2, 4, 7, 9], lead: 'square', mel: [0, 2, 4, 2, 5, 4, 2, -1, 0, 2, 4, 5, 7, 5, 4, -1] },
  { root: 57, bpm: 128, ch: [0, 5, 3, 7], sc: [0, 2, 4, 7, 9], lead: 'triangle', mel: [4, -1, 4, 5, -1, 4, 2, -1, 0, -1, 2, 4, -1, 2, 0, -1] },
  { root: 52, bpm: 122, ch: [0, 0, 3, 5], sc: [0, 3, 5, 7, 10], lead: 'square', mel: [0, 0, 3, -1, 2, 2, 4, -1, 0, 0, 3, 4, 5, 4, 3, 2] },
  { root: 57, bpm: 134, ch: [0, 3, 5, 7], sc: [0, 2, 4, 7, 9], lead: 'triangle', mel: [5, 4, 2, 4, 0, -1, 2, 4, 5, 7, 5, 4, 2, -1, 4, 2] },
  { root: 55, bpm: 112, ch: [0, 5, 7, 0], sc: [0, 2, 4, 7, 9], lead: 'triangle', mel: [0, -1, 2, 4, -1, 4, 2, -1, 5, -1, 4, 2, -1, 0, 2, -1] },
  { root: 60, bpm: 140, ch: [0, 5, 3, 7], sc: [0, 2, 4, 7, 9], lead: 'square', mel: [0, 4, 2, 4, 5, -1, 4, 2, 0, 4, 2, 4, 7, 5, 4, -1] },
];
export class Audio {
  constructor() { this.eng = []; this.buf = {}; this.said = {}; }
  /** Fetch and decode one file; resolves to null when it isn't available, so callers fall back to the synth. */
  load(n) { return (this.buf[n] ??= fetch(new URL(`audio/${n}.mp3`, document.baseURI)).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => this.c.decodeAudioData(b)).catch(() => null).then((b) => { this.buf[n].ready = b; return b; })); }
  clip(n, { g = 1, rate = 1, out = this.sfx } = {}) { const own = BANK.cast[n], b = (own ? this.buf.cast : this.buf.sfx)?.ready, c = own ?? BANK.sprite[n]; if (!b || !c) return false; const s = this.c.createBufferSource(), v = this.c.createGain(); s.buffer = b; s.playbackRate.value = rate; v.gain.value = g; s.connect(v).connect(out); s.start(0, c[0], c[1]); return s; }
  announce(n) { return this.c ? this.clip('a_' + n, { g: 0.95 }) : false; }
  /** A driver's own shout, never more than one every couple of seconds each. */
  shout(driver, line, chance = 1) { if (!this.c || Math.random() > chance) return; const t = this.c.currentTime; if (t < (this.said[driver.id] ?? 0)) return; this.said[driver.id] = t + 2.6; this.clip(this.line(driver.voice, line), { g: 0.85 }); }
  /** People have words; animals have a happy noise and a sad one. */
  line(v, l) { const cry = { dog: 1, rex: 1, hen: 1, fish: 1 }[v]; return cry ? `${v}_${l === 'ohno' ? 'sad' : Math.random() < 0.5 ? 'yay' : 'yay2'}` : `${v}_${l}`; }
  /** Say hello when picked in the garage, cutting off whoever was talking. */
  hello(d) { if (!this.c) return; try { this.hi?.stop(); } catch { /* already finished */ } this.hi = this.clip(this.line(d.voice, 'pick'), { g: 0.9 }) || null; }
  wake() { if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; } const AC = window.AudioContext ?? window.webkitAudioContext; if (!AC) return; const c = (this.c = new AC()); this.out = c.createDynamicsCompressor(); this.out.connect(c.destination); this.mus = c.createGain(); this.mus.connect(this.out); this.sfx = c.createGain(); this.sfx.connect(this.out); const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = b; this.vol(); for (const n of ['sfx', 'cast', 'engine', 'skid']) this.load(n); if (this.want !== undefined) this.song(this.want); }
  vol() { if (!this.c) return; this.mus.gain.value = (save.music / 10) * (this.low ? 0.18 : 0.5); this.sfx.gain.value = (save.sfx / 10) * 0.8; }
  tone(f0, f1, dur, { type = 'square', g = 0.2, at = 0, out = this.sfx, a = 0.005 } = {}) { const c = this.c; if (!c) return; const t = Math.max(c.currentTime, 0) + at, o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(v).connect(out); o.start(t); o.stop(t + dur + 0.02); }
  noise(dur, { f = 1200, f1 = f, q = 0.8, g = 0.2, type = 'bandpass', at = 0, out = this.sfx } = {}) { const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(b).connect(v).connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.02); }
  play(n, e = {}) {
    if (!this.c) return; const cl = n === 'spin' && e.why === 'banana' ? 'slip' : n === 'burst' && e.kind === 'missile' ? 'blast' : CLIP[n] ?? n; if (LEVEL[cl] && this.clip(cl, { g: LEVEL[cl], rate: 0.95 + Math.random() * 0.1 })) return; const T = (...a) => this.tone(...a), S = (...a) => this.noise(...a);
    switch (n) {
      case 'move': T(520, 620, 0.05, { type: 'triangle', g: 0.18 }); break; case 'ok': T(520, 780, 0.08, { type: 'triangle', g: 0.25 }); T(780, 1040, 0.12, { type: 'triangle', g: 0.22, at: 0.07 }); break; case 'back': T(520, 330, 0.12, { type: 'triangle', g: 0.2 }); break;
      case 'count': T(440, 440, 0.22, { g: 0.2 }); break; case 'go': T(880, 880, 0.55, { g: 0.22 }); T(1320, 1320, 0.5, { g: 0.1 }); break; case 'hop': T(300, 560, 0.1, { type: 'sine', g: 0.2 }); break; case 'tier': T(500 + e.tier * 220, 900 + e.tier * 320, 0.14, { type: 'sawtooth', g: 0.1 }); break;
      case 'fizz': case 'soda': S(0.07, { f: 3200, f1: 900, g: 0.5 }); S(0.75, { f: 5200, f1: 2600, type: 'highpass', g: 0.3, at: 0.06 }); T(180, 620, 0.45, { type: 'sawtooth', g: 0.14, at: 0.06 }); break;
      case 'banana': T(520, 260, 0.16, { type: 'sine', g: 0.3 }); S(0.08, { f: 700, g: 0.15 }); break; case 'sling': T(220, 900, 0.07, { type: 'triangle', g: 0.32 }); S(0.12, { f: 2600, f1: 900, g: 0.25, at: 0.05 }); break; case 'missile': S(0.9, { f: 500, f1: 2400, g: 0.45 }); T(900, 300, 0.7, { type: 'sawtooth', g: 0.1 }); break; case 'boom': T(150, 38, 0.6, { type: 'sine', g: 0.75 }); S(0.35, { f: 260, f1: 70, type: 'lowpass', g: 0.6 }); break; case 'side': T(660, 990, 0.12, { type: 'triangle', g: 0.18 }); break;
      case 'mini': case 'pad': case 'slip': case 'launch': case 'trickBoost': S(0.6, { f: 500, f1: 2600, g: 0.3 }); T(180, 520, 0.4, { type: 'sawtooth', g: 0.12 }); break; case 'trick': T(660, 1320, 0.16, { type: 'triangle', g: 0.25 }); T(990, 1760, 0.18, { type: 'triangle', g: 0.18, at: 0.08 }); break;
      case 'coin': T(1180, 1180, 0.07, { g: 0.09 }); T(1580, 1580, 0.2, { g: 0.09, at: 0.06 }); break; case 'box': for (let i = 0; i < 4; i++) T(620 + i * 150, 640 + i * 150, 0.09, { type: 'triangle', g: 0.14, at: i * 0.045 }); break; case 'item': T(880, 880, 0.08, { type: 'triangle', g: 0.2 }); T(1174, 1174, 0.2, { type: 'triangle', g: 0.2, at: 0.08 }); break;
      case 'spin': T(700, 140, 0.7, { type: 'sawtooth', g: 0.16 }); S(0.4, { f: 900, f1: 300, g: 0.25 }); break; case 'wall': S(0.18, { f: 300, f1: 90, type: 'lowpass', g: 0.6 }); break; case 'bump': S(0.1, { f: 420, f1: 160, type: 'lowpass', g: 0.35 }); break; case 'land': S(0.14, { f: 260, f1: 80, type: 'lowpass', g: 0.4 }); break; case 'pop': T(900, 1900, 0.09, { type: 'sine', g: 0.3 }); break;
      case 'snow': T(260, 700, 0.18, { type: 'sine', g: 0.3 }); S(0.2, { f: 1800, g: 0.15 }); break; case 'bubble': T(400, 1200, 0.3, { type: 'sine', g: 0.22 }); break;
      case 'hen': for (let i = 0; i < 4; i++) { T(760, 560, 0.07, { type: 'sawtooth', g: 0.13, at: i * 0.11 }); } T(620, 1250, 0.3, { type: 'sawtooth', g: 0.15, at: 0.46 }); break; case 'roar': T(140, 60, 1.0, { type: 'sawtooth', g: 0.4, a: 0.1 }); S(1.0, { f: 400, f1: 160, g: 0.5 }); break; case 'comet': for (let i = 0; i < 8; i++) T(523 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 28][i] / 12), 523 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 28][i] / 12), 0.16, { g: 0.1, at: i * 0.07 }); break;
      case 'lap': T(784, 784, 0.12, { g: 0.13 }); T(1046, 1046, 0.25, { g: 0.13, at: 0.12 }); break; case 'final': for (let i = 0; i < 5; i++) T(784 + (i % 2) * 262, 784 + (i % 2) * 262, 0.1, { g: 0.13, at: i * 0.1 }); break; case 'win': [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => T(N(67 + s), N(67 + s), 0.3, { g: 0.13, at: i * 0.12 })); break; case 'lose': [7, 5, 4, 0].forEach((s, i) => T(N(60 + s), N(60 + s), 0.3, { type: 'triangle', g: 0.22, at: i * 0.18 })); break;
    }
  }
  engines(list) { // list of {v 0..1.4, gas, drift, off}
    const E = this.buf.engine?.ready, K = this.buf.skid?.ready; if (!this.c || !E || !K) return; const c = this.c, t = c.currentTime;
    const loop = (b, len) => { const s = c.createBufferSource(), v = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = BANK.pad; s.loopEnd = BANK.pad + len; v.gain.value = 0; s.connect(v).connect(this.sfx); s.start(0, BANK.pad + Math.random() * len); return { s, v }; };
    list.forEach((e, i) => { const g = (this.eng[i] ??= { m: loop(E, BANK.loops.engine), k: loop(K, BANK.loops.skid) }), q = Math.sqrt(list.length); g.m.s.playbackRate.setTargetAtTime(0.62 + e.v * 0.78 + (e.gas ? 0.06 : 0) + i * 0.03, t, 0.07); g.m.v.gain.setTargetAtTime((e.gas ? 0.5 : 0.32) / q, t, 0.08); g.k.s.playbackRate.setTargetAtTime(0.9 + e.v * 0.15, t, 0.1); g.k.v.gain.setTargetAtTime((e.drift ? 0.3 : 0) / q, t, 0.05); });
    for (let i = list.length; i < this.eng.length; i++) for (const g of [this.eng[i].m, this.eng[i].k]) g.v.gain.setTargetAtTime(0, t, 0.05);
  }
  song(i, fast = 1) {
    this.want = i; this.fast = fast; if (!this.c) return; if (i === this.cur) { this.tune?.s.playbackRate.setTargetAtTime(fast, this.c.currentTime, 0.4); return; }
    this.cur = i; clearInterval(this.tm); const old = this.tune; this.tune = null; if (old) { old.v.gain.setTargetAtTime(0, this.c.currentTime, 0.12); old.s.stop(this.c.currentTime + 0.8); } if (i === null || i < 0) return;
    this.load(TRACK[i]).then((b) => { if (this.cur !== i || this.tune) return; if (!b) return this.synth(); const s = this.c.createBufferSource(), v = this.c.createGain(); s.buffer = b; s.loop = true; s.loopStart = BANK.pad; s.loopEnd = BANK.pad + BANK.music[TRACK[i]]; s.playbackRate.value = this.fast; v.gain.value = 1.1; s.connect(v).connect(this.mus); s.start(0, BANK.pad); this.tune = { s, v }; });
  }
  duck(on) { this.low = on; if (this.c) this.mus.gain.setTargetAtTime((save.music / 10) * (on ? 0.18 : 0.5), this.c.currentTime, 0.1); }
  synth() { this.step = 0; this.next = this.c.currentTime + 0.08; this.tm = setInterval(() => this.sched(), 60); }
  sched() { const c = this.c, s = SONGS[this.cur]; if (!s || c.state !== 'running' || save.music === 0) { this.next = c.currentTime + 0.1; return; } if (this.next < c.currentTime - 0.3) this.next = c.currentTime;
    while (this.next < c.currentTime + 0.22) { const d = 60 / (s.bpm * this.fast) / 2, k = this.step, at = this.next - c.currentTime, bar = Math.floor(k / 8), ch = s.ch[bar % 4], o = { out: this.mus }, b = k % 8, P = (q) => (q < 0 ? 0 : s.sc[q % 5] + 12 * Math.floor(q / 5));
      if (b % 2 === 0 || b === 7) this.tone(N(s.root - 24 + ch + (b === 4 ? 7 : b === 7 ? 12 : 0)), N(s.root - 24 + ch + (b === 4 ? 7 : b === 7 ? 12 : 0)), d * 1.1, { ...o, type: 'triangle', g: 0.42, at }); if (b % 2) for (const q of [0, 4, 7]) this.tone(N(s.root + ch + q), N(s.root + ch + q), d * 0.55, { ...o, g: 0.045, at });
      const sec = Math.floor(bar / 4) % 4, m = s.mel[(k + (sec === 2 ? 5 : 0)) % 16]; if (m >= 0 && !(sec === 3 && b > 5)) { const f = N(s.root + 12 + P(m + (sec === 1 ? 1 : 0)) + (ch === 7 ? 2 : 0) * 0); this.tone(f, f, d * 1.25, { ...o, type: s.lead, g: s.lead === 'square' ? 0.075 : 0.2, at }); }
      if (b === 0 || b === 4 || (b === 3 && bar % 2)) this.tone(130, 45, 0.13, { ...o, type: 'sine', g: 0.6, at }); if (b === 2 || b === 6) this.noise(0.12, { f: 1900, g: 0.28, at, out: this.mus }); this.noise(0.035, { f: 8000, g: b % 2 ? 0.1 : 0.05, type: 'highpass', at, out: this.mus }); this.next += d; this.step++; } }
}
