import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { KARTS } from '../src/sim/roster.js';
/* every kart, the ones won with stickers too, needs a seat, wheels and somewhere to bolt an engine: one missing line once stopped the whole game in the workshop */
test('every kart has a seat and mounts, prizes included', () => {
  const src = readFileSync(new URL('../src/view/models.js', import.meta.url), 'utf8'), table = (n) => new Set([...src.match(new RegExp(`const ${n} = \\{(.*?)\\};`, 's'))[1].matchAll(/(\w+): \[/g)].map((m) => m[1]));
  const prizes = [...readFileSync(new URL('../native/js/rewards.js', import.meta.url), 'utf8').matchAll(/'kart', '(\w+)'/g)].map((m) => m[1]); assert.ok(prizes.length >= 2);
  for (const n of ['RIDE', 'MOUNT']) { const t = table(n); for (const id of [...KARTS.map((k) => k.id), ...prizes]) assert.ok(t.has(id), `${id} is missing from ${n}`); }
});
