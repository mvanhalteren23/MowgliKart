import test from 'node:test'; import assert from 'node:assert/strict';
import { Track } from '../src/sim/track.js'; import { TRACKS } from '../src/sim/tracks.js';
test('whatever crosses the road drives there: it stays on the tarmac, near its own spot, and never jumps or spins on the spot', () => {
  for (const def of TRACKS) for (const mirror of [false, true]) {
    const T = new Track(def, mirror), dt = 1 / 60;
    for (const h of T.hazards) {
      let last = null; for (let i = 0; i < 60 * 40; i++) {
        T.steer(h, i * dt, dt); assert.ok(Math.abs(h.lat) <= Math.abs(h.amp) + 1e-6, `${def.id} ${h.kind} leaves its lane`); assert.ok(Math.abs(T.delta(h.s0, h.s)) < 6, `${def.id} ${h.kind} wanders off`); assert.ok(h.v > 0.6 && h.v < 12.5, `${def.id} ${h.kind} speed ${h.v}`);
        if (last) { const turn = Math.abs(Math.atan2(Math.sin(h.yaw - last.yaw), Math.cos(h.yaw - last.yaw))); assert.ok(turn < 0.16, `${def.id} ${h.kind} snaps round by ${turn}`); assert.ok(Math.hypot(h.lat - last.lat, T.delta(last.s, h.s)) < 0.3, `${def.id} ${h.kind} jumps`); } last = { yaw: h.yaw, lat: h.lat, s: h.s };
      } assert.ok(Math.abs(T.hazardAt(h, 39 + 59 / 60) - h.lat) < 1e-6, 'computer drivers guess right');
    }
  }
});
