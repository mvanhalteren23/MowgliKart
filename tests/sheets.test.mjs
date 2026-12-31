// The pictures for the menus are three sheets stacked in one texture: icons on top, then photos of the courses, then faces. They have to agree on where each begins.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DRIVERS } from '../src/sim/roster.js';
const A = new URL('../native/assets/', import.meta.url), json = (n) => JSON.parse(fs.readFileSync(new URL(n, A), 'utf8')), png = fs.readFileSync(new URL('icons.png', A)), W = png.readUInt32BE(16), H = png.readUInt32BE(20);
const jpg = (() => { const b = fs.readFileSync(new URL('thumbs.jpg', A)); let i = 2; while (i < b.length) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n; } })();
test('photos and faces begin exactly where the icons end, and stay on the sheet', () => {
  assert.equal(W, 2048); assert.equal(jpg[0], W); const at = Object.values(json('thumbs.json')); assert.equal(Math.min(...at.map((q) => q[1])), H + 1, 'pack the photos again: native/tools/thumbs.py pack'); for (const [x, y, w, h] of at) assert.ok(x >= 0 && x + w <= W && y + h <= H + jpg[1]);
  for (const [x, y, w, h] of Object.values(json('icons.json'))) assert.ok(x + w <= W && y + h <= H);
});
test('every driver has a portrait', () => { const at = json('thumbs.json'); for (const d of DRIVERS) assert.ok(at['face_' + d.id], d.id); });
