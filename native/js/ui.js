// Drawing helpers for menus and race display. Everything is laid out on a 1920 x 1080 page.
const memo = new Map(); export const col = (h, a = 1) => { const k = h + a; let v = memo.get(k); if (v === undefined) memo.set(k, (v = parseInt(h.slice(1), 16) * 256 + Math.round(a * 255))); return v; };
export const INK = '#0d2f38', DEEP = '#0d3b45', CREAM = '#fff3d6', PAPER = '#fffaf0', SUN = '#f5b81f', RED = '#e8432e', TEAL = '#12a89a', PCOL = ['#f5b81f', '#3fd0ff', '#ff6fb1', '#8be04e'];
const AT = JSON.parse((() => { const b = N.read('icons.json'); return N.str(b, 0, b.byteLength); })());
export const box = (x, y, w, h, r, c, a = 1, line = 0) => N.box(x, y, w, h, r, col(c, a), line);
export const text = (s, x, y, z, { f = 0, c = INK, a = 1, al = 0, ol = 0, oc = INK, mx = 0 } = {}) => N.text(String(s), x, y, z, f, col(c, a), al, ol, col(oc), mx);
export const icon = (n, x, y, s, rot = 0, a = 1) => { const q = AT[n]; if (q) N.icon(q[0], q[1], q[2], q[3], x, y, s, rot, col('#ffffff', a)); };
export const card = (x, y, w, h, r = 26, c = PAPER, drop = 7) => { box(x, y + drop, w, h, r, INK); box(x, y, w, h, r, c); };
const BT = { A: '#3fa535', B: '#d8322c', X: '#2f7de0', Y: '#e8a81f' };
/** A controller button; returns how wide it was. */
export function button(n, x, y, s) { const round = BT[n]; if (round) { box(x, y - s / 2, s, s, s / 2, round); text(n, x + s / 2, y, s * 0.72, { c: '#ffffff', al: 1 }); return s; } const w = Math.max(s * 1.35, N.textw(n, s * 0.58, 0) + s * 0.6); box(x, y - s / 2, w, s, s * 0.32, '#23303a'); box(x, y - s / 2, w, s, s * 0.32, '#8fa3ad', 1, 2.5); text(n, x + w / 2, y, s * 0.58, { c: '#ffffff', al: 1 }); return w; }
/** Text with {A} style buttons inside it. */
export function rich(s, x, y, z, o = {}) { const p = s.split(/\{(\w+)\}/), g = z * 0.28, bs = z * 1.12; const wide = (q, i) => (i % 2 ? (BT[q] ? bs : Math.max(bs * 1.35, N.textw(q, bs * 0.58, 0) + bs * 0.6)) + g : q ? N.textw(q, z, o.f ?? 0) + g : 0); const W = p.reduce((a, q, i) => a + wide(q, i), 0) - g; let k = x - W * (o.al ?? 0) * 0.5; p.forEach((q, i) => { if (i % 2) button(q, k, y, bs); else if (q) text(q, k, y, z, { ...o, al: 0 }); k += wide(q, i); }); return W; }
const E = new Map(); export const ease = (k, v, dt, s = 14) => { const p = E.get(k); if (p === undefined) { E.set(k, v); return v; } const n = p + (v - p) * (1 - Math.exp(-s * dt)); E.set(k, n); return n; }; export const forget = (p) => { for (const k of E.keys()) if (k.startsWith(p)) E.delete(k); };
/** Words wrapped to a width; returns the height used. */
export function para(s, x, y, z, w, o = {}) { const l = ['']; for (const q of s.split(' ')) { const t = l.at(-1) ? l.at(-1) + ' ' + q : q; if (N.textw(t, z, o.f ?? 0) > w && l.at(-1)) l.push(q); else l[l.length - 1] = t; } l.forEach((q, i) => text(q, x, y + i * z * 1.25, z, o)); return l.length * z * 1.25; }
export const line = (p, w, c, a = 1, closed = 0) => N.line(p, w, col(c, a), closed);
/** Points of a course fitted into a box: main loop first, then side roads. */
export function route(T, x, y, w, h) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; const all = [T, ...T.branches]; for (const P of all) for (let i = 0; i < P.n; i += 3) { a = Math.min(a, P.x[i]); b = Math.max(b, P.x[i]); c = Math.min(c, -P.z[i]); d = Math.max(d, -P.z[i]); } const k = Math.min(w / (b - a), h / (d - c)), ox = x + w / 2 - ((a + b) / 2) * k, oy = y + h / 2 - ((c + d) / 2) * k; const pts = (P) => { const l = []; for (let i = 0; i < P.n; i += 3) l.push(ox + P.x[i] * k, oy - P.z[i] * k); if (P !== T) l.push(ox + P.x[P.n - 1] * k, oy - P.z[P.n - 1] * k); return new Float32Array(l); }; return { main: pts(T), side: T.branches.map((q) => [pts(q), q.kind === 'short']), at: (q) => [ox + q.x * k, oy - q.z * k] }; }
export function drawRoute(r, s) { for (const [p] of r.side) line(p, 13 * s, INK, 0.9); line(r.main, 17 * s, INK, 0.95, 1); for (const [p, sh] of r.side) line(p, 6 * s, sh ? '#f0a860' : '#8fd8e0'); line(r.main, 9.5 * s, CREAM, 1, 1); }
