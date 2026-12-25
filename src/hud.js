import { ICON, btn } from './icons.js';
import { ITEMS, ITEM_IDS } from './sim/roster.js';
import { MAX_LV } from './sim/gadgets.js';
export const pips = (lv) => `<span class="pips">${Array.from({ length: MAX_LV }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>`;
export const fmt = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(2).padStart(5, '0')}`; };
export const ord = (n) => ['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0];
export const PCOL = ['#f5b81f', '#3fd0ff', '#ff6fb1', '#8be04e'];
/** Race display: one panel per player, sized to its slice of the screen and kept inside the TV-safe area. */
export class Hud {
  constructor(root) { this.root = root; this.p = []; }
  build(race, ids, rects, safe) { this.page = null;
    this.root.innerHTML = ''; this.race = race; const n = ids.length, T = race.track, pts = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < T.n; i += 3) { const x = -T.x[i], z = -T.z[i]; /* seen from above */ pts.push([x, z]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const S = Math.max(x1 - x0, z1 - z0) + 70, vb = `${(x0 + x1) / 2 - S / 2} ${(z0 + z1) / 2 - S / 2} ${S} ${S}`, d = 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
    const line = (b) => 'M' + Array.from({ length: Math.ceil(b.n / 3) }, (_, i) => Math.min(b.n - 1, i * 3)).map((i) => `${(-b.x[i]).toFixed(1)} ${(-b.z[i]).toFixed(1)}`).join('L'), side = T.branches.map((b) => `<g class="rd" data-b="${b.id}"><path d="${line(b)}" stroke="#2b3350" stroke-width="${S * 0.046}"/><path d="${line(b)}" stroke="${b.kind === 'short' ? '#f0a860' : { bridge: '#ff8a76', sky: '#b79af0', pen: '#ff8a76', coaster: '#f08ab0' }[b.def.sign] ?? '#8fd8e0'}" stroke-width="${S * 0.02}"/></g>`).join('');
    const map = () => `<svg class="map" viewBox="${vb}">${side}<path d="${d}" stroke="#2b3350" stroke-width="${S * 0.062}"/><path d="${d}" stroke="#fff3d6" stroke-width="${S * 0.034}"/>${race.karts.map((k) => `<circle r="${S * (k.human >= 0 ? 0.038 : 0.024)}" fill="${k.human >= 0 ? PCOL[k.human] : k.driver.helmet}" stroke="#2b3350" stroke-width="${S * 0.009}"/>`).join('')}</svg>`;
    this.p = ids.map((id, i) => { const el = document.createElement('div'), [x, y, w, h] = rects[i]; el.className = 'hud' + (n > 1 ? ' split' : '') + (n > 2 ? ' quad' : '') + (n > 2 && x > 0 ? ' flip' : ''); const pad = (safe / 100) * Math.min(innerWidth, innerHeight * 1.78); const L = x === 0 ? pad : pad * 0.4, R = x + w >= innerWidth - 1 ? pad : pad * 0.4, U = y === 0 ? pad * 0.7 : pad * 0.35, D = y + h >= innerHeight - 1 ? pad * 0.7 : pad * 0.35;
      el.style.cssText = `left:${x + L}px;top:${y + U}px;width:${w - L - R}px;height:${h - U - D}px;font-size:${Math.max(9, Math.min(h / 30, w / 44)) * (this.scale ?? 1)}px;--pc:${PCOL[race.karts[id].human] ?? '#fff'}`;
      el.innerHTML = `<div class="tl"><div class="item"><div class="ic"></div><span class="n"></span></div>${race.karts[id].human >= 0 && race.karts[id].gear.length ? `<div class="gear">${race.karts[id].gear.map((g, j) => `<div class="gd g${j + 1}"><div class="gi">${ICON[g.id]}</div>${pips(g.lv)}<em>${this.keys?.(race.karts[id].human, j) ?? ''}</em></div>`).join('')}</div>` : ''}${n > 1 ? `<span class="who">P${race.karts[id].human + 1}</span>` : ''}</div><div class="tr"><div class="lap"></div><div class="time"></div></div><div class="bl"><div class="rank"><b></b><i></i></div><div class="coins">${ICON.coin}<b>0</b></div></div>${n <= 2 ? `<div class="br">${map()}</div>` : ''}<div class="msg"></div><div class="warn">!</div><div class="wrong">Turn around</div><div class="speed"></div>`;
      this.root.append(el); const q = (s) => el.querySelector(s); return { el, id, gd: [...el.querySelectorAll('.gd')], item: q('.item'), ic: q('.ic'), n: q('.n'), lap: q('.lap'), time: q('.time'), rank: q('.rank'), rb: q('.rank b'), ri: q('.rank i'), coins: q('.coins b'), msg: q('.msg'), warn: q('.warn'), wrong: q('.wrong'), speed: q('.speed'), dots: [...el.querySelectorAll('.map > circle')], was: {} }; });
    if (n > 2) { const m = document.createElement('div'); m.className = 'midmap' + (n === 3 ? ' corner' : ''); m.innerHTML = map(); this.root.append(m); this.mid = [...m.querySelectorAll('.map > circle')]; } else this.mid = null;
    this.rib = document.createElement('div'); this.rib.className = 'chap'; this.root.append(this.rib); this.big = document.createElement('div'); this.big.className = 'count'; this.root.append(this.big);
  }
  clear() { this.page = null; this.root.innerHTML = ''; this.p = []; this.race = null; }
  count(t) { const b = this.big; if (!b) return; b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); b.classList.toggle('go', t === 'GO!'); }
  /** Chapter ribbon across the top, for everybody at once. */
  chapter(n, name, line) { const b = this.rib; if (!b) return; b.innerHTML = `<div><small>Chapter ${n}</small><b>${name}</b><p>${line}</p></div>`; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  say(id, html, ms = 1500) { const p = this.p.find((q) => q.id === id); if (!p) return; p.msg.innerHTML = html; p.msg.classList.remove('pop'); void p.msg.offsetWidth; p.msg.classList.add('pop'); clearTimeout(p.mt); p.mt = setTimeout(() => p.msg.classList.remove('pop'), ms); }
  update(now) {
    const r = this.race; if (!r) return; const set = (p, k, v, f) => { if (p.was[k] !== v) { p.was[k] = v; f(v); } };
    for (const p of this.p) { const k = r.karts[p.id];
      set(p, 'rank', k.rank, (v) => { p.rb.textContent = v; p.ri.textContent = ord(v); p.rank.dataset.r = v; p.rank.classList.remove('bump'); void p.rank.offsetWidth; p.rank.classList.add('bump'); }); set(p, 'solo', r.mode === 'trial', (v) => (p.rank.style.display = v ? 'none' : ''));
      set(p, 'lap', `${Math.max(1, Math.min(k.lap, r.laps))}`, (v) => (p.lap.innerHTML = `Lap <b>${v}</b>/${r.laps}`)); set(p, 'time', fmt(k.done ? k.finish : r.time).slice(0, -1), (v) => (p.time.textContent = v)); set(p, 'coins', k.coins, (v) => (p.coins.textContent = v));
      const it = k.roll > 0 ? ITEM_IDS[Math.floor(now / 70) % ITEM_IDS.length] : k.item; set(p, 'item', it, (v) => { p.ic.innerHTML = v ? ICON[v] : ''; p.item.classList.toggle('has', !!v); }); set(p, 'uses', k.item && k.uses > 1 ? k.uses : '', (v) => (p.n.textContent = v)); set(p, 'roll', k.roll > 0, (v) => p.item.classList.toggle('roll', v));
      p.gd.forEach((e, j) => { const c = k.gear[j].c; set(p, 'g' + j, Math.floor(c * 50), (v) => e.style.setProperty('--c', v * 2 + '%')); set(p, 'r' + j, c >= 1, (v) => e.classList.toggle('ready', v)); });
      set(p, 'warn', r.hooks.some((h) => h.tgt === k && !h.on) || r.shots.some((q) => q.tgt === k && k.prog - q.prog < 90), (v) => p.warn.classList.toggle('on', v)); set(p, 'wrong', k.wrong > 0.8, (v) => p.wrong.classList.toggle('on', v)); set(p, 'fast', (k.boost > 0 || k.comet > 0) && !k.done, (v) => p.speed.classList.toggle('on', v)); this.dots(p.dots); }
    if (this.mid) this.dots(this.mid); if (this.page !== r.track.chapter) { this.page = r.track.chapter; this.root.querySelectorAll('.rd').forEach((e) => e.classList.toggle('shut', !r.track.here(r.track.branches[+e.dataset.b]))); }
  }
  dots(l) { this.race.karts.forEach((k, i) => { l[i]?.setAttribute('cx', (-k.x).toFixed(1)); l[i]?.setAttribute('cy', (-k.z).toFixed(1)); }); }
}
export { btn, ITEMS };
