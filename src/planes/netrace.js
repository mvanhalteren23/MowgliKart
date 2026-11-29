const r2 = (x) => Math.round(x * 100) / 100, r3 = (x) => Math.round(x * 1000) / 1000;

/**
 * Race replication for Sky Canyon (same scheme as the kart game): each device flies its own plane(s) with zero lag and
 * streams them 15x a second; the host also flies the AI. Everyone else's planes are mirrors eased toward the stream.
 *  - weapon shots are replayed as events (with the chosen target) so every device sees and simulates the projectile
 *  - a hit is decided by the device that owns the victim; dogfight gun damage is decided by the shooter and forwarded
 *    to the victim's owner; knock-outs are announced by the victim's owner so every scoreboard agrees
 *  - the host referees the result
 */
export class PlaneNet {
  constructor(race, net) {
    this.race = race; this.net = net; this.acc = 0; this.dmg = new Map();
    race.referee = net.isHost;
    net.on('s', (m) => this._state(m));
    net.on('e', (m) => this._event(m));
    net.on('dmg', (m) => this._damage(m));
    if (net.isHost) net.on('left', (m) => { for (const p of race.planes) if (p.puppet && p.owner === m.from) { p.puppet = false; p.local = true; p.human = false; p.hold = false; } });
    else { net.on('go', () => race.go()); net.on('results', (m) => race.finish(m.order)); }
  }
  go() { this.net.send({ t: 'go' }); this.race.go(); }
  results(order) { this.net.send({ t: 'results', order }); }
  dispose() { for (const t of ['s', 'e', 'dmg', 'left', 'go', 'results']) this.net.off(t); }

  /** Call once per physics step (after race.step). */
  step(dt) {
    const race = this.race;
    for (const e of race.events) {
      const p = race.byId.get(e.id); if (!p || p.puppet) continue;
      if (e.type === 'fire') this.net.send({ t: 'e', ev: 'fire', id: e.id, w: e.w, tgt: e.tgt });
      else if (e.type === 'down') this.net.send({ t: 'e', ev: 'down', id: e.id, by: e.by });
    }
    for (const [id, [d, by]] of race.gunDamage) { const q = this.dmg.get(id); this.dmg.set(id, [(q?.[0] ?? 0) + d, by]); }
    race.gunDamage.clear();
    if (race.state === 'GRID') return;
    this.acc += dt; if (this.acc < 1 / 15) return; this.acc = 0;
    for (const [id, [d, by]] of this.dmg) this.net.send({ t: 'dmg', id, d: r2(d), by });
    this.dmg.clear();
    const k = [];
    for (const p of race.planes) {
      if (p.puppet) continue;
      const flags = (p.finished ? 1 : 0) | (p.stun > 0 ? 2 : 0) | (p.shield > 0 ? 4 : 0) | (p.boosting ? 8 : 0) | (p.dead ? 16 : 0) | (p.inv > 0 ? 32 : 0) | (p.firing ? 64 : 0) | (p.blind > 0 ? 128 : 0) | (p.rollT > 0 ? 256 : 0) | (p.rollDir > 0 ? 512 : 0) | (p.route ? 1024 : 0);
      const v = 1 / dt;
      k.push([p.id, r2(p.pos.x), r2(p.pos.y), r2(p.pos.z), r3(p.yaw), r3(p.pitch), r3(p.bank), r2(p.speed), flags, p.lap, r2(p.finishTime), p.tier, Math.round(p.hp), p.gunTarget ?? -1, r2((p.pos.x - p.prev.x) * v), r2((p.pos.y - p.prev.y) * v), r2((p.pos.z - p.prev.z) * v), r2(p.d), r2(p.rollT)]);
    }
    if (k.length) this.net.send({ t: 's', k });
  }
  _state(m) {
    for (const a of m.k) {
      const p = this.race.byId.get(a[0]); if (!p?.puppet) continue;
      const cp = Math.cos(a[5]);
      p.net = { x: a[1], y: a[2], z: a[3], yaw: a[4], pitch: a[5], bank: a[6], speed: a[7], vx: a[14] ?? -Math.sin(a[4]) * cp * a[7], vy: a[15] ?? Math.sin(a[5]) * a[7], vz: a[16] ?? -Math.cos(a[4]) * cp * a[7], d: a[17], age: 0 };
      const f = a[8];
      p.rollT = a[18] ?? 0; p.rollDir = f & 512 ? 1 : -1; p.inTunnel = !!(f & 1024);
      p.lap = a[9]; p.tier = a[11]; p.hp = a[12]; p.gunTarget = a[13] >= 0 ? a[13] : null; p.firing = !!(f & 64);
      if ((f & 1) && !p.finished) { p.finished = true; p.finishTime = a[10]; }
      if (f & 2) { if (p.stun <= 0) p.spin = 1; p.stun = Math.max(p.stun, 0.25); } else p.stun = 0;
      p.shield = f & 4 ? Math.max(p.shield, 0.25) : 0;
      p.boosts = f & 8 ? [[1.3, 0.25, 'net']] : [];
      if (p.dead && !(f & 16)) this.race.emit('respawn', p);
      p.dead = !!(f & 16); p.inv = f & 32 ? Math.max(p.inv, 0.25) : 0; p.blind = f & 128 ? 0.25 : 0;
    }
    if (this.net.isHost) this.net.send(m, null, m.from);
  }
  _event(m) {
    const p = this.race.byId.get(m.id);
    if (p?.puppet) {
      if (m.ev === 'fire') this.race.fire(p, { w: m.w, tgt: m.tgt });
      else if (m.ev === 'down') this.race.remoteDown(m.id, m.by);
    }
    if (this.net.isHost) this.net.send(m, null, m.from);
  }
  _damage(m) { // gun damage another device's pilot dealt to a plane: only its owner applies it
    const p = this.race.byId.get(m.id);
    if (p && !p.puppet) this.race.damage(p, m.d, m.by, 'gun');
    if (this.net.isHost) this.net.send(m, null, m.from);
  }
}
