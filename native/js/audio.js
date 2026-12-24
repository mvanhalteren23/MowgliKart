// Same sounds as the browser game, played by the native mixer. Short beeps are drawn once at start-up.
import { save } from '../../src/save.js';
import { BANK } from '../../src/soundbank.js';
import { LIVE, LOOPS, PAD } from './livebank.js';
const TRACK = ['yeti', 'surf', 'jungle', 'dragon', 'menu', 'robot'], CLIP = { mini: 'boost', pad: 'boost', slip: 'boost', launch: 'boost', trickBoost: 'boost', wall: 'crash', bump: 'crash' };
const LEVEL = { soda: 0.7, slip: 0.7, banana: 0.7, sling: 0.7, missile: 0.65, blast: 0.8, boom: 0.85, side: 0.6, coin: 0.45, hop: 0.4, land: 0.5, trick: 0.55, tier: 0.4, win: 0.8, lose: 0.7, lap: 0.6, boost: 0.55, spin: 0.75, hen: 0.7, box: 0.55, snow: 0.8, comet: 0.7, crash: 0.5, cheer: 0.6, roar: 1 };
const BEEP = { // [from, to, seconds, wave, loudness, start]
  move: [[520, 620, 0.05, 't', 0.18, 0]], ok: [[520, 780, 0.08, 't', 0.25, 0], [780, 1040, 0.12, 't', 0.22, 0.07]], back: [[520, 330, 0.12, 't', 0.2, 0]], count: [[440, 440, 0.22, 'q', 0.2, 0]], go: [[880, 880, 0.55, 'q', 0.22, 0], [1320, 1320, 0.5, 'q', 0.1, 0]], dodge: [[700, 1500, 0.14, 't', 0.25, 0], [1500, 2200, 0.12, 't', 0.16, 0.09]], block: [[300, 120, 0.14, 's', 0.45, 0]], item: [[880, 880, 0.08, 't', 0.2, 0], [1174, 1174, 0.2, 't', 0.2, 0.08]], pop: [[900, 1900, 0.09, 's', 0.3, 0]], bubble: [[400, 1200, 0.3, 's', 0.22, 0]], final: Array.from({ length: 5 }, (_, i) => [784 + (i % 2) * 262, 784 + (i % 2) * 262, 0.1, 'q', 0.13, i * 0.1]),
};
export class Audio {
  constructor() {
    this.f = {}; for (const n of ['sfx', 'cast', 'engine', 'skid', 'live', 'rain', 'wind']) this.f[n] = N.aload(n); this.said = {}; this.eng = []; this.cur = null; this.beep = {}; const SR = 24000;
    for (const [k, l] of Object.entries(BEEP)) { const T = Math.max(...l.map((q) => q[5] + q[2])) + 0.03, d = new Float32Array(Math.ceil(T * SR)); for (const [a, b, s, w, g, at] of l) { let p = 0; const n = Math.floor(s * SR), o = Math.floor(at * SR), r = Math.log(b / a) / n; for (let i = 0; i < n; i++) { p += (a * Math.exp(r * i)) / SR; const u = p % 1, v = w === 's' ? Math.sin(u * 6.2832) : w === 't' ? 1 - 4 * Math.abs(u - 0.5) : u < 0.5 ? 0.7 : -0.7; d[o + i] += v * g * Math.min(1, i / 120) * Math.exp((-5.5 * i) / n); } } this.beep[k] = N.apcm(d, SR); } this.vol();
  }
  vol() { N.abus(0, (save.music / 10) * (this.low ? 0.18 : 0.5), 0.1); N.abus(1, (save.sfx / 10) * 0.8, 0.05); }
  duck(on) { this.low = on; this.vol(); }
  clip(n, g = 1, rate = 1) { const lv = LIVE[n], own = BANK.cast[n], c = lv ?? own ?? BANK.sprite[n]; return c ? N.aplay(lv ? this.f.live : own ? this.f.cast : this.f.sfx, c[0], c[1], g, rate, 1, 0, 0) : 0; }
  announce(n) { return this.clip('a_' + n, 0.95); }
  line(v, l) { return { dog: 1, rex: 1, hen: 1, fish: 1 }[v] ? `${v}_${l === 'ohno' ? 'sad' : Math.random() < 0.5 ? 'yay' : 'yay2'}` : `${v}_${l}`; }
  shout(d, l, chance = 1) { if (Math.random() > chance) return; const t = N.now(); if (t < (this.said[d.id] ?? 0)) return; this.said[d.id] = t + 2600; this.clip(this.line(d.voice, l), 0.85); }
  hello(d) { if (this.hi) N.aend(this.hi, 0.05); this.hi = this.clip(this.line(d.voice, 'pick'), 0.9); }
  play(n, e = {}) { const c = n === 'spin' && e.why === 'banana' ? 'slip' : n === 'burst' && e.kind === 'missile' ? 'blast' : CLIP[n] ?? n; if (LEVEL[c] && this.clip(c, LEVEL[c], 0.95 + Math.random() * 0.1)) return; if (this.beep[n] !== undefined) N.aplay(this.beep[n], 0, 0, 1, 1, 1, 0, 0); }
  /** Sounds of the living course; g fades them with distance. */
  live(e, g, giant) { const V = { smash: ['smash', 0.55 * g], bang: ['blast', 1 * g], thunder: ['thunder', 0.8], slide: ['rumble', 0.9], timber: ['timber', 0.9], opened: ['blast', 0.6], shut: ['timber', 0.6], splash: ['splash', 0.6], caught: ['roar_' + giant, 1], angry: ['roar_' + giant, 1], bossthrow: ['roar_' + giant, 0.45], thrown: ['fling', 0.9], back: ['land', 0.8], popped: ['popped', 0.8], bosshit: ['crash', 0.8], won: ['cheer', 1], dark: ['powerdown', 0.9], light: ['powerup', 0.7], star: ['win', 0.8] }[e.type]; const t = N.now(); if (e.type === 'knock' && e.v > 7 && g > 0.2) { if (t < (this.kn ?? 0)) return; this.kn = t + 90; return void this.clip('knock', Math.min(0.5, e.v * 0.025) * g, 0.85 + Math.random() * 0.35); } if (V && V[1] > 0.04) this.clip(V[0], V[1], 0.94 + Math.random() * 0.12) || this.clip({ smash: 'crash', splash: 'snow', popped: 'coin', fling: 'whoa', timber: 'crash', rumble: 'roar' }[V[0]] ?? 'crash', V[1] * 0.6); }
  /** Rain on the roof and wind in the trees, following the weather. */
  sky(w) { for (const [n, v] of [['rain', (w?.rain ?? 0) * 0.55], ['wind', Math.min(1, Math.abs(w?.gust ?? 0) * 0.7 + (w?.snow ?? 0) * 0.35) * 0.5]]) { if (!N.aready(this.f[n])) continue; const q = (this.amb ??= {}); if (!q[n]) { if (v < 0.01) continue; q[n] = N.aplay(this.f[n], PAD, 0, 0, 1, 1, LOOPS[n], 0); } N.aset(q[n], v, 1, 0.4); } }
  engines(l) {
    const { engine: E, skid: S } = this.f; if (!N.aready(E) || !N.aready(S)) return; const q = Math.sqrt(l.length || 1);
    l.forEach((e, i) => { const g = (this.eng[i] ??= { m: N.aplay(E, BANK.pad, 0, 0, 1, 1, BANK.loops.engine, 0), k: N.aplay(S, BANK.pad, 0, 0, 1, 1, BANK.loops.skid, 0) }); N.aset(g.m, (e.gas ? 0.5 : 0.32) / q, 0.62 + e.v * 0.78 + (e.gas ? 0.06 : 0) + i * 0.03, 0.08); N.aset(g.k, (e.drift ? 0.3 : 0) / q, 0.9 + e.v * 0.15, 0.06); }); for (let i = l.length; i < this.eng.length; i++) { N.aset(this.eng[i].m, 0, 0.7, 0.05); N.aset(this.eng[i].k, 0, 1, 0.05); }
  }
  song(i, fast = 1) { if (i === this.cur) { if (this.tune) N.aset(this.tune, 1.1, fast, 0.4); this.fast = fast; return; } this.cur = i; this.fast = fast; if (this.tune) N.aend(this.tune, 0.2); this.tune = 0; if (i === null || i < 0) return; for (const n of TRACK) if (n !== 'menu' && n !== TRACK[i] && this.f[n] !== undefined) { N.adrop(this.f[n]); delete this.f[n]; } this.f[TRACK[i]] ??= N.aload(TRACK[i]); }
  tick() { const i = this.cur; if (i >= 0 && i !== null && !this.tune && N.aready(this.f[TRACK[i]])) this.tune = N.aplay(this.f[TRACK[i]], BANK.pad, 0, 1.1, this.fast, 0, BANK.music[TRACK[i]], 0); }
}
