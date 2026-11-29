import * as THREE from 'three';
import { Course, COURSES, COURSE_IDS, CLASSES, CUPS, GP_POINTS } from './course.js';
import { Race, WEAPONS, WEAPON_IDS, TUNE } from './sim.js';
import { GrandPrix } from './grandprix.js';
import { View } from './view.js';
import { PlaneHud } from './hud.js';
import { PlaneInput } from './input.js';
import { PlaneNet } from './netrace.js';
import { canyonSkin, setDetail } from './skin/canyon.js';
import { VRManager, IS_HEADSET, SHARPNESS } from '../vr/VRManager.js';
import { VRPanel, VRRoom } from '../vr/VRPanel.js';
import { GameLoop } from '../core/GameLoop.js';
import { AudioManager } from '../core/AudioManager.js';
import { Net, newCode } from '../net/Net.js';

const params = new URLSearchParams(location.search);
const AUTO = params.has('auto');                 // test mode: the local pilot flies on autopilot, menus are skipped
const TRANSPORT = params.get('transport') ?? 'peer';
const SKIN = canyonSkin;                         // swap this for another skin; nothing else needs to change
const COLORS = [0xd92b2b, 0x2f8de0, 0xffc928, 0x2dc26b, 0xff7ad1, 0x8a5cf6, 0xff8a2a, 0x20c9c0];
const NAMES = ['Red', 'Blue', 'Yellow', 'Green', 'Pink', 'Violet', 'Orange', 'Teal'];
const MAX_HUMANS = 4, GRID = 8;
const ord = (n) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]);
const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

const canvas = document.getElementById('game'), uiRoot = document.getElementById('ui');
const smooth = store.get('pl_aa', IS_HEADSET ? '0' : '1') === '1';
const gl = new THREE.WebGLRenderer({ canvas, antialias: smooth, powerPreference: 'high-performance' });
gl.setPixelRatio(IS_HEADSET ? 1 : Math.min(devicePixelRatio || 1, 2));
gl.autoClear = false;
const resize = () => { gl.setSize(innerWidth, innerHeight, false); canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px'; };
addEventListener('resize', resize); resize();

const vr = new VRManager(gl), input = new PlaneInput(vr), hud = new PlaneHud(), audio = new AudioManager();
const room = new VRRoom(new VRPanel(uiRoot));
const courses = new Map(), courseOf = (id) => { if (!courses.has(id)) courses.set(id, new Course(COURSES[id] ?? COURSES.red_rock)); return courses.get(id); };
const game = window.__planes = { vr, gl, courseOf, race: null, view: null, errors: [], frames: 0 };
addEventListener('error', (e) => game.errors.push(String(e.message)));
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => audio.ensure());

const beep = (...a) => { if (audio.ctx) audio.tone(...a); }; // no sound until the first tap / key press (browser rule)
const driver = { fn: null, set(fn) { this.fn = fn; } };
let idleLast = performance.now();
gl.setAnimationLoop((now) => {
  if (driver.fn) { driver.fn(now); idleLast = now; return; }
  const dt = Math.max(0, Math.min(0.1, (now - idleLast) / 1000)); idleLast = now;
  if (vr.active) room.render(vr, dt); else { gl.setClearColor(0x0e1220, 1); gl.clear(); }
});

const vrBtn = document.getElementById('vrbtn');
const vrLabel = () => { vrBtn.textContent = vr.active ? '✕ Exit VR' : vr.supported || navigator.xr ? '🥽 Enter VR' : '📱 Stereo view'; };
vr.ready.then(() => { vrBtn.classList.remove('hidden'); vrLabel(); }); vr.onChange(vrLabel);
vrBtn.onclick = () => { (vr.active ? vr.exit() : vr.enter(vr.supported || navigator.xr ? 'xr' : 'sim')).catch((e) => flash('VR unavailable: ' + (e.message ?? e))); };
if (params.get('vr') === 'sim') vr.enter('sim');
function flash(text) { let el = document.getElementById('flash'); if (!el) { el = document.createElement('div'); el.id = 'flash'; document.body.appendChild(el); } el.textContent = text; el.classList.add('on'); clearTimeout(flash.t); flash.t = setTimeout(() => el.classList.remove('on'), 2400); }

/* ------------------------------------------------------------------ menus (plain DOM; mirrored into the headset by VRPanel) */
const show = (html, cls = 'screen') => { uiRoot.className = cls; uiRoot.innerHTML = html; return uiRoot; };
const hide = () => { uiRoot.className = 'hidden'; uiRoot.innerHTML = ''; };
const loading = (text) => show(`<div class="loading"><div class="spin"></div><p>${text}</p></div>`);

function lobby(st) {
  return new Promise((resolve) => {
    const render = () => {
      const gpOn = st.event === 'gp', C = gpOn ? COURSES.red_rock : COURSES[st.course], dog = !gpOn && C.mode === 'dogfight', W = WEAPONS[st.weapon];
      const el = show(`<div class="panel">
        <h1>SKY<span>CANYON</span></h1>
        <p class="tag">${gpOn ? `Grand Prix · ${CUPS.canyon.name} · 4 races · points ${GP_POINTS.slice(0, 4).join('/')}…` : `${dog ? 'Dogfight' : 'Plane racing'} · ${C.name} · ${dog ? `${Math.round(C.timeLimit / 60)} min, first to ${C.killTarget} KOs` : `${C.laps} laps`}`} · 8 planes</p>
        ${st.error ? `<p class="vrline err">${st.error}</p>` : ''}
        <div class="row"><b>Mode</b> ${[['solo', 'This device'], ['host', 'Host a room'], ['join', 'Join a room']].map(([k, l]) => `<button class="pill ${st.net === k ? 'sel' : ''}" data-net="${k}">${l}</button>`).join('')}<em>rooms: up to 4 headsets, AI fills the rest</em></div>
        ${st.net === 'join' ? `<div class="row vrrow"><b>Room code</b> <span class="codebox">${(st.code + '____').slice(0, 4).split('').join(' ')}</span> ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button class="pill key" data-key="${n}">${n}</button>`).join('')}<button class="pill key" data-key="del">⌫</button></div>` : `
        <div class="row"><b>Event</b> <button class="pill ${!gpOn ? 'sel' : ''}" data-event="single">Single race</button><button class="pill ${gpOn ? 'sel' : ''}" data-event="gp">🏆 Grand Prix (4 races)</button></div>
        ${gpOn ? `<p class="vrline">${CUPS.canyon.races.map((k, i) => `${i + 1}. ${COURSES[k].name}`).join(' · ')} — the leader starts each race at the back</p>` : `<div class="row"><b>Course</b> ${COURSE_IDS.map((k) => `<button class="pill ${st.course === k ? 'sel' : ''}" data-course="${k}">${COURSES[k].mode === 'dogfight' ? '⚔ ' : ''}${COURSES[k].name}</button>`).join('')}</div>
        <p class="vrline">${C.blurb}</p>`}
        <div class="row"><b>Speed</b> ${Object.keys(CLASSES).map((k) => `<button class="pill ${+st.cls === +k ? 'sel' : ''}" data-cls="${k}">${CLASSES[k].label}</button>`).join('')}</div>`}
        <div class="row"><b>Weapon</b> ${WEAPON_IDS.map((k) => `<button class="pill ${st.weapon === k ? 'sel' : ''}" data-wpn="${k}" data-vr="${WEAPONS[k].icon} ${WEAPONS[k].name}">${WEAPONS[k].icon} ${WEAPONS[k].name}</button>`).join('')}</div>
        <p class="vrline">${W.icon} ${W.desc} <small>· recharges in ${W.cd} s</small></p>
        <div class="row" data-vr-hide><b>Your plane</b> ${COLORS.map((c, i) => `<button class="pill sw ${st.color === i ? 'sel' : ''}" data-col="${i}" data-vr="${NAMES[i]}" style="--sw:#${c.toString(16).padStart(6, '0')}">${NAMES[i]}</button>`).join('')}</div>
        <div class="row"><b>Up / down</b> <button class="pill ${!st.invert ? 'sel' : ''}" data-inv="0">Tip up = climb</button><button class="pill ${st.invert ? 'sel' : ''}" data-inv="1">Tip up = dive</button></div>
        <div class="row"><b>Graphics</b> ${[['high', 'Full scenery'], ['low', 'Light scenery']].map(([k, l]) => `<button class="pill ${st.detail === k ? 'sel' : ''}" data-detail="${k}">${l}</button>`).join('')} ${Object.keys(SHARPNESS).map((k) => `<button class="pill ${vr.sharpness === k ? 'sel' : ''}" data-sharp="${k}" data-vr="VR ${k}">VR ${k}</button>`).join('')}<button class="pill ${smooth ? 'sel' : ''}" data-aa data-vr="Smooth ${smooth ? 'on' : 'off'}">Smooth edges ${smooth ? 'on' : 'off'}</button></div>
        <div class="row"><b>HUD size</b> ${['small', 'medium', 'large'].map((k) => `<button class="pill ${st.hud === k ? 'sel' : ''}" data-hud="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
        <button class="go" data-go>${st.net === 'host' ? 'CREATE ROOM ▶' : st.net === 'join' ? 'JOIN ROOM ▶' : gpOn ? 'START GRAND PRIX ▶' : dog ? 'START DOGFIGHT ▶' : 'START RACE ▶'}</button>
        <details><summary>Controls</summary><table class="ctl">
          <tr><th></th><th>🥽 Pico remote</th><th>Keyboard</th><th>Gamepad</th></tr>
          <tr><td>Turn</td><td>Roll the remote left / right</td><td>← → / A D</td><td>Left stick</td></tr>
          <tr><td>Climb / dive</td><td>Tip the remote up / down</td><td>↑ ↓ / W S</td><td>Left stick</td></tr>
          <tr><td>Sharp turn (hold) → mini-boost</td><td>Trigger</td><td>Space</td><td>RT / A</td></tr>
          <tr><td>Fire weapon</td><td>Tap the touchpad</td><td>Shift / E</td><td>X / LB</td></tr>
          <tr><td>Look behind (while held)</td><td>Press and hold the touchpad</td><td>hold R</td><td>hold B</td></tr>
          <tr><td>Barrel roll (dodges rockets, flak, mines)</td><td>Flick the remote sharply left / right</td><td>Z / X</td><td>D-pad ◀ ▶</td></tr></table>
          <p class="note">Gas is automatic. Gold rings boost you; balloons give a boost, a shield or an instant weapon recharge (and repairs in dogfights). Tuck in behind a rival for a slipstream, ride updrafts, time the swinging boulders, windmills and geysers. Forks and rock bridges: take either side, over or under. Dogfight: your guns fire by themselves when a rival is inside the green gunsight. 🔥 Daredevil meter: skim walls, floor and ceiling, fly under bridges and through shortcut tunnels, near-miss pillars and windmills — when it fills you get a big boost and an instant recharge. Shortcuts: glowing doorways in the right-hand canyon wall lead into narrow tunnels that cut the corner. When you hear fast beeps and MISSILE LOCK flashes over the view, a rocket is locked on — roll!</p></details>
        <p class="note"><a href="../">← Mowgli Kart</a></p></div>`, 'screen lobby');
      const on = (sel, fn) => el.querySelectorAll(sel).forEach((b) => (b.onclick = () => { fn(b); render(); }));
      on('[data-net]', (b) => { st.net = b.dataset.net; st.error = ''; });
      on('[data-key]', (b) => { st.code = b.dataset.key === 'del' ? st.code.slice(0, -1) : (st.code + b.dataset.key).slice(0, 4); });
      on('[data-col]', (b) => { st.color = +b.dataset.col; store.set('pl_col', st.color); });
      on('[data-inv]', (b) => { st.invert = b.dataset.inv === '1'; store.set('pl_inv', st.invert ? '1' : '0'); });
      on('[data-sharp]', (b) => vr.setSharpness(b.dataset.sharp));
      on('[data-course]', (b) => { st.course = b.dataset.course; store.set('pl_course', st.course); });
      on('[data-event]', (b) => { st.event = b.dataset.event; store.set('pl_event', st.event); });
      on('[data-hud]', (b) => { st.hud = b.dataset.hud; store.set('pl_hud', st.hud); hud.setSize(st.hud); });
      on('[data-cls]', (b) => { st.cls = +b.dataset.cls; store.set('pl_cls', st.cls); });
      on('[data-wpn]', (b) => { st.weapon = b.dataset.wpn; store.set('pl_wpn', st.weapon); });
      on('[data-detail]', (b) => { st.detail = b.dataset.detail; store.set('pl_detail', st.detail); });
      el.querySelector('[data-aa]').onclick = () => { store.set('pl_aa', smooth ? '0' : '1'); location.reload(); };
      el.querySelector('[data-go]').onclick = () => { if (st.net === 'join' && st.code.length < 4) { st.error = 'Enter the 4-digit code shown on the host\'s screen'; render(); return; } off(); hide(); resolve(st); };
    };
    const key = (e) => { if (st.net !== 'join') return; const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code); if (m) { st.code = (st.code + m[1]).slice(0, 4); render(); } else if (e.code === 'Backspace') { st.code = st.code.slice(0, -1); render(); } };
    addEventListener('keydown', key); const offVr = vr.onChange(() => render()); const off = () => { removeEventListener('keydown', key); offVr(); };
    render();
  });
}

function results(race, { canRestart = true, waiting = false, gp = null, got = null } = {}) {
  return new Promise((resolve) => {
    const dog = race.mode === 'dogfight';
    const rows = race.results.map((id, i) => { const p = race.byId.get(id); return `<p class="vrline ${p.human ? 'me' : ''}">${ord(i + 1)}  ${p.name}${p.human ? ' ★' : ''} ${WEAPONS[p.weapon].icon} <small>${dog ? `${p.kills} KO · ${p.deaths} down` : p.finished ? p.finishTime.toFixed(1) + ' s' : 'did not finish'}${got ? ` · +${got.get?.(id) ?? got[id] ?? 0} pts` : ''}</small></p>`; }).join('');
    let body = rows, title = dog ? '⚔ DOGFIGHT RESULTS' : '🏁 RESULTS', next = dog ? 'FIGHT AGAIN ▶' : 'RACE AGAIN ▶';
    if (gp) { // Grand Prix: this race on the left of the story, the cup standings below
      const table = typeof gp.standings === 'function' ? gp.standings() : gp.table, final = gp.final ?? (gp.round >= gp.races.length - 1);
      const n = gp.round + 1, of = gp.races.length;
      title = final ? `🏆 ${CUPS[gp.cupId]?.name ?? 'Grand Prix'} — FINAL STANDINGS` : `🏁 RACE ${n} OF ${of}`;
      const podium = final ? `<p class="champ vrline">🏆 ${table[0].name === 'You' ? 'You win' : table[0].name + ' wins'} the cup with ${table[0].points} points! ${table.slice(0, 3).map((r, i) => ['🥇', '🥈', '🥉'][i] + ' ' + r.name).join('  ')}</p>` : '';
      body = `${podium}<p class="tag">${race.course.def.name}</p>${rows}<p class="tag">CUP STANDINGS</p>${table.map((r, i) => `<p class="vrline ${r.human ? 'me' : ''}">${ord(i + 1)}  ${r.name}${r.human ? ' ★' : ''} <small>${r.points} pts · ${r.results.map((x) => ord(x.pos)).join(' ')}</small></p>`).join('')}`;
      next = final ? 'BACK TO LOBBY' : `NEXT: ${COURSES[gp.races[n]]?.name ?? 'next race'} ▶`;
      if (final) canRestart = false;
    }
    const el = show(`<div class="panel"><h2>${title}</h2><p class="tag">${race.cls}cc</p>${body}
      ${waiting ? '<p class="tag">Waiting for the host…</p>' : ''}
      <div class="row vrrow">${canRestart ? `<button class="go" data-again>${next}</button>` : ''}<button class="pill" data-quit>Back to lobby</button></div></div>`, 'screen standings2');
    el.querySelector('[data-again]')?.addEventListener('click', () => { hide(); resolve('again'); });
    el.querySelector('[data-quit]').onclick = () => { hide(); resolve('quit'); };
    results.cancel = () => { hide(); resolve('next'); };
  });
}

/* ------------------------------------------------------------------ one race */
const SFX = { shortcut: [700, 0.25, 'triangle'], daredevil: [880, 0.5, 'sawtooth'], dodged: [1200, 0.15, 'triangle'], roll: [500, 0.12, 'sine'], fire: [300, 0.15, 'square'], down: [90, 0.7, 'sawtooth'], gunHit: [1500, 0.04, 'square'], crash: [120, 0.4, 'sawtooth'], thermal: [600, 0.3, 'sine'], go: [880, 0.5, 'square'], ring: [990, 0.18, 'triangle'], pickup: [1320, 0.12, 'sine'], miniBoost: [520, 0.3, 'sawtooth'], startBoost: [620, 0.4, 'sawtooth'], hit: [110, 0.5, 'sawtooth'], scrape: [160, 0.15, 'square'], blocked: [700, 0.25, 'triangle'], lap: [760, 0.3, 'square'], finish: [1040, 0.8, 'triangle'], draft: [440, 0.3, 'sine'], use: [300, 0.15, 'square'] };
const BUZZ = { daredevil: [0.8, 300], dodged: [0.5, 100], lockon: [0.6, 120], crash: [1, 250], down: [1, 500], fire: [0.3, 60], hit: [1, 300], scrape: [0.7, 120], ring: [0.3, 60], miniBoost: [0.5, 120], startBoost: [0.6, 200], pickup: [0.2, 40], blocked: [0.5, 150], bump: [0.4, 80] };

/** Build the race from `entries` and run it to the end. Resolves with the Race (results in race.results). */
function runRace(entries, { seed = 1, net = null, myId = -1, courseId = 'red_rock', cls = 100, detail = 'high', cup = '' } = {}) {
  return new Promise((resolve) => {
    const course = courseOf(courseId);
    setDetail(detail);
    const race = game.race = new Race(course, entries, { seed, hold: !!net, cls });
    const view = game.view = new View(race, SKIN, myId, gl);
    const link = net ? new PlaneNet(race, net) : null;
    const me = race.byId.get(myId) ?? null;
    const cam = new THREE.PerspectiveCamera(84, 1, 0.1, 1400); cam.rotation.order = 'YXZ';
    let countHint = '', lastCount = 4, doneAt = null, vrMounted = null, beepT = 0;
    input.invert = store.get('pl_inv', '0') === '1'; input.neutralPitch = null;
    document.body.classList.add('racing'); input.showTouch(true);
    room.panel.mesh.removeFromParent();
    const loop = game.loop = new GameLoop({
      driver,
      poll: () => { if (vr.active) { vr.poll(); vr.takeSelect(); vr.laser.visible = false; } },
      step: (dt) => {
        if (me && !me.finished && !me.dead) { if (AUTO) race._ai(me, dt); else input.read(me.input, dt); } else { input.read(undefined, dt); }
        view.rear = !!me && !me.dead && input.rear;
        if (race.state !== 'RACE') input.calibrate(dt);
        race.step(dt);
        link?.step(dt);
        for (const e of race.events) {
          view.onEvent(e); hud.onEvent(e, view.subject, race);
          const mine = e.id === view.subject?.id || e.type === 'go';
          if (mine && SFX[e.type]) beep(...SFX[e.type], 0.25);
          if (mine && BUZZ[e.type] && vr.mode === 'xr') vr.rumble(...BUZZ[e.type]);
        }
        race.events.length = 0;
        if (race.state === 'COUNT' && Math.ceil(race.count) < lastCount) { lastCount = Math.ceil(race.count); beep(440, 0.15, 'square', 0.2); }
        const sub = view.subject; // incoming-rocket warning: beeps speed up as it closes in
        if (sub && sub.threat < TUNE.lockRange) { beepT -= dt; if (beepT <= 0) { beep(1250, 0.05, 'square', 0.18); beepT = 0.07 + 0.5 * (sub.threat / TUNE.lockRange); if (vr.mode === 'xr') vr.rumble(0.3, 30); } } else beepT = 0;
      },
      render: (alpha, dt) => {
        game.frames++;
        view.sync(alpha, dt, race.time);
        const subject = view.subject, inVr = vr.active;
        if (vrMounted !== inVr) { hud.mount(inVr ? vr.rig : null); vrMounted = inVr; input.showTouch(!inVr); }
        countHint = vr.mode === 'xr' ? (race.mode === 'dogfight' ? 'Hold the remote level · tap touchpad = weapon · hold = look behind' : 'Hold the remote level like a toy plane · trigger just before GO = rocket start') : '';
        hud.update(race, subject, dt, { hint: countHint, rear: view.rear, cup });
        if (inVr) {
          vr.attach(view.scene);
          vr.rig.position.copy(view.eye); vr.rig.rotation.set(view.pitch, view.yaw, 0, 'YXZ');
          const k = Math.min(1, Math.max(0, (view.turnRate - 0.55) / 1.3) + (subject?.boosting ? 0.22 : 0) + (subject?.stun > 0 ? 0.3 : 0));
          vr.vigK += (k - vr.vigK) * Math.min(1, 6 * dt); vr.vig.material.uniforms.k.value = vr.vigK; // comfort: darken the edges in hard turns
          const lk = hud.lockK ?? 0; vr.setFx?.(lk ? '#ff2a2a' : null, lk ? (0.4 + 0.5 * lk) * (0.6 + 0.4 * Math.sin(performance.now() / (60 + 200 * (1 - lk)))) : 0, 0); // red pulse = rocket locked on
          vr.render(view.scene);
        } else {
          cam.position.copy(view.eye); cam.rotation.set(view.pitch, view.yaw, 0);
          cam.fov += ((subject?.boosting ? 96 : 84) - cam.fov) * Math.min(1, 6 * dt);
          cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
          gl.setViewport(0, 0, innerWidth, innerHeight); gl.setScissorTest(false); gl.setClearColor(SKIN.clear(course), 1); gl.clear();
          gl.render(view.scene, cam);
        }
        if (race.done) { doneAt ??= performance.now(); if (performance.now() - doneAt > (AUTO ? 200 : 1500)) end(); }
      },
    });
    const end = () => {
      loop.stop(); link?.dispose(); hud.unmount(); input.showTouch(false); document.body.classList.remove('racing');
      vr.rig.removeFromParent(); view.dispose(); game.view = null;
      resolve(race);
    };
    game.link = link;
    loop.start();
  });
}

const aiEntries = (taken, from) => { const out = []; let c = 0; for (let id = from; id < GRID; id++) { while (taken.has(c)) c++; taken.add(c); out.push({ id, name: NAMES[c], color: COLORS[c], human: false, owner: 'host', skill: 0.94 + 0.012 * (id % 6), weapon: WEAPON_IDS[(id * 5 + ((Math.random() * 6) | 0)) % WEAPON_IDS.length] }); } return out; };
const raceOpts = (st) => ({ courseId: st.course, cls: st.cls, detail: st.detail });
const localize = (entries, meOwner) => entries.map((e) => ({ ...e, local: e.owner === meOwner }));

async function solo(st) {
  for (;;) {
    const taken = new Set([st.color]);
    const entries = [{ id: 0, name: 'You', color: COLORS[st.color], human: true, owner: 'host', weapon: st.weapon }, ...aiEntries(taken, 1)];
    // the player starts mid-grid so there is someone to chase and someone chasing
    const first = [...entries.slice(1, 4), entries[0], ...entries.slice(4)];
    if (st.event === 'gp') {
      const gp = game.gp = new GrandPrix('canyon', first);
      for (;;) {
        const race = await runRace(localize(gp.grid(), 'host'), { seed: (Math.random() * 1e9) | 0, myId: 0, ...raceOpts(st), courseId: gp.courseId, cup: `GP ${gp.raceNumber}/${gp.races.length}` });
        const got = gp.record(race.results); game.lastResults = race.results;
        if (AUTO) { if (!gp.advance()) { game.autoDone = true; return 'stop'; } continue; }
        const r = await results(race, { gp, got });
        if (r === 'quit' || !gp.advance()) return;
      }
    }
    const race = await runRace(localize(first, 'host'), { seed: (Math.random() * 1e9) | 0, myId: 0, ...raceOpts(st) });
    game.lastResults = race.results;
    if (AUTO) { game.autoDone = true; show('<div class="loading"><p>Auto race complete</p></div>'); return 'stop'; }
    if ((await results(race)) === 'quit') return;
  }
}

async function host(st) {
  const code = params.get('code') ?? newCode();
  loading('Opening room…');
  const net = game.net = await Net.host(code, TRANSPORT);
  const remotes = []; let started = false, refresh = () => {};
  net.on('hello', (m) => { if (started || remotes.length >= MAX_HUMANS - 1) { net.send({ t: 'end', reason: started ? 'That race already started' : 'The room is full (4 pilots)' }, m.from); return; } if (!remotes.some((r) => r.peer === m.from)) remotes.push({ peer: m.from, color: m.color | 0, weapon: WEAPONS[m.weapon] ? m.weapon : 'rocket' }); refresh(); });
  net.onPeerLeave = (id) => { const i = remotes.findIndex((r) => r.peer === id); if (i >= 0) remotes.splice(i, 1); refresh(); };
  try {
    if (AUTO) { const want = +(params.get('expect') ?? 1); loading(`Room ${code}: waiting for ${want} pilot(s)…`); while (remotes.length < want) await new Promise((r) => setTimeout(r, 100)); } else {
      await new Promise((resolve) => {
        refresh = () => {
          const el = show(`<div class="panel"><h2>ROOM OPEN</h2><p class="tag">On each headset: open this page → Join a room → enter</p><p class="roomcode">${code.split('').join(' ')}</p>
            <p class="tag">${st.event === 'gp' ? '🏆 Grand Prix · ' + CUPS.canyon.name : COURSES[st.course].name} · ${st.cls}cc</p><p class="vrline">1. You (${NAMES[st.color]}) ${WEAPONS[st.weapon].icon}</p>${remotes.map((r, i) => `<p class="vrline">${i + 2}. Pilot ${i + 2} (${NAMES[r.color % 8]}) ${WEAPONS[r.weapon].icon}</p>`).join('')}
            <p class="tag">${1 + remotes.length} pilot${remotes.length ? 's' : ''} + ${GRID - 1 - remotes.length} AI · up to ${MAX_HUMANS} pilots</p><button class="go" data-go>START RACE ▶</button></div>`, 'screen room');
          el.querySelector('[data-go]').onclick = () => { hide(); resolve(); };
        };
        refresh();
      });
    }
    started = true; refresh = () => {};
    let gp = null;
    for (;;) {
      const taken = new Set([st.color]);
      const humans = [{ id: 0, name: NAMES[st.color], color: COLORS[st.color], human: true, owner: 'host', weapon: st.weapon }];
      for (const r of remotes) { let c = r.color % 8; while (taken.has(c)) c = (c + 1) % 8; taken.add(c); humans.push({ id: humans.length, name: NAMES[c], color: COLORS[c], human: true, owner: r.peer, weapon: r.weapon }); }
      const ais = aiEntries(taken, humans.length);
      let grid = [...ais.slice(0, 2), ...humans, ...ais.slice(2)]; // humans share the middle rows
      if (st.event === 'gp') { gp ??= game.gp = new GrandPrix('canyon', grid); grid = gp.grid(); }
      const courseId = gp ? gp.courseId : st.course, cup = gp ? `GP ${gp.raceNumber}/${gp.races.length}` : '';
      const seed = (Math.random() * 1e9) | 0;
      let ready = 0; net.on('ready', () => { ready++; });
      for (const r of remotes) net.send({ t: 'race', seed, grid, you: humans.find((h) => h.owner === r.peer).id, course: courseId, cls: st.cls, cup }, r.peer);
      const racing = runRace(localize(grid, 'host'), { seed, net, myId: 0, ...raceOpts(st), courseId, cup });
      const t0 = performance.now();
      while (ready < net.clientIds.length && performance.now() - t0 < 20000) await new Promise((r) => setTimeout(r, 100));
      net.off('ready'); game.link.go();
      const race = await racing;
      net.send({ t: 'results', order: race.results }); // (also sent by the referee hook; harmless duplicate for late joiners)
      game.lastResults = race.results;
      let got = null;
      if (gp) { got = gp.record(race.results); net.send({ t: 'gp', gp: gp.toJSON(), got: Object.fromEntries(got), final: gp.final }); }
      if (AUTO) { if (gp && gp.advance()) continue; net.send({ t: 'end' }); game.autoDone = true; return 'stop'; }
      const r = await results(race, gp ? { gp, got } : {});
      if (r === 'quit' || (gp && !gp.advance())) { net.send({ t: 'end' }); return; }
    }
  } finally { net.close(); game.net = null; }
}

async function join(st) {
  loading(`Joining room ${st.code}…`);
  const net = game.net = await Net.join(st.code, TRANSPORT);
  try {
    net.send({ t: 'hello', color: st.color, weapon: st.weapon });
    loading(`Joined room ${st.code} — waiting for the host to start…`);
    for (;;) {
      const m = await net.next(['race', 'gp', 'end']);
      if (m.t === 'gp') { // Grand Prix standings after a race (the host drives the cup)
        if (!AUTO && game.lastRace) { results.cancel?.(); results(game.lastRace, { canRestart: false, waiting: !m.final, gp: { ...m.gp, final: m.final }, got: m.got }).then((r) => { if (r === 'quit') net.close(); }); }
        game.clientGp = m.gp; continue;
      }
      results.cancel?.();
      if (m.t === 'end') { if (m.reason) throw new Error(m.reason); return; }
      const racing = runRace(m.grid.map((e) => ({ ...e, local: e.id === m.you })), { seed: m.seed, net, myId: m.you, courseId: m.course, cls: m.cls, detail: st.detail, cup: m.cup ?? '' });
      net.send({ t: 'ready' });
      const race = await racing;
      game.lastResults = race.results; game.clientRaces = (game.clientRaces ?? 0) + 1; game.lastRace = race;
      if (AUTO) continue;
      if (!m.cup) results(race, { canRestart: false, waiting: true }).then((r) => { if (r === 'quit') net.close(); }); // GP: the standings screen follows
    }
  } finally { net.close(); game.net = null; }
}

(async () => {
  window.__booted = true; document.getElementById('bootlog')?.remove();
  const pick = (v, ok, d) => (ok(v) ? v : d);
  let st = { net: params.get('net') ?? (params.has('join') ? 'join' : 'solo'), code: params.get('code') ?? params.get('join') ?? '', color: +store.get('pl_col', '0') % 8, invert: store.get('pl_inv', '0') === '1', error: '',
    course: pick(params.get('course') ?? store.get('pl_course', 'red_rock'), (v) => !!COURSES[v], 'red_rock'), cls: +pick(params.get('cls') ?? store.get('pl_cls', '100'), (v) => !!CLASSES[v], 100),
    weapon: pick(params.get('weapon') ?? store.get('pl_wpn', 'rocket'), (v) => !!WEAPONS[v], 'rocket'), event: pick(params.get('event') ?? store.get('pl_event', 'single'), (v) => v === 'single' || v === 'gp', 'single'), hud: pick(params.get('hud') ?? store.get('pl_hud', 'small'), (v) => ['small', 'medium', 'large'].includes(v), 'small'), detail: pick(params.get('detail') ?? store.get('pl_detail', 'high'), (v) => v === 'high' || v === 'low', 'high') };
  hud.setSize(st.hud);
  for (;;) {
    if (!AUTO) st = await lobby(st);
    try {
      const r = st.net === 'host' ? await host(st) : st.net === 'join' ? await join(st) : await solo(st);
      if (r === 'stop') return;
      st.error = '';
    } catch (e) {
      console.error(e); game.errors.push(String(e.stack ?? e));
      game.loop?.stop(); driver.set(null); hud.unmount(); document.body.classList.remove('racing'); hide();
      if (AUTO) throw e;
      st.error = e.message ?? String(e);
    }
  }
})().catch((e) => { console.error(e); game.errors.push(String(e.stack ?? e)); });
