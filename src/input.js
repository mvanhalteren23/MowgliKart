import { blank } from './sim/race.js';
/**
 * Controllers first. On Xbox, Edge normally turns the pad into a mouse pointer; asking for 'gamepad' emulation hands us the raw buttons.
 * Layout: RT or A gas, LT brake/reverse, RB or LB hop + drift, X item, Y look back (Y + X throws backwards), Menu pause.
 * In a Grand Prix with upgrades LB fires your gadget and Y + LB the second one (LB is a spare drift button the rest of the time).
 * B is only ever "back" in menus, because the Xbox browser may also treat it as Back (main.js swallows that).
 */
try { if ('gamepadInputEmulation' in navigator) navigator.gamepadInputEmulation = 'gamepad'; } catch { /* not Xbox */ }
export const isXbox = /xbox/i.test(navigator.userAgent);
export const isTV = isXbox || /playstation|smart-?tv|googletv|android tv|\baft[a-z]+|bravia|web0s|webos|tizen|hbbtv|crkey|viera|netcast|roku/i.test(navigator.userAgent);
const KB = [
  { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', drift: 'Space', item: 'KeyE', g1: 'KeyR', g2: 'KeyF', back: 'KeyQ', name: 'Keys: WASD' },
  { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', drift: 'ShiftRight', item: 'Enter', g1: 'Period', g2: 'Comma', back: 'Slash', name: 'Keys: arrows' },
];
const padList = () => { try { return navigator.getGamepads?.() ?? []; } catch { return []; } }; // blocked inside some embedded pages
export class Input {
  constructor() {
    this.keys = new Set(); this.queue = []; this.pads = new Map(); this.latch = new Map(); this.any = new Set();
    addEventListener('keydown', (e) => { if (e.target instanceof HTMLInputElement) return; if (/^(Arrow|Space|Enter|Tab|Slash)/.test(e.code)) e.preventDefault(); if (!e.repeat) { this.press(e.code || e.key); this.any.forEach((f) => f()); } this.keys.add(e.code); });
    addEventListener('keyup', (e) => this.keys.delete(e.code)); addEventListener('blur', () => this.keys.clear()); this.touch = null; this.geared = new Set(); // who carries gadgets, so whose LB fires them
  }
  back() { this.queue.push({ dev: 'kb', name: 'back' }); }
  onAny(f) { this.any.add(f); }
  press(code) {
    const nav = { ArrowLeft: ['kb1', 'left'], ArrowRight: ['kb1', 'right'], ArrowUp: ['kb1', 'up'], ArrowDown: ['kb1', 'down'], Enter: ['kb1', 'ok'], KeyA: ['kb0', 'left'], KeyD: ['kb0', 'right'], KeyW: ['kb0', 'up'], KeyS: ['kb0', 'down'], Space: ['kb0', 'ok'], Escape: ['kb', 'back'], Backspace: ['kb', 'back'], GoBack: ['kb', 'back'], BrowserBack: ['kb', 'back'], KeyP: ['kb', 'menu'], KeyE: ['kb0', 'x'], ShiftRight: ['kb1', 'x'] }[code]; if (nav) this.queue.push({ dev: nav[0], name: nav[1] });
    KB.forEach((m, i) => { for (const a of ['drift', 'item', 'g1', 'g2']) if (code === m[a]) this.set('kb' + i, a); }); if (this.remote && code === 'ArrowUp') this.set('kb1', 'drift');
  }
  set(dev, a) { let l = this.latch.get(dev); if (!l) this.latch.set(dev, (l = {})); l[a] = true; }
  live() { const o = []; for (const g of padList()) if (g?.connected && g.buttons.length >= 10) o.push(g); return o; }
  /** Once per frame: turn button changes into menu events and latched taps, so a quick press is never missed. */
  poll(now) {
    const seen = new Set();
    for (const g of this.live()) {
      const dev = 'pad' + g.index; seen.add(dev); let p = this.pads.get(dev); if (!p) { this.pads.set(dev, (p = { was: {}, rep: 0 })); }
      const b = (i) => !!g.buttons[i]?.pressed || (g.buttons[i]?.value ?? 0) > 0.5, x = g.axes[0] ?? 0, y = g.axes[1] ?? 0, dir = b(12) || y < -0.55 ? 'up' : b(13) || y > 0.55 ? 'down' : b(14) || x < -0.55 ? 'left' : b(15) || x > 0.55 ? 'right' : null;
      if (dir !== p.dir) { p.dir = dir; p.rep = now + 420; if (dir) this.queue.push({ dev, name: dir }); } else if (dir && now > p.rep) { p.rep = now + 140; this.queue.push({ dev, name: dir }); }
      for (const [i, name, act] of [[0, 'ok'], [1, 'back'], [2, 'x', 'item'], [3, 'y'], [4, 'lb', 'drift'], [5, 'rb', 'drift'], [9, 'menu'], [8, 'view']]) { const on = b(i); if (on && !p.was[i]) { this.queue.push({ dev, name }); if (act) this.set(dev, i === 4 && this.geared.has(dev) ? (b(3) ? 'g2' : 'g1') : act); this.set(dev, 'any'); this.any.forEach((f) => f()); } p.was[i] = on; }
    }
    for (const d of this.pads.keys()) if (!seen.has(d)) { this.pads.delete(d); this.queue.push({ dev: d, name: 'gone' }); }
    const q = this.queue; this.queue = []; return q;
  }
  read(dev, little) {
    const o = blank(), l = this.latch.get(dev) ?? {}; this.latch.delete(dev);
    if (dev?.startsWith('pad')) {
      const g = padList()[+dev.slice(3)]; if (!g) return o; const b = (i) => !!g.buttons[i]?.pressed; let x = g.axes[0] ?? 0; if (b(14)) x = -1; if (b(15)) x = 1; const m = Math.abs(x); // small dead zone, then a gentle curve for fine corrections
      o.steer = m < 0.14 ? 0 : Math.sign(x) * Math.pow((m - 0.14) / 0.86, 1.35); o.gas = Math.max(g.buttons[7]?.value ?? 0, b(0) ? 1 : 0); o.brake = g.buttons[6]?.value ?? 0; o.drift = (b(4) && !this.geared.has(dev)) || b(5); o.item = b(2); o.back = b(3) || (g.axes[1] ?? 0) > 0.75; o.look = b(3); o.fwd = b(12) || (g.axes[1] ?? 0) < -0.6;
    } else if (dev?.startsWith('kb')) { const k = KB[+dev[2]], h = (c) => this.keys.has(c); o.steer = (h(k.r) ? 1 : 0) - (h(k.l) ? 1 : 0); o.gas = h(k.u) ? 1 : 0; o.brake = h(k.d) ? 1 : 0; o.drift = h(k.drift); o.item = h(k.item); o.back = o.look = h(k.back); if (this.remote && dev === 'kb1') { o.gas = o.brake ? 0 : 1; o.drift ||= h('ArrowUp'); o.one = true; } if (l.drift || l.item || l.g1 || l.g2) l.any = true; }
    else if (dev === 'touch' && this.touch) { const t = this.touch; o.steer = this.tilt ? this.tiltNow() : t.steer; o.gas = t.brake ? 0 : 1; o.back = o.look = !!t.look; o.brake = t.brake ? 1 : 0; o.drift = t.drift; o.item = !!t.item; o.soft = true; }
    o.driftP = !!l.drift; o.g1P = !!l.g1; o.g2P = !!l.g2; o.itemP = !!(l.item || (little && l.any)); return o;
  }
  rumble(dev, strong, weak, ms) { if (dev === 'touch') { try { navigator.vibrate?.(Math.round(ms * 0.35 * Math.max(strong, weak * 0.6))); } catch { /* optional */ } return; } if (!dev?.startsWith('pad')) return; try { padList()[+dev.slice(3)]?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* optional */ } }
  /**
   * Phone controls. The kart drives itself forward; put a thumb anywhere on the left half and slide to steer, or tilt the phone.
   * On the right: drift, item, brake and look back. Pause sits at the top.
   */
  enableTouch(root, onPause) {
    if (this.touch) return; const t = (this.touch = { steer: 0, brake: false, drift: false }); const el = document.createElement('div'); el.id = 'touch'; el.innerHTML = '<div class="zone"><div class="pad"><i></i></div></div><button class="k" aria-label="Look back">BACK</button><button class="b" aria-label="Brake">BRAKE</button><button class="i" aria-label="Use item">ITEM</button><button class="g1" aria-label="First gadget"></button><button class="g2" aria-label="Second gadget"></button><button class="d" aria-label="Drift">DRIFT</button><button class="p" aria-label="Pause">II</button>'; root.append(el);
    const $ = (q) => el.querySelector(q), zone = $('.zone'), pad = $('.pad'), nub = $('i'); let id = null, x0 = 0;
    const span = () => Math.max(34, Math.min(innerWidth, innerHeight) * 0.13), mv = (e) => { let v = (e.clientX - x0) / span(); if (Math.abs(v) > 1.25) { x0 = e.clientX - Math.sign(v) * 1.25 * span(); v = Math.sign(v); pad.style.left = x0 + 'px'; } v = Math.max(-1, Math.min(1, v)); t.steer = Math.sign(v) * Math.pow(Math.abs(v), 1.25); nub.style.transform = `translate(calc(-50% + ${v * span()}px),-50%)`; };
    zone.onpointerdown = (e) => { if (id !== null) return; id = e.pointerId; zone.setPointerCapture(id); x0 = e.clientX; pad.style.left = x0 + 'px'; pad.style.top = Math.min(innerHeight - 60, Math.max(innerHeight * 0.45, e.clientY)) + 'px'; pad.classList.add('on'); mv(e); }; zone.onpointermove = (e) => { if (e.pointerId === id) mv(e); };
    zone.onpointerup = zone.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; t.steer = 0; nub.style.transform = ''; pad.classList.remove('on'); };
    this.letGo = () => { id = null; t.steer = 0; nub.style.transform = ''; pad.classList.remove('on'); for (const k of ['drift', 'item', 'g1', 'g2', 'brake', 'look']) t[k] = false; el.querySelectorAll('.on').forEach((b) => b.classList.remove('on')); }; // a menu opened under a thumb
    const hold = (q, k, tap) => { const b = $(q); b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); b.classList.add('on'); t[k] = true; if (tap) { this.set('touch', tap); this.set('touch', 'any'); } }; b.onpointerup = b.onpointercancel = () => { t[k] = false; b.classList.remove('on'); }; }; hold('.d', 'drift', 'drift'); hold('.i', 'item', 'item'); hold('.g1', 'g1', 'g1'); hold('.g2', 'g2', 'g2'); hold('.b', 'brake'); hold('.k', 'look');
    $('.p').onclick = () => onPause?.(); el.oncontextmenu = (e) => e.preventDefault();
  }
  /** Steer by tilting. iPhones ask permission first, which must happen on a tap. */
  async setTilt(on) {
    if (!on) { this.tilt = false; return true; } const D = window.DeviceOrientationEvent; if (!D) return false; try { if (D.requestPermission && (await D.requestPermission()) !== 'granted') return false; } catch { return false; }
    if (!this._or) { this._or = (e) => { this.ori = e; }; addEventListener('deviceorientation', this._or); } this.tilt = true; return true;
  }
  tiltNow() { const e = this.ori; if (!e || e.beta === null) return this.touch.steer; const a = (screen.orientation?.angle ?? window.orientation ?? 0) % 360, r = a === 90 ? e.beta : a === 270 || a === -90 ? -e.beta : a === 180 ? -e.gamma : e.gamma, v = Math.max(-1, Math.min(1, r / 24)), m = Math.abs(v); return m < 0.08 ? 0 : Math.sign(v) * Math.pow((m - 0.08) / 0.92, 1.15); }
}
export const deviceName = (d) => (d.startsWith('pad') ? `Controller ${+d.slice(3) + 1}` : d === 'touch' ? 'Touch' : KB[+d[2]].name);
