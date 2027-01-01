// One file carrying new courses to the game's mods folder.
import test from 'node:test'; import assert from 'node:assert/strict'; import { pack, engine } from '../native/tools/pack.mjs';
test('a pack lists its files and holds them end to end', () => {
  const b = pack([['game.js', Buffer.from('abc')], ['course_yeti.bin', Buffer.from([0, 10, 10, 255])]], 7), s = b.toString('latin1'), cut = s.indexOf('\n\n');
  assert.deepEqual(s.slice(0, cut).split('\n'), ['MOWGLI-PACK 1 7', '3 game.js', '4 course_yeti.bin']); assert.equal(b.length - cut - 2, 7); assert.equal(s.slice(cut + 2, cut + 5), 'abc'); assert.ok(engine() >= 1);
});
test('no name can lead out of the folder, and none comes twice', () => { for (const n of ['../save.json', 'a/b.bin', '.hidden', 'a..b', 'with space.js', '']) assert.throws(() => pack([[n, Buffer.alloc(1)]], 1), n); assert.throws(() => pack([['a', Buffer.alloc(1)], ['a', Buffer.alloc(1)]], 1)); });
