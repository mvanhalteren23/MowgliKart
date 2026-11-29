import * as THREE from 'three';
import { TUNE, WEAPONS, BALLOON_ICON } from './sim.js';

const ord = (n) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]);
const TIER = ['#ffe9a0', '#00d4ff', '#ff7700', '#ff00ea'];
const MSG = {
  go: ['GO!', '#44ff88'], startBoost: ['ROCKET START!', '#ffd700'], stall: ['ENGINE SPUTTER!', '#b0b6c0'], miniBoost: ['MINI-BOOST!', '#ff8a2a'], ring: ['BOOST RING!', '#ffd23a'],
  draft: ['SLIPSTREAM!', '#9be7ff'], blocked: ['BLOCKED!', '#7fe8ff'], scrape: ['SCRAPE!', '#ffc04a'], crash: ['CRASHED INTO THE ROCK!', '#ff8a3a'],
  shortcut: ['SHORTCUT!', '#9effb0'], daredevil: ['🔥 DAREDEVIL BOOST! Weapon recharged', '#ff9a3c'], dodged: ['DODGED!', '#9be7ff'],
  thermal: ['UPDRAFT!', '#fff3c8'], wind: ['CROSSWIND!', '#cfe3ff'], smoked: ['SMOKE! Can\'t see!', '#c0c4cc'], overheat: ['GUNS OVERHEATED', '#ff8a5a'], respawn: ['BACK IN THE AIR', '#9be7ff'],
};
const HIT = { rocket: 'ROCKET HIT!', flak: 'FLAK!', mine: 'MINE!', emp: 'EMP - JAMMED!', grapple: 'HOOKED!', swing: 'BOULDER!', spinner: 'WINDMILL!', geyser: 'GEYSER!', cannon: 'CANNONBALL!' };

/**
 * One HUD for every display: two canvases (instrument strip + big centre banner) plus a smoke veil. In the headset they
 * are textures on panels fixed to the cockpit; on a flat screen the same canvases are laid over the page.
 */
export class PlaneHud {
  constructor() {
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    this.dash = mk(896, 224); this.banner = mk(1024, 256);
    const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
    this.dt = tex(this.dash); this.bt = tex(this.banner);
    const mat = (t) => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false });
    this.group = new THREE.Group();
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.28), mat(this.dt)); d.position.set(0, -0.42, -1.05); d.rotation.x = -0.38; d.renderOrder = 998;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), mat(this.bt)); b.position.set(0, 0.5, -3.4); b.renderOrder = 998;
    this.veil = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshBasicMaterial({ color: 0xa8acb4, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); this.veil.position.z = -0.5; this.veil.renderOrder = 996;
    this.lockCv = mk(512, 512); this.lt = tex(this.lockCv); // jet-style MISSILE LOCK symbology, flashing over the centre of the view
    this.lockMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), mat(this.lt)); this.lockMesh.position.set(0, 0.05, -1.9); this.lockMesh.renderOrder = 997; this.lockMesh.visible = false; this.lockMesh.frustumCulled = false;
    this.dashMesh = d; this.bannerMesh = b;
    this.group.add(d, b, this.veil, this.lockMesh); d.frustumCulled = b.frustumCulled = this.veil.frustumCulled = false;
    this.dom = document.createElement('div'); this.dom.id = 'phud'; this.domVeil = document.createElement('div'); this.domVeil.className = 'veil'; this.domLock = document.createElement('div'); this.domLock.className = 'lock'; this.banner.className = 'banner'; this.dash.className = 'dash'; this.lockCv.className = 'lockfx'; this.dom.append(this.domVeil, this.domLock, this.lockCv, this.banner, this.dash);
    this.setSize('small');
    this.toasts = []; this.t = 0; this.key = ''; this.hitMark = 0;
  }
  /** HUD size: 'small' | 'medium' | 'large' (flat screen and headset). Smaller panels also sit lower / further from the view centre. */
  setSize(size) {
    const k = { small: 0.62, medium: 0.8, large: 1 }[size] ?? 0.62;
    this.size = size;
    this.dashMesh.scale.setScalar(k); this.dashMesh.position.set(0, -0.42 - (1 - k) * 0.12, -1.05);
    this.bannerMesh.scale.setScalar(k); this.bannerMesh.position.set(0, 0.5 + (1 - k) * 0.35, -3.4);
    this.dom.style.setProperty('--hs', k);
  }
  /** VR: parent the panels to the rig. Flat: show the canvases as an overlay. */
  mount(vrRig) { if (vrRig) { vrRig.add(this.group); this.dom.remove(); } else { this.group.removeFromParent(); if (!this.dom.parentNode) document.body.appendChild(this.dom); } this.vrMode = !!vrRig; }
  unmount() { this.group.removeFromParent(); this.dom.remove(); }
  say(text, color = '#fff', big = false) { this.toasts.push({ text, color, big, t: 1.8 }); if (this.toasts.length > 2) this.toasts.shift(); }
  onEvent(e, me, race) {
    if (e.type === 'go') { this.say(race.mode === 'dogfight' ? 'FIGHT!' : 'GO!', '#44ff88', true); return; }
    if (e.type === 'down' && me && e.by === me.id && e.id !== me.id) { this.say(`KNOCKED OUT ${race.byId.get(e.id)?.name ?? ''}!`, '#ffd23a', true); return; }
    if (e.type === 'gunHit' && e.id === me?.id) { this.hitMark = 0.15; return; }
    if (e.id !== me?.id) return;
    if (e.type === 'hit') this.say(HIT[e.kind] ?? 'HIT!', '#ff5a5a');
    else if (e.type === 'down') this.say(`SHOT DOWN by ${race.byId.get(e.by)?.name ?? 'the canyon'}`, '#ff5a5a', true);
    else if (MSG[e.type]) this.say(...MSG[e.type]);
    else if (e.type === 'lap') this.say(e.lap === race.course.laps ? 'FINAL LAP!' : `LAP ${e.lap} / ${race.course.laps}`, '#ffd23a', true);
    else if (e.type === 'pickup') this.say(`${BALLOON_ICON[e.item]} ${{ boost: 'BOOST', shield: 'SHIELD', charge: 'WEAPON RECHARGED', repair: 'REPAIRED +' + TUNE.repair }[e.item]}`, '#66ddff');
    else if (e.type === 'fire') this.say(`${WEAPONS[e.w].icon} ${WEAPONS[e.w].name.toUpperCase()}`, '#ffe14a');
    else if (e.type === 'finish') this.say(`FINISHED ${ord(me.rank)}!`, '#ffd700', true);
  }

  /** Fighter-jet style lock warning: closing brackets round a diamond, flashing MISSILE LOCK box, range and clock bearing. Semi-transparent. */
  _drawLock(me, lock, dt) {
    const on = lock > 0 && !me?.dead;
    if (!on) { if (this._lockOn) { this._lockOn = false; this.lockMesh.visible = false; this.lockCv.style.opacity = 0; } return; }
    this._lockOn = true; this._lockT = (this._lockT ?? 0) - dt; this._lockPh = (this._lockPh ?? 0) + dt * (2.5 + 9 * lock); // flashes faster as it closes
    const flash = Math.sin(this._lockPh * Math.PI * 2) > -0.2, alpha = flash ? 0.5 + 0.25 * lock : 0.16;
    this.lockMesh.visible = true; this.lockMesh.material.opacity = alpha; this.lockCv.style.opacity = alpha;
    if (this._lockT > 0) return; this._lockT = 1 / 30; // redraw at 30 Hz
    const g = this.lockCv.getContext('2d'), S = 512, C = S / 2, col = lock > 0.6 ? '#ff2a1a' : '#ff6a1a';
    g.clearRect(0, 0, S, S); g.strokeStyle = g.fillStyle = col; g.lineWidth = 7; g.lineCap = 'square';
    g.shadowColor = col; g.shadowBlur = 14;
    // centre diamond + pip
    g.beginPath(); g.moveTo(C, C - 34); g.lineTo(C + 34, C); g.lineTo(C, C + 34); g.lineTo(C - 34, C); g.closePath(); g.stroke();
    g.beginPath(); g.arc(C, C, 5, 0, Math.PI * 2); g.fill();
    // four corner brackets that close in and spin as the rocket nears
    const r = 70 + 120 * (1 - lock), a0 = this._lockPh * 0.35, arm = 34;
    for (let i = 0; i < 4; i++) {
      const a = a0 + i * Math.PI / 2 + Math.PI / 4, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, ux = -Math.cos(a), uy = -Math.sin(a), px = -uy, py = ux;
      g.beginPath(); g.moveTo(x + px * arm, y + py * arm); g.lineTo(x, y); g.lineTo(x - px * arm, y - py * arm); g.stroke();
    }
    // range ring ticks
    g.lineWidth = 4; g.beginPath(); g.arc(C, C, 220, -Math.PI * 0.75, -Math.PI * 0.75 + Math.PI * 1.5 * lock); g.stroke();
    // text
    g.shadowBlur = 8; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 46px system-ui, sans-serif';
    const txt = me.threatKind === 'flak' ? 'FLAK LOCK' : 'MISSILE LOCK', tw = g.measureText(txt).width + 34;
    g.lineWidth = 5; g.strokeRect(C - tw / 2, 18, tw, 62); g.fillText(txt, C, 50);
    g.font = 'bold 36px system-ui, sans-serif';
    const clock = me.threatClock ?? 6;
    g.fillText(`${Math.round(me.threat)} m · ${clock} O'CLOCK`, C, S - 70);
    g.font = 'bold 30px system-ui, sans-serif'; g.fillText('▶ ROLL TO BREAK LOCK ◀', C, S - 30);
    // bearing chevron on the ring pointing where it comes from (6 o'clock = bottom)
    const ba = (clock / 12) * Math.PI * 2 - Math.PI / 2, bx = C + Math.cos(ba) * 160, by = C + Math.sin(ba) * 160;
    g.save(); g.translate(bx, by); g.rotate(ba + Math.PI / 2); g.beginPath(); g.moveTo(0, -20); g.lineTo(18, 14); g.lineTo(-18, 14); g.closePath(); g.fill(); g.restore();
    this.lt.needsUpdate = true;
  }

  update(race, me, dt, { hint = '', rear = false, cup = '' } = {}) {
    for (const t of this.toasts) t.t -= dt;
    this.toasts = this.toasts.filter((t) => t.t > 0);
    this.hitMark = Math.max(0, this.hitMark - dt);
    const blind = me ? Math.min(1, me.blind / 1.2) * 0.82 : 0;
    this.veil.material.opacity = blind; this.domVeil.style.opacity = blind;
    const lock = me && me.threat < TUNE.lockRange ? 1 - me.threat / TUNE.lockRange : 0; // incoming rocket: red pulse at the screen edge, faster as it closes
    this.lockK = lock; this.domLock.style.opacity = lock ? (0.35 + 0.65 * lock) * (0.6 + 0.4 * Math.sin(performance.now() / (60 + 200 * (1 - lock)))) : 0;
    this._drawLock(me, lock, dt);
    this.t -= dt;
    if (this.t > 0 || !me) return;
    this.t = 0.1;
    const dog = race.mode === 'dogfight';
    // ---- instrument strip
    let g = this.dash.getContext('2d'); const W = 896, H = 224;
    const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(8,12,26,0.5)'; box(4, 4, W - 8, H - 8, 24); g.fill();
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillStyle = '#ffd23a'; g.font = '900 110px system-ui, sans-serif'; g.fillText(String(me.rank), 26, 92);
    const rw = g.measureText(String(me.rank)).width;
    g.font = '800 34px system-ui, sans-serif'; g.fillText(ord(me.rank).replace(/^\d+/, ''), 30 + rw, 62);
    g.fillStyle = '#cfd6ea'; g.font = '700 26px system-ui, sans-serif'; g.fillText('/ ' + race.planes.length, 30 + rw, 112);
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 32px system-ui, sans-serif';
    if (dog) { const m = Math.floor(race.timeLeft / 60), s = Math.floor(race.timeLeft % 60); g.fillText(`${m}:${String(s).padStart(2, '0')}  ·  ${me.kills} KO`, 300, 46); }
    else g.fillText(`${cup ? cup + ' · ' : ''}LAP ${Math.min(race.course.laps, Math.max(1, me.lap + 1))}/${race.course.laps}`, 300, 46);
    // weapon slot (recharges)
    const Wp = WEAPONS[me.weapon], f = Math.min(1, me.wcd / Wp.cd), ready = f === 0;
    g.strokeStyle = ready ? '#ffe14a' : 'rgba(255,255,255,0.3)'; g.lineWidth = ready ? 6 : 3; g.fillStyle = 'rgba(255,255,255,0.1)'; box(410, 22, 110, 110, 18); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.font = '64px system-ui, sans-serif'; g.fillText(Wp.icon, 465, 78);
    if (!ready) { g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(410, 22 + 110 * (1 - f), 110, 110 * f); }
    g.fillStyle = ready ? '#ffe14a' : '#9fb0d0'; g.font = '800 20px system-ui, sans-serif'; g.fillText(ready ? 'READY' : Math.ceil(me.wcd) + 's', 465, 150);
    if (me.shield > 0) { g.fillStyle = '#7fe8ff'; g.font = '800 22px system-ui, sans-serif'; g.fillText('🛡 ' + Math.ceil(me.shield) + 's', 465, 176); }
    // speed
    g.textAlign = 'right'; g.fillStyle = me.boosting ? '#ffb03a' : '#fff'; g.font = '900 78px system-ui, sans-serif'; g.fillText(String(Math.round(me.speed * 3.6)), W - 220, 74);
    g.fillStyle = '#9fb0d0'; g.font = '700 22px system-ui, sans-serif'; g.fillText(`KM/H · ${race.cls}cc`, W - 222, 122);
    // radar: rivals around you, your heading up (essential in dogfights, handy in races)
    const rx = W - 104, ry = 108, rr = 88, range = dog ? 260 : 160;
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(rx, ry, rr, 0, 6.283); g.fill();
    g.strokeStyle = 'rgba(160,255,190,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(rx, ry, rr * 0.5, 0, 6.283); g.stroke();
    g.fillStyle = '#9effb0'; g.beginPath(); g.moveTo(rx, ry - 10); g.lineTo(rx - 7, ry + 7); g.lineTo(rx + 7, ry + 7); g.fill();
    const cs = Math.cos(me.yaw), sn = Math.sin(me.yaw);
    for (const p of race.planes) {
      if (p === me || p.dead) continue;
      const dx = p.pos.x - me.pos.x, dz = p.pos.z - me.pos.z;
      const fx = -dx * sn - dz * cs, sx = dx * cs - dz * sn; // forward / right in the plane's frame
      const q = Math.hypot(fx, sx), k = Math.min(1, q / range) * rr / (q || 1);
      g.fillStyle = p.id === me.gunTarget ? '#ff4a3a' : p.human ? '#44aaff' : '#ffd0a0';
      g.beginPath(); g.arc(rx + sx * k, ry - fx * k, q > range ? 4 : 6, 0, 6.283); g.fill();
    }
    // bottom row: sharp-turn charge (race) or health (dogfight) + lap progress
    const bx = 196, bw = 340, by = 190;
    // daredevil meter (fills by skimming walls / floor, threading tunnels and near misses)
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(bx, 140, bw, 10);
    g.fillStyle = me.dare > 0.85 ? '#ffd23a' : '#ff8a2a'; g.fillRect(bx, 140, bw * me.dare, 10);
    g.font = '800 16px system-ui, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#ffb070'; g.fillText('🔥 DAREDEVIL' + (me.dareWhy && race.time - me.dareT < 0.4 ? ' · ' + me.dareWhy : ''), bx, 129);
    g.textAlign = 'right'; g.fillStyle = me.rollCd > 0 ? '#7a8296' : '#9be7ff'; g.fillText(me.rollCd > 0 ? 'roll ' + me.rollCd.toFixed(1) + 's' : '⟲ roll ready', bx + bw, 129);
    if (dog) {
      const hp = Math.max(0, me.hp / me.maxHp);
      g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(bx, by, bw, 18);
      g.fillStyle = hp > 0.5 ? '#44ff88' : hp > 0.25 ? '#ffd23a' : '#ff4a3a'; g.fillRect(bx, by, bw * hp, 18);
      g.fillStyle = '#fff'; g.font = '800 18px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(`HP ${Math.ceil(me.hp)}`, bx + 6, by + 10);
      const heat = me.overheat > 0 ? 1 : Math.min(1, me.heat / TUNE.gunHeat);
      g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(bx, by - 26, bw, 8); g.fillStyle = me.overheat > 0 ? '#ff4a3a' : '#ff9a3c'; g.fillRect(bx, by - 26, bw * heat, 8);
    } else {
      const f2 = Math.min(1, me.charge / TUNE.charge[2]);
      g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(bx, by, bw, 16);
      if (f2 > 0) { g.fillStyle = TIER[me.tier]; g.fillRect(bx, by, bw * f2, 16); }
      g.fillStyle = '#fff'; for (const c of TUNE.charge) g.fillRect(bx + bw * (c / TUNE.charge[2]) - 2, by - 4, 3, 24);
      const px = 30, pw = 150, py = 184;
      g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(px, py - 3, pw, 6);
      for (const p of race.planes) { g.fillStyle = p === me ? '#44ff88' : p.human ? '#44aaff' : '#e8ecf5'; g.beginPath(); g.arc(px + pw * (p.d / race.course.length), py, p === me ? 8 : 4, 0, 6.283); g.fill(); }
    }
    if (rear) { g.fillStyle = '#ff9a3c'; g.font = '900 24px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText('◀ REAR VIEW', 30, 206); }
    this.dt.needsUpdate = true;
    // ---- banner (only redrawn when its content changes)
    const counting = race.state === 'COUNT', top = this.toasts[this.toasts.length - 1];
    const wrong = !dog && race.state === 'RACE' && !me.finished && Math.cos(me.yaw - me.trackYaw) < -0.2;
    const lockOn = !me.dead && me.threat < TUNE.lockRange;
    const key = race.state === 'GRID' ? 'grid' : counting ? 'c' + Math.ceil(race.count) : (me.finished ? 'F' + me.rank : '') + (me.dead ? 'D' + Math.ceil(me.respawnT) : '') + (wrong ? 'W' : '') + (top ? top.text : '') + (rear ? 'R' : '') + (this.hitMark > 0 ? 'H' : '') + (me.underFire > 0 ? 'U' : '') + (lockOn ? 'L' + Math.round(me.threat / 5) : '') + hint;
    if (key === this.key) return;
    this.key = key;
    g = this.banner.getContext('2d'); g.clearRect(0, 0, 1024, 256); g.textAlign = 'center'; g.textBaseline = 'middle';
    const out = (text, y, size, col) => { g.font = `900 ${size}px system-ui, sans-serif`; g.lineJoin = 'round'; g.lineWidth = size / 6; g.strokeStyle = 'rgba(8,10,20,0.9)'; g.strokeText(text, 512, y, 1000); g.fillStyle = col; g.fillText(text, 512, y, 1000); };
    if (race.state === 'GRID') out('Waiting for all pilots…', 128, 60, '#fff');
    else if (counting) { out(String(Math.max(1, Math.ceil(race.count))), 96, 150, '#fff'); out(hint || (dog ? 'Guns fire by themselves when a rival is in your sight' : 'Squeeze the trigger just before GO for a rocket start'), 214, 30, '#ffe14a'); }
    else {
      let y = 128;
      if (me.finished) { out(`FINISHED ${ord(me.rank)}!`, 84, 96, '#ffd700'); y = 196; } else if (me.dead) { out(`BACK IN ${Math.max(1, Math.ceil(me.respawnT))}…`, 84, 90, '#ff8a5a'); y = 196; } else if (wrong) { out('WRONG WAY', 84, 90, '#ff5a5a'); y = 196; }
      if (top) out(top.text, y, top.big ? 84 : 52, top.color);
      else if (me.underFire > 0 && dog && !lockOn) out('UNDER FIRE!', y, 52, '#ff7a5a');
      if (this.hitMark > 0) out('✕', 128, 70, '#ffffff');
    }
    this.bt.needsUpdate = true;
  }
}
