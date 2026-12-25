/** All sound is synthesised here: no audio files, no licences, no downloads. */
import type { Elem, Reaction } from '../sim/types';
let ac: AudioContext | null = null, master: GainNode, sfx: GainNode, mus: GainNode, noiseBuf: AudioBuffer, echo: DelayNode;
let vol = { music: 0.6, sfx: 0.8 }, last: Record<string, number> = {};
export function initAudio(): void {
  if (ac) { if (ac.state === 'suspended') void ac.resume(); return; }
  try { ac = new AudioContext(); } catch { return; }
  const comp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = 0.7; master.connect(comp); comp.connect(ac.destination);
  sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(master); mus.connect(master);
  echo = ac.createDelay(1); echo.delayTime.value = 0.36; const fb = ac.createGain(); fb.gain.value = 0.38; const lp = ac.createBiquadFilter(); lp.frequency.value = 1700; echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(mus);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  setVolume(vol.music, vol.sfx); next = ac.currentTime + 0.1; setInterval(schedule, 90);
}
export function setVolume(music: number, s: number): void { vol = { music, sfx: s }; if (ac) { mus.gain.setTargetAtTime(music * 0.55, ac.currentTime, 0.1); sfx.gain.setTargetAtTime(s * 0.75, ac.currentTime, 0.05); } }
export const suspendAudio = (off: boolean) => { if (ac) void (off ? ac.suspend() : ac.resume()); };
function tone(f: number, f2: number, dur: number, type: OscillatorType, g: number, at = 0, out: AudioNode = sfx): void { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a); a.connect(out); o.start(t); o.stop(t + dur + 0.02); }
function noise(dur: number, f: number, f2: number, g: number, q = 1, type: BiquadFilterType = 'bandpass', at = 0): void { if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(a); a.connect(sfx); s.start(t, Math.random()); s.stop(t + dur); }
const limit = (k: string, gap: number) => { if (!ac) return true; const t = ac.currentTime; if (t - (last[k] ?? -9) < gap) return true; last[k] = t; return false; };
export const play = {
  swing: (e: Elem) => { if (limit('sw', 0.05)) return; if (e === 'storm') { tone(1500, 500, 0.07, 'square', 0.05); noise(0.06, 5000, 2500, 0.12, 2); } else if (e === 'stone') noise(0.24, 420, 130, 0.5, 1.2); else noise(0.13, e === 'frost' ? 4200 : 1900, e === 'frost' ? 1800 : 600, 0.22, 1.4); },
  hit: (heavy: boolean, crit: boolean) => { if (limit('hit', 0.028)) return; tone(heavy ? 170 : 270, 60, heavy ? 0.16 : 0.08, 'triangle', heavy ? 0.5 : 0.28); noise(0.05, 2600, 900, heavy ? 0.35 : 0.18, 0.8); if (crit) tone(1250, 1900, 0.12, 'triangle', 0.16); },
  react: (r: Reaction, chain: number) => {
    // each link in a chain climbs a pentatonic ladder, so good play literally sounds better
    const n = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, chain - 1)]!, f = 330 * 2 ** (n / 12); tone(f, f, 0.42, 'triangle', 0.2); tone(f * 2, f * 2, 0.25, 'sine', 0.1, 0.03);
    if (r === 'steam') noise(0.5, 3200, 700, 0.4, 0.5); else if (r === 'arc') { noise(0.22, 6500, 1500, 0.4, 1.5); tone(900, 110, 0.2, 'sawtooth', 0.12); } else if (r === 'freeze') { tone(2100, 2900, 0.24, 'sine', 0.14); tone(2700, 3500, 0.2, 'sine', 0.09, 0.05); } else if (r === 'shatter') { noise(0.35, 7000, 2200, 0.5, 0.7, 'highpass'); tone(150, 45, 0.3, 'triangle', 0.6); } else if (r === 'inferno') { noise(0.6, 900, 90, 0.8, 0.5, 'lowpass'); tone(110, 32, 0.5, 'triangle', 0.8); } else if (r === 'firestorm') noise(0.55, 500, 2400, 0.42, 0.8); else tone(1500, 700, 0.12, 'square', 0.1);
  },
  hurt: () => { tone(190, 62, 0.25, 'sawtooth', 0.3); noise(0.16, 700, 180, 0.4, 0.7, 'lowpass'); }, dash: () => noise(0.17, 700, 3000, 0.24, 0.9),
  perfect: () => { [880, 1175, 1760].forEach((f, i) => tone(f, f, 0.4, 'sine', 0.17, i * 0.045)); }, swap: () => { tone(420, 840, 0.11, 'triangle', 0.22); noise(0.14, 1100, 3400, 0.16, 1); },
  skill: () => { tone(220, 660, 0.24, 'triangle', 0.25); noise(0.3, 500, 2600, 0.26, 0.8); }, boom: () => { if (limit('boom', 0.06)) return; tone(120, 38, 0.24, 'triangle', 0.4); noise(0.2, 600, 110, 0.32, 0.6, 'lowpass'); },
  die: (boss: boolean) => { if (!boss && limit('die', 0.05)) return; noise(boss ? 1.4 : 0.22, boss ? 1600 : 1300, 90, boss ? 0.8 : 0.24, 0.5, 'lowpass'); tone(boss ? 130 : 320, 42, boss ? 1.3 : 0.2, 'triangle', boss ? 0.7 : 0.18); },
  ember: () => { if (limit('em', 0.06)) return; const f = 1150 + Math.random() * 500; tone(f, f * 1.4, 0.09, 'sine', 0.08); }, wake: () => { noise(1.1, 180, 1900, 0.6, 0.6); tone(75, 220, 0.9, 'sawtooth', 0.3); },
  clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.55, 'triangle', 0.17, i * 0.09)), dead: () => [330, 262, 208, 165].forEach((f, i) => tone(f, f * 0.98, 0.8, 'triangle', 0.24, i * 0.2)),
  dawn: () => [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 1.6, 'triangle', 0.16, i * 0.16)), ui: () => tone(620, 760, 0.06, 'triangle', 0.13), buy: () => [659, 988, 1319].forEach((f, i) => tone(f, f, 0.35, 'triangle', 0.17, i * 0.07)), warn: () => { tone(98, 92, 1.1, 'sawtooth', 0.26); tone(147, 139, 1.1, 'sawtooth', 0.16, 0.12); }, no: () => tone(180, 140, 0.12, 'square', 0.08),
};
/* ── generative score: one slow progression whose layers follow the fight ── */
export type Mood = 'camp' | 'calm' | 'fight' | 'boss' | 'dawn';
let mood: Mood = 'camp', region = 0, next = 0, beat = 0, heat = 0;
export const setMood = (m: Mood, r = region) => { mood = m; region = r; };
const CH = [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-2, 2, 5]], MJ = [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], ROOT = [146.8, 130.8, 123.5];
function voice(f: number, t: number, dur: number, type: OscillatorType, g: number, wet = 0.5, cut = 2400): void { const o = ac!.createOscillator(), a = ac!.createGain(), l = ac!.createBiquadFilter(); l.frequency.value = cut; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + Math.min(0.06, dur * 0.3)); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(l); l.connect(a); a.connect(mus); if (wet) { const w = ac!.createGain(); w.gain.value = wet; a.connect(w); w.connect(echo); } o.start(t); o.stop(t + dur + 0.05); }
function drum(t: number, kind: 'k' | 's' | 'h', g: number): void { const a = ac!.createGain(); a.connect(mus); a.gain.setValueAtTime(g, t); if (kind === 'k') { const o = ac!.createOscillator(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.13); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.connect(a); o.start(t); o.stop(t + 0.25); } else { const s = ac!.createBufferSource(), f = ac!.createBiquadFilter(); s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = kind === 's' ? 1500 : 7500; const d = kind === 's' ? 0.15 : 0.045; a.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(a); s.start(t, (beat % 7) / 10); s.stop(t + d); } }
function schedule(): void {
  if (!ac || ac.state !== 'running') return; if (next < ac.currentTime - 0.5) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.25) {
    const major = mood === 'camp' || mood === 'dawn', want = mood === 'boss' ? 1 : mood === 'fight' ? 0.65 : 0; heat += Math.sign(want - heat) * Math.min(0.06, Math.abs(want - heat));
    const s8 = 60 / (major ? 76 : 92 + heat * 26) / 2, bar = Math.floor(beat / 8), n = beat % 8, c = (major ? MJ : CH)[bar % 4]!, r = major ? 146.8 : ROOT[region]!, hz = (st: number) => r * 2 ** (st / 12), t = next;
    if (n === 0) { c.forEach((x) => voice(hz(x), t, s8 * 8.4, 'triangle', 0.075, 0.3, 900)); voice(hz(c[0]!) / 2, t, s8 * 7, 'sine', 0.2, 0, 400); }
    const rnd = Math.abs(Math.sin(beat * 12.9898 + bar * 4.1)) % 1;
    if (major ? rnd > 0.42 : rnd > 0.6 - heat * 0.2) voice(hz(c[Math.floor(rnd * 97) % 3]! + 12 + (rnd > 0.85 ? 12 : 0)), t, s8 * 2.2, 'triangle', 0.07, 0.8);
    if (heat > 0.25) { if (n === 0 || n === 3 || (n === 6 && heat > 0.8)) drum(t, 'k', 0.55 * heat); if (n === 4) drum(t, 's', 0.2 * heat); drum(t, 'h', 0.07 * heat); voice(hz(c[0]!) / 2 * (n % 4 === 3 ? 1.5 : 1), t, s8 * 0.8, 'sawtooth', 0.075 * heat, 0, 420 + heat * 300); }
    next += s8; beat++;
  }
}
