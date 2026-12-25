import '@fontsource/londrina-solid/latin-400.css';
import '@fontsource/londrina-solid/latin-900.css';
import '@fontsource/patrick-hand/latin-400.css';
import './style.css';
import './book.css';
import { Race, STEP } from './sim/race.js';
import { PAGES, CUPS, pageById } from './sim/pages.js';
import { KARTS, DRIVERS, CLASSES, ASSISTS, POINTS, ITEMS, PARTS, SLOTS, STATS, TOTAL, partOf, points, randomParts } from './sim/roster.js';
import { View, Garage } from './view/view.js';
import { loadModels, loadStanding } from './view/models3d.js';
import { Input, isXbox, isTV, deviceName } from './input.js';
import { Audio } from './audio.js';
import { GADGETS, GADGET_IDS, addGear, autoPick, preview } from './sim/gadgets.js';
import { Hud, fmt, ord, PCOL, pips } from './hud.js';
import { ICON, btn } from './icons.js';
import { save, persist } from './save.js';
import { cutout, thumb, scenes, skies } from './book.js';
import { encode, decode, course, doodle, rename, nameOf } from './sim/draw.js';

const $ = (s, r = document) => r.querySelector(s), ui = $('#ui'), Q = new URLSearchParams(location.search);
const view = new View($('#c')), input = new Input(), audio = new Audio(), hud = new Hud($('#hud')), garage = new Garage(view);
const G = { screen: null, players: [], mode: 'cup', cls: 1, mirror: false, track: 0, cupN: 0, cup: null, race: null, paused: false }; view.quality = save.quality;
/* Which kind of screen is this? Phone and TV each get their own controls, sizes and drawing load; Settings or ?screen= can overrule the guess. */
const guess = isTV ? 'tv' : matchMedia('(pointer: coarse)').matches ? 'phone' : 'desk', SCREENS = { auto: 'Automatic', phone: 'Phone', tv: 'TV', desk: 'Computer' }; let small = false, tv = false;
function screenMode() {
  const ask = Q.get('screen'), m = SCREENS[ask] && ask !== 'auto' ? ask : save.screen !== 'auto' ? save.screen : guess; small = m === 'phone'; tv = m === 'tv'; const c = document.documentElement.classList; for (const k of ['phone', 'tv', 'desk']) { c.toggle(k, k === m); document.body.classList.toggle(k, k === m); }
  document.documentElement.style.setProperty('--safe', small ? '0px' : save.safe + 'vmin'); input.remote = tv; view.setLite(small); hud.scale = tv ? 1.14 : small ? 1.2 : 1; if (hud.race) buildHud(); return m;
}
const ok = () => (small ? 'Tap' : tv && !isXbox ? `Press ${btn('OK')} or ${btn('A')}` : `Press ${btn('A')}`);
/** Phones: fill the screen and turn sideways when the browser allows it. Needs a tap, so it is called from one. */
async function goFull() { if (!small || document.fullscreenElement) return; try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* iPhone Safari: use Add to Home Screen instead */ } }
const mod = (a, n) => ((a % n) + n) % n;

/* ---------- browser quirks (mostly Xbox) */
document.body.classList.toggle('xbox', isXbox); screenMode(); if (save.steer === 'tilt' && small && !window.DeviceOrientationEvent?.requestPermission) input.setTilt(true);
try { history.replaceState({ k: 0 }, ''); history.pushState({ k: 1 }, ''); addEventListener('popstate', () => { if (!isXbox && G.screen === 'title') return; history.pushState({ k: 1 }, ''); if (!isXbox) input.back(); }); } catch { /* sandboxed page */ } // B must never leave the game
let full = false; const first = () => { audio.wake(); if (!full && !small) { full = true; const p = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); p?.catch?.(() => { full = false; }); } };
input.onAny(first); addEventListener('pointerdown', () => { audio.wake(); }); addEventListener('click', () => goFull()); let mt; addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; document.body.classList.remove('still'); clearTimeout(mt); mt = setTimeout(() => document.body.classList.add('still'), 2500); }); addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden && G.screen === 'race' && !G.paused) pause(); });
navigator.wakeLock?.request?.('screen').catch(() => {});
let tt; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2400); };

/* ---------- menus: a column of rows; a row is an action or a left/right choice */
let menu = null;
function rows(list, { back, onMove, at = 0 } = {}) { const old = ui.querySelectorAll('[data-row]'); menu = { list, i: at, back, onMove, els: [...old] }; menu.els.forEach((e, i) => { e.onclick = (ev) => { if (menu.i !== i) focus(i); const c = list[i]; if (c.change) { const r = e.getBoundingClientRect(); c.change(ev.clientX < r.left + r.width / 2 ? -1 : 1, 'click'); audio.play('move'); } else { audio.play('ok'); c.go?.(); } }; e.onpointerenter = (ev) => { if (ev.pointerType === 'mouse' && menu.i !== i) focus(i); }; }); focus(at, true); }
function focus(i, quiet) { menu.i = i; menu.els.forEach((e, j) => e.classList.toggle('on', j === i)); menu.els[i]?.scrollIntoView?.({ block: 'nearest' }); if (!quiet) audio.play('move'); menu.onMove?.(i); }
function navigate(e) {
  if (!menu) return; const n = menu.list.length, c = menu.list[menu.i], cols = menu.cols ?? 1;
  if (e.name === 'up') focus(mod(menu.i - 1, n)); else if (e.name === 'down') focus(mod(menu.i + 1, n));
  else if ((e.name === 'left' || e.name === 'right') && c.change) { c.change(e.name === 'left' ? -1 : 1); audio.play('move'); }
  else if (e.name === 'ok') { if (c.go) { audio.play('ok'); c.go(e); } else if (c.change) { c.change(1); audio.play('move'); } } else if (e.name === 'back' && menu.back) { audio.play('back'); menu.back(); }
}
const page = (name, html) => { G.screen = name; menu = null; ui.className = 's-' + name; document.body.classList.toggle('done', name === 'results' || name === 'upgrade'); ui.innerHTML = html; };
const hints = (...h) => `<footer class="hints">${h.map(([b, t]) => `<span>${btn(b)}${t}</span>`).join('')}</footer>`;
const pick = (label, val, note = '') => `<div class="row pick" data-row><span class="lb">${label}</span><span class="vl"><i class="ar">◀</i><b>${val}</b><i class="ar">▶</i></span>${note ? `<small>${note}</small>` : ''}</div>`;

/* ---------- front end */
function attract() { if (G.attract) return; const def = PAGES[Math.floor(Math.random() * PAGES.length)]; startSim(new Race({ def, cls: CLASSES[1], entries: aiGrid([]), seed: (Math.random() * 1e6) | 0, laps: 99 }), [0]); G.race.clock = -0.02; G.attract = view.attract = true; hud.clear(); audio.song('menu'); }
/** The cover: cut-out letters that fold up off the page. */
function title() {
  attract(); page('title', `<h1 class="logo" aria-label="Mowgli Kart">${cutout('Mowgli', 0)}${cutout('Kart', 6)}</h1><p class="ribbon">The Pop-Up World</p><p class="press">${ok()} to open the book</p>${isXbox ? `<p class="tip">Seeing a mouse pointer instead? Hold ${btn('Menu')} and choose <b>Use game controls</b>.</p>` : ''}`);
  ui.insertAdjacentHTML('beforeend', `<div class="modes" role="group" aria-label="Screen">${['phone', 'tv', 'desk'].map((k) => `<button data-s="${k}" class="${document.body.classList.contains(k) ? 'on' : ''}">${SCREENS[k]}</button>`).join('')}</div>`);
  ui.querySelectorAll('[data-s]').forEach((e) => (e.onclick = (ev) => { ev.stopPropagation(); save.screen = e.dataset.s === guess ? 'auto' : e.dataset.s; persist(); screenMode(); title(); }));
  ui.onclick = () => { if (G.screen === 'title') open(small ? 'touch' : 'kb1'); };
}
function open(dev) { audio.wake(); audio.play('page'); setTimeout(() => audio.announce('title'), 350); home(dev); }
/** The contents page of the book. */
function home(dev) {
  ui.onclick = null; G.mine = null; loadStanding().then(() => { garage.ready = true; }).catch(() => {}); try { if (history.state?.k !== 1) history.pushState({ k: 1 }, ''); } catch { /* sandboxed page */ } if (dev) { G.players = []; G.players.push(mk(dev)); } attract(); audio.song('menu');
  const items = [['Race', 'Six pages to choose from', () => garageScreen('single'), 'r'], ['Grand Prix', 'Races in a row, gadgets in between', () => garageScreen('cup'), 'y'], ['Draw a Course', 'Your finger, your road', () => drawing(save.mine[0]), 'o'], ['Time Trial', 'You, the clock and your ghost', () => garageScreen('trial'), 'b'], ['Watch a Race', 'Ten racers, no hands', () => { G.mode = 'watch'; courses(); }, 'g'], ['How to Play', '', how, 'p'], ['Settings', '', () => settings(home), 'k']];
  page('home', `<div class="book"><div class="leaf l"><h2>Contents</h2><nav class="list">${items.map(([a, b, , c]) => `<button class="row big tab-${c}" data-row><b>${a}</b>${b ? `<small>${b}</small>` : ''}</button>`).join('')}</nav></div><div class="leaf r"><h1 class="logo sm" aria-label="Mowgli Kart">${cutout('Mowgli', 0)}${cutout('Kart', 6)}</h1><div class="pages">${PAGES.map((d, i) => `<figure class="polaroid" data-page="${i}">${scenes(d, i === 5 ? 1 : 0)}<figcaption>${d.name}</figcaption></figure>`).join('')}<figure class="polaroid blank" data-draw>${save.mine[0] ? thumb(course(save.mine[0]).def ?? PAGES[0]) : '<i>✎</i>'}<figcaption>${save.mine[0] ? nameOf(decode(save.mine[0]).name) : 'Draw your own!'}</figcaption></figure></div><aside class="cups"><h3>Stickers won</h3><div>${CUPS.map((q) => { const t = Math.min(...CLASSES.map((c) => save.trophies[cupKey(q, c)] ?? 99)); return `<span class="cup t${t > 3 ? 0 : t}">${ICON.cup}<small>${q.name.replace(/ Cup|^The /g, '')}<br>${t < 99 ? `${t}${ord(t)}` : 'to win'}</small></span>`; }).join('')}</div></aside></div></div>${hints(['A', 'Choose'])}`);
  rows(items.map((i) => ({ go: i[2] })), { back: title }); ui.querySelectorAll('[data-page]').forEach((e) => (e.onclick = () => { audio.play('ok'); G.track = +e.dataset.page; garageScreen('single'); })); $('[data-draw]', ui).onclick = () => { audio.play('ok'); drawing(save.mine[0]); };
}
/** Squared paper and a pencil: draw a loop, see it become a road, race it, keep it, send it to somebody. */
function drawing(code) {
  const link = (c) => `${location.origin}${location.pathname}?draw=${c}`, D = { code: code && course(code).def ? code : null, say: '', at: 0 };
  const tell = (d) => { const f = d.folds.map((q) => q.form), x = [f.includes('boat') && 'a lake', f.includes('plane') && 'a gap to fly over', d.ramps.length && (d.ramps.length > 1 ? 'two jumps' : 'a jump')].filter(Boolean); return `Ready to race${x.length ? `, with ${x.length > 1 ? `${x.slice(0, -1).join(', ')} and ${x.at(-1)}` : x[0]}` : ''}.`; };
  const show = (pop) => { const def = D.code && course(D.code).def, kept = D.code && save.mine.includes(D.code);
    page('draw', `<div class="sheet"><div class="pad ${pop ? 'pop' : ''}"><svg class="ink"><polyline fill="none"/></svg>${def ? thumb(def) : '<p>Draw a loop here</p>'}</div><div class="side"><h2 class="hd">${def ? def.name : 'Draw a course'}</h2><p class="blurb">${D.say || (def ? tell(def) : 'One line, any shape. It pops up as a road, with water, jumps and scenery.')}</p><nav class="list">${def ? '<button class="row go" data-row><b>Race it</b></button>' : ''}<button class="row" data-row><b>${tv || !def ? 'Surprise me' : 'Another surprise'}</b></button>${def ? `${pick('Name', def.name)}<button class="row" data-row><b>${kept ? 'Take it out of my book' : 'Keep it in my book'}</b></button><button class="row" data-row><b>Send it to someone</b></button>` : ''}</nav>${save.mine.length ? `<div class="mine">${save.mine.map((c) => `<button data-c="${c}" class="${c === D.code ? 'on' : ''}" aria-label="${nameOf(decode(c).name)}">${thumb(course(c).def ?? PAGES[0])}</button>`).join('')}</div>` : ''}</div></div>${hints(['A', 'Choose'], ['B', 'Back'])}`);
    const keep = () => { if (kept) save.mine = save.mine.filter((c) => c !== D.code); else save.mine = [D.code, ...save.mine].slice(0, 12); persist(); audio.play('item'); D.at = menu.i; show(); }, surprise = () => { D.code = doodle((Math.random() * 1e9) | 0); D.say = ''; D.at = def ? 1 : 0; audio.play('page'); show(true); }, again = (d) => { const n = decode(D.code).name, was = D.code; D.code = rename(D.code, (n + (d > 0 ? 37 : 219)) & 255); save.mine = save.mine.map((c) => (c === was ? D.code : c)); persist(); D.at = menu.i; show(); };
    const send = async () => { const url = link(D.code); try { if (navigator.share && small) await navigator.share({ title: `Mowgli Kart: ${def.name}`, text: `Race my course, ${def.name}!`, url }); else { await navigator.clipboard.writeText(url); toast('Link copied. Paste it in a message'); } } catch (e) { if (e?.name !== 'AbortError') { D.say = `Copy this link: <span class="url">${url}</span>`; D.at = menu.i; show(); } } };
    rows(def ? [{ go: () => { G.mine = def; if (!kept) { save.mine = [D.code, ...save.mine].slice(0, 12); persist(); } garageScreen('single'); } }, { go: surprise }, { change: again }, { go: keep }, { go: send }] : [{ go: surprise }], { back: () => home(), at: Math.min(D.at, def ? 4 : 0) });
    ui.querySelectorAll('[data-c]').forEach((e) => (e.onclick = () => { D.code = e.dataset.c; D.say = ''; D.at = 0; audio.play('move'); show(true); })); const pad = $('.pad', ui), line = $('polyline', pad); let pts = null;
    pad.onpointerdown = (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); pts = []; pad.classList.add('busy'); pad.onpointermove(e); }; pad.onpointermove = (e) => { if (!pts) return; const b = pad.getBoundingClientRect(), p = [e.clientX - b.left, e.clientY - b.top], q = pts.at(-1); if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 4) return; pts.push(p); line.setAttribute('points', pts.map((v) => v.map((n) => n.toFixed(0)).join()).join(' ')); };
    pad.onpointerup = pad.onpointercancel = () => { if (!pts) return; const l = pts, b = pad.getBoundingClientRect(), span = Math.max(...[0, 1].map((k) => Math.max(...l.map((p) => p[k])) - Math.min(...l.map((p) => p[k])))); pts = null; if (l.length < 12 || span < b.height * 0.25) { D.say = 'A bit bigger! Go all the way round and back to where you began.'; audio.play('dud'); return show(); } const c = encode(l, Math.floor(Math.random() * 256)), o = c ? course(c) : { why: 'Try again: one big loop.' }; D.at = 0; if (o.def) { D.code = c; D.say = ''; audio.play('page'); if (!audio.clip('n_new', { g: 0.9 })) audio.play('ok'); } else { D.say = o.why; audio.play('dud'); } show(!!o.def); }; };
  show();
}
const cupKey = (q, c) => `${q.id}-${c.id}`, cupNow = () => CUPS[G.cupN];
function how() {
  const c = small ? [['Left thumb', 'Slide anywhere on the left to steer. The kart goes by itself'], ['DRIFT', 'Tap to hop. Hold it while steering to drift, let go as the sparks change colour for a <b>perfect</b> boost'], ['ITEM', 'Use your item. Hold a banana to shield yourself'], ['GADGET', 'In a Grand Prix, tap the round picture buttons once they glow'], ['BRAKE', 'Slow down, or reverse'], ['BACK', 'Look behind. Hold it and tap ITEM to shoot backwards'], ['II', 'Pause. Tilt steering is in Settings']] : [['RT', 'Go. <b>A</b> works too'], ['LT', 'Brake and reverse'], ['RB', 'Hop. Hold it while steering to drift, let go as the sparks change colour for a <b>perfect</b> boost'], ['X', 'Use your item'], ['LB', 'Fire your gadget. <b>Y + LB</b> fires the second one'], ['Y', 'Look behind. <b>Y + X</b> shoots backwards, <b>up + X</b> lobs a banana'], ['Menu', 'Pause']];
  page('how', `<h2 class="hd">How to play</h2><div class="two"><div class="card"><h3>${small ? 'On your phone' : 'Controller'}</h3>${c.map(([b, t]) => `<p>${btn(b)}<span>${t}</span></p>`).join('')}</div><div class="card"><h3>Going faster</h3><p><i>1</i><span>${small ? 'Press DRIFT' : 'Press gas'} just before <b>GO</b> for a rocket start.</span></p><p><i>2</i><span>Drift longer: sparks turn blue, orange, then pink. Pink is the biggest boost.</span></p><p><i>3</i><span>Tap ${small ? 'DRIFT' : btn('RB')} in the air off a jump for a trick boost.</span></p><p><i>4</i><span>Sit right behind someone to catch their slipstream.</span></p><p><i>5</i><span>Each coin makes you a little faster, up to 10.</span></p><p><i>6</i><span>The page turns when the leader starts a new lap: <b>new weather, new ways across</b>.</span></p><p><i>7</i><span>As a <b>boat</b>, steer early: water is slippery. Waves push you down their fronts.</span></p><p><i>8</i><span>As a <b>plane</b>, hold ${small ? 'DRIFT' : btn('RB')} to climb and let go to glide. Aim for the gold rings.</span></p><p><i>9</i><span>Hop as a missile or banana reaches you to <b>dodge</b> it.</span></p>${tv && !isXbox ? '<p><i>10</i><span>With a TV remote: arrows steer, up drifts, OK uses items, then gadgets.</span></p>' : ''}</div><div class="card items"><h3>Items</h3>${Object.entries(ITEMS).filter(([i]) => !i.endsWith('3')).map(([i, t]) => `<p>${ICON[i]}<span><b>${t.name}</b><br>${t.note}</span></p>`).join('')}</div></div><button class="row ok" data-row><b>Got it</b></button>`); rows([{ go: () => home() }], { back: () => home() });
}
function settings(ret) {
  const qn = { auto: 'Automatic', fast: 'Smoothest', high: 'Sharpest' }, qs = Object.keys(qn); let at = 0;
  const draw = () => { page('settings', `<h2 class="hd">Settings</h2><nav class="list">${pick('Music', save.music || 'Off')}${pick('Sound', save.sfx || 'Off')}${pick('Picture', qn[save.quality], save.quality === 'auto' ? 'Lowers the detail only when needed' : '')}${pick('Screen', save.screen === 'auto' ? `${SCREENS[guess]} (automatic)` : SCREENS[save.screen], small ? 'Touch controls, lighter graphics' : tv ? 'Bigger display, works with a TV remote' : '')}${small ? pick('Steering', input.tilt ? 'Tilt the phone' : 'Left thumb') : pick('TV edge', save.safe, 'Raise this if your TV cuts off the corners')}${pick('Frame rate', save.fps ? 'Show' : 'Hide')}<button class="row" data-row><b>Done</b></button></nav>${hints(['A', 'Choose'], ['B', 'Back'])}`);
    const ch = (f) => (d) => { f(d); persist(); audio.vol(); at = menu.i; draw(); }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), done = () => ret();
    rows([{ change: ch((d) => (save.music = cl(save.music + d, 0, 10))) }, { change: ch((d) => (save.sfx = cl(save.sfx + d, 0, 10))) }, { change: ch((d) => { save.quality = view.quality = qs[mod(qs.indexOf(save.quality) + d, 3)]; }) }, { change: ch((d) => { const o = Object.keys(SCREENS), l = o.filter((k) => k !== guess), i = l.indexOf(save.screen); save.screen = l[mod(i + d, l.length)]; screenMode(); }) }, small ? { change: () => { const on = !input.tilt; input.setTilt(on).then((good) => { save.steer = input.tilt ? 'tilt' : 'thumb'; persist(); if (!good) toast('This phone did not allow tilt steering'); at = menu.i; draw(); }); } } : { change: ch((d) => { save.safe = cl(save.safe + d, 0, 8); document.documentElement.style.setProperty('--safe', save.safe + 'vmin'); if (hud.race) buildHud(); }) }, { change: ch(() => (save.fps = !save.fps)) }, { go: done }], { back: done, at }); }; draw();
}

/* ---------- garage: each player drives their own column */
function mk(dev) { const i = G.players.length, l = save.last[i] ?? {}, free = (list, k, d) => (G.players.some((p) => p[k] === d) ? mod(d + 1 + i, list.length) : d); return { dev, driver: free(DRIVERS, 'driver', l.driver ?? i), kart: l.kart ?? mod(i * 2, KARTS.length), parts: Object.fromEntries(SLOTS.map((q) => [q, partOf(q, l.parts?.[q]).id])), assist: l.assist ?? 0, step: 0, row: 0, ready: false }; }
function garageScreen(mode) { G.mode = mode; G.players.forEach((p) => { p.ready = false; p.row = 0; p.step = 0; p.pop = true; }); if (mode === 'trial') G.players = G.players.slice(0, 1); page('garage', ''); drawGarage(); audio.cast(G.players.map((p) => DRIVERS[p.driver])); audio.hello(DRIVERS[G.players[0].driver]); }
garage.onReady = () => { if (G.screen === 'garage') drawGarage(); };
const moves = (pts) => STATS.map(([, n], i) => [pts[i], n]).filter(([v]) => v).sort((a, b) => b[0] - a[0]).map(([v, n]) => `<span class="${v > 0 ? 'up' : 'dn'}">${v > 0 ? '+' : '−'}${Math.abs(v)} ${n}</span>`).join('') || '<span>No change</span>';
/** Two steps each: pick who you are (standing, with their own move and catchphrase), then build what you drive. */
function drawGarage() {
  const max = G.mode === 'trial' ? 1 : 4, step = G.players.every((p) => p.step === 1) ? 1 : 0;
  ui.innerHTML = `<h2 class="hd">${step ? 'Build your kart' : 'Choose your racer'}</h2><div class="slots n${max} ${G.players.length === 1 ? 'one' : 'more'}">${Array.from({ length: max }, (_, i) => { const p = G.players[i]; if (!p) return `<section class="slot empty"><p>Press ${btn('A')}<br>to join</p></section>`; const k = KARTS[p.kart], d = DRIVERS[p.driver], a = ASSISTS[p.assist]; garage.set(i, k, d, p.parts, !p.step);
    const head = `<header><b>P${i + 1}</b><small>${tv && p.dev === 'kb1' ? 'Remote' : deviceName(p.dev)}</small></header>`, pop = p.pop ? 'pop' : ''; p.pop = false;
    if (!p.step) return `<section class="slot who1" style="--pc:${PCOL[i]}">${head}<div class="stage"><div class="say ${pop}">${d.catch.replace(/\((.*)\)/, '<small>$1</small>')}</div></div><div class="ctl"><div class="g on name" data-p="${i}" data-r="0"><b><i class="ar">◀</i>${d.name}<i class="ar">▶</i></b></div><p class="note">${d.trait}</p><p class="chips">${moves(d.st).replace('No change', 'Good at everything')}</p><button class="rdy" data-p="${i}">${btn('A')} That’s me</button></div></section>`;
    const pts = points(k, d, p.parts), r = (j, l, v) => `<div class="g ln ${p.row === j && !p.ready ? 'on' : ''}" data-p="${i}" data-r="${j}"><small>${l}</small><b><i class="ar">◀</i><span>${v}</span><i class="ar">▶</i></b></div>`, slot = SLOTS[p.row - 1], part = slot && partOf(slot, p.parts[slot]);
    return `<section class="slot ${p.ready ? 'ready' : ''}" style="--pc:${PCOL[i]}">${head}<div class="stage"></div><div class="ctl">${r(0, 'Kart', k.name)}${SLOTS.map((q, j) => r(j + 1, PARTS[q].name, partOf(q, p.parts[q]).name)).join('')}${r(4, 'Help', a.name)}<div class="stats">${STATS.map(([, n], j) => `<span>${n}</span><i class="bar"><u style="width:${(100 * Math.max(1, Math.min(24, pts[j]))) / 24}%"></u></i><em>${pts[j]}</em>`).join('')}<span class="sum">Always ${TOTAL} points</span></div><p class="note">${p.ready ? 'Ready to race' : p.row === 4 ? a.note : part ? `${part.note}</p><p class="chips">${moves(part.pts)}` : 'Every kart has the same points, spent differently'}</p><button class="rdy" data-p="${i}">${p.ready ? 'Ready!' : `${btn('A')} Ready`}</button></div></section>`; }).join('')}</div>${hints(['A', step ? 'Ready' : 'Next'], ['B', 'Back'])}`;
  ui.querySelectorAll('.g').forEach((e) => (e.onclick = (ev) => { const p = G.players[+e.dataset.p], b = e.getBoundingClientRect(); if (p.ready) return; p.row = +e.dataset.r; tweak(p, ev.clientX < b.left + b.width / 2 ? -1 : 1); })); ui.querySelectorAll('.rdy').forEach((e) => (e.onclick = () => garageKey({ dev: G.players[+e.dataset.p].dev, name: 'ok' })));
}
function tweak(p, d) {
  if (!p.step) { let n = p.driver; do n = mod(n + d, DRIVERS.length); while (G.players.some((q) => q !== p && q.driver === n)); p.driver = n; p.pop = true; setTimeout(() => audio.hello(DRIVERS[p.driver]), 0); }
  else if (p.row === 0) p.kart = mod(p.kart + d, KARTS.length); else if (p.row === 4) p.assist = mod(p.assist + d, ASSISTS.length); else { const q = SLOTS[p.row - 1], l = PARTS[q].list; p.parts = { ...p.parts, [q]: l[mod(l.findIndex((x) => x.id === p.parts[q]) + d, l.length)].id }; }
  audio.play('move'); drawGarage();
}
function garageKey(e) {
  let p = G.players.find((q) => q.dev === e.dev); if (e.dev === 'kb') p = G.players[0];
  if (!p) { if ((e.name === 'ok' || e.name === 'menu') && G.mode !== 'trial' && G.players.length < 4) { G.players.push(mk(e.dev)); audio.play('ok'); drawGarage(); } return; }
  if (e.name === 'back') { audio.play('back'); if (p.ready) p.ready = false; else if (p.step) { p.step = 0; p.pop = true; } else if (G.players.length > 1 && p !== G.players[0]) G.players.splice(G.players.indexOf(p), 1); else return home(); return drawGarage(); }
  if (p.ready && e.name !== 'ok') return; if (!p.step && ['ok', 'menu'].includes(e.name)) { p.step = 1; p.row = 0; audio.play('ok'); return drawGarage(); } if (!p.step && (e.name === 'up' || e.name === 'down')) return tweak(p, e.name === 'up' ? -1 : 1);
  if (e.name === 'up' || e.name === 'down') { p.row = mod(p.row + (e.name === 'up' ? -1 : 1), 5); audio.play('move'); drawGarage(); } else if (e.name === 'left' || e.name === 'right') tweak(p, e.name === 'left' ? -1 : 1);
  else if (e.name === 'ok' || e.name === 'menu') { p.ready = true; audio.play('ok'); drawGarage(); if (G.players.every((q) => q.ready)) { G.players.forEach((q, i) => (save.last[i] = { driver: q.driver, kart: q.kart, parts: q.parts, assist: q.assist })); persist(); setTimeout(() => G.screen === 'garage' && G.players.every((q) => q.ready) && courses(), 420); } }
}
const pageNow = () => G.mine ?? PAGES[G.track];
function courses() {
  const cup = G.mode === 'cup'; let at = G.mine && !cup ? undefined : 0;
  const draw = () => { const def = pageNow(), c = CLASSES[G.cls], b = save.best[def.id + c.id], q = cupNow();
    const cards = cup ? q.races.map((e, i) => { const d = PAGES[e.page]; return `<figure class="polaroid tilt${i % 3}">${scenes(d, (e.order ?? [0, 1, 2])[0], e.mirror)}<figcaption>${i + 1}. ${e.name}</figcaption></figure>`; }).join('') : def.chapters.map((h, i) => `<figure class="polaroid tilt${i % 3}">${scenes(def, i, G.mirror)}<figcaption><small>Lap ${i + 1}</small>${h.name}</figcaption></figure>`).join('');
    page('courses', `<div class="sheet"><h2 class="hd">${cup ? q.name : def.name}</h2><p class="blurb">${cup ? `${q.note}. Most points wins the sticker.` : def.blurb}${!cup && b ? ` <b>Best ${fmt(b)}</b>` : ''}</p><div class="pages p${cup ? q.races.length : 3}">${cards}</div><nav class="list">${cup ? pick('Cup', q.name) : !G.mine ? pick('Page', def.name) : ''}${pick('Speed', c.name, c.note)}${cup ? '' : pick('Mirror', G.mirror ? 'On' : 'Off', G.mirror ? 'Every bend goes the other way' : '')}${cup ? pick('Upgrades', save.upgrades ? 'On' : 'Off', save.upgrades ? 'Pick a gadget after every race' : 'Just the racing') : ''}<button class="row go" data-row><b>Start racing</b></button></nav></div>${hints(['A', 'Choose'], ['B', 'Back'])}`);
    const re = (f) => (d) => { f(d); at = menu.i; draw(); }, go = () => { if (cup) G.cup = { i: 0, pts: new Map(), grid: null, up: save.upgrades, gear: new Map() }; audio.play('page'); loadRace(); };
    const l = [...(!G.mine || cup ? [{ change: re((d) => (cup ? (G.cupN = mod(G.cupN + d, CUPS.length)) : (G.track = mod(G.track + d, PAGES.length)))), go: () => focus(menu.list.length - 1) }] : []), { change: re((d) => (G.cls = mod(G.cls + d, 3))), go: () => focus(menu.list.length - 1) }, ...(cup ? [{ change: re(() => { save.upgrades = !save.upgrades; persist(); }) }] : [{ change: re(() => (G.mirror = !G.mirror)) }]), { go }]; rows(l, { back: () => (G.mode === 'watch' ? home() : garageScreen(G.mode)), at: at ?? l.length - 1 }); }; draw();
}

/* ---------- racing */
function aiGrid(humans) { const usedD = new Set(humans.map((h) => h.driver.id)), usedK = new Set(humans.map((h) => h.kart.id)), sh = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((v) => v[1]), ds = sh(DRIVERS.filter((d) => !usedD.has(d.id))), ks = [...sh(KARTS.filter((k) => !usedK.has(k.id))), ...sh(KARTS)]; return [...ds.slice(0, 10 - humans.length).map((driver, i) => ({ kart: ks[i], driver, human: -1, parts: randomParts() })), ...humans]; }
function startSim(race, follow) { audio.duck(false); G.race = race; G.acc = 0; G.paused = false; G.attract = view.attract = view.paused = false; view.load(race, follow); G.ghost = null; }
/** What is being raced: a page, perhaps mirrored or with its chapters in another order. */
const story = () => (G.mode === 'cup' ? { ...cupNow().races[G.cup.i], def: PAGES[cupNow().races[G.cup.i].page] } : { def: pageNow(), mirror: G.mirror });
function loadRace() {
  const { def, order, mirror, name } = story(), first = (order ?? [0])[0]; goFull(); page('loading', `<div class="ld" style="background:${skies(def, first)}"><div class="plate">${thumb(def, mirror)}<div><p>${name ? `Race ${G.cup.i + 1}: ${name}` : 'A story in three laps'}</p><h2>${def.name}</h2><p class="bl">${def.blurb}</p></div></div></div>`); hud.clear(); audio.song(-1); if (audio.c) { for (const m of def.music) audio.load(m); audio.cast(G.players.map((p) => DRIVERS[p.driver])); } audio.engines([]);
  setTimeout(() => {
    const watch = G.mode === 'watch', humans = watch ? [] : G.players.map((p, i) => ({ kart: KARTS[p.kart], driver: DRIVERS[p.driver], parts: p.parts, human: i, assist: ASSISTS[p.assist].id })); let entries = G.mode === 'trial' ? humans : G.cup?.grid && G.mode === 'cup' ? G.cup.grid : aiGrid(humans); if (G.mode === 'cup') { G.cup.grid = entries; if (G.cup.up) entries = entries.map((e) => ({ ...e, gear: G.cup.gear.get(e.driver.id) ?? [] })); } else if (TEST) entries = entries.map((e) => ({ ...e, gear: TEST }));
    input.geared = new Set(G.players.filter((p, i) => entries.find((e) => e.human === i)?.gear?.length).map((p) => p.dev));
    const race = new Race({ def, cls: CLASSES[G.cls], entries, mode: G.mode === 'trial' ? 'trial' : 'race', mirror: !!mirror, order, seed: (Math.random() * 1e9) | 0, laps: +Q.get('laps') || undefined }), follow = watch ? [race.karts[0].id] : G.players.map((_, i) => race.karts.find((k) => k.human === i).id); if (watch) race.patience = 14; G.auto = true; G.cut = 0; startSim(race, follow);
    if (G.mode === 'trial') { G.rec = []; const g = save.ghosts[ghostKey()]; if (g) { G.ghost = g; view.addGhost(KARTS.find((k) => k.id === g.kart), DRIVERS.find((d) => d.id === g.driver), g.parts); } }
    racePage(); buildHud(); if (watch) return; if (G.players.some((p) => p.dev === 'touch')) input.enableTouch(document.body, () => pause()); if (small && innerHeight > innerWidth) toast('Turn your phone sideways for a bigger view'); document.body.classList.toggle('touching', G.players.some((p) => p.dev === 'touch')); { const n = Math.max(0, ...G.players.map((p, i) => (p.dev === 'touch' ? race.karts.find((k) => k.human === i).gear.length : 0))); document.body.classList.toggle('gear1', n === 1); document.body.classList.toggle('gear2', n === 2); } G.players.forEach((p, i) => ASSISTS[p.assist].id === 'little' || hud.say(follow[i], p.dev === 'touch' ? 'Slide your left thumb to steer' : tv && p.dev === 'kb1' ? 'Arrows steer · Up drifts · OK uses items' : p.dev === 'kb1' ? 'Up go · right Shift drift · Enter item' : p.dev.startsWith('kb') ? 'W go · Space drift · E item' : `${btn('RT')} go&ensp;${btn('RB')} drift&ensp;${btn('X')} item`, 3000));
  }, 60);
}
const ghostKey = () => pageNow().id + CLASSES[G.cls].id + (G.mirror ? 'm' : '');
function buildHud() { if (!G.race || G.attract) return; hud.build(G.race, view.cams.map((c) => c.id), view.rects(view.cams.length), save.safe); }
addEventListener('resize', () => buildHud());
/* Watch a Race: the camera follows the best fight by itself until someone picks a racer */
const TEST = Q.get('gear')?.split(',').map((g) => ({ id: g.replace(/\d/, ''), lv: +(g.match(/\d/)?.[0] ?? 1) })).filter((g) => GADGETS[g.id]); // ?gear=hook,oil2 for trying gadgets in a single race. ?parts=donut,kettle,duck puts parts on your kart
const FIT = Q.get('parts')?.split(',');
hud.keys = (h, j) => { const p = G.players[h]; if (!p || p.dev === 'touch') return ''; if (ASSISTS[p.assist].id === 'little') return ''; if (p.dev.startsWith('kb')) return input.remote && p.dev === 'kb1' ? 'OK' : [['R', 'F'], ['.', ',']][+p.dev[2]][j]; return j ? 'Y+LB' : 'LB'; };
function racePage() { page('race', G.mode === 'watch' && !G.attract ? `<div class="watch"><button data-w="-1">◀</button><b>${G.race.karts[view.cams[0].id].driver.name}</b><button data-w="1">▶</button><button data-w="0">${G.auto ? 'Auto camera' : small ? 'Auto camera' : `${btn('A')} Auto camera`}</button><button data-w="m">${small ? 'II' : btn('Menu')}</button></div>` : ''); ui.querySelectorAll('[data-w]').forEach((e) => (e.onclick = () => (e.dataset.w === 'm' ? pause() : watchKey(+e.dataset.w)))); }
function watchKart(k) { if (k.id !== view.cams[0].id) { view.look(k.id); buildHud(); } racePage(); }
function watchKey(d) { audio.play('move'); G.auto = !d; if (!d) { G.cut = 0; return racePage(); } const l = [...G.race.karts].sort((a, b) => a.rank - b.rank), i = l.findIndex((k) => k.id === view.cams[0].id); watchKart(l[mod(i + d, l.length)]); }
function direct(now) {
  const l = [...G.race.karts].sort((a, b) => a.rank - b.rank); if (!G.auto || now < G.cut || G.race.state !== 'race') return; G.cut = now + 7000 + Math.random() * 4000; const lead = l[0], left = G.race.laps * G.race.track.length - lead.prog; if (left < 260) { G.cut = now + 15000; return watchKart(lead); }
  let best = lead, top = -1; for (let i = 1; i < l.length; i++) { const v = (l[i].id === view.cams[0].id ? 0.3 : 1) * (12 / (6 + l[i - 1].prog - l[i].prog)) * (1.4 - i * 0.07) * (0.6 + Math.random()); if (v > top) { top = v; best = l[i]; } } watchKart(best);
}
function pause(why) {
  if (G.screen !== 'race' || !G.race || G.race.state === 'over') return; G.paused = view.paused = true; audio.engines([]); audio.duck(true); const back = () => { racePage(); G.paused = view.paused = false; audio.duck(false); last = performance.now(); };
  const l = [[G.mode === 'watch' ? 'Keep watching' : 'Keep racing', back], ['Restart', loadRace], ['Settings', () => settings(() => pause())], ['Quit to menu', () => { G.race = null; home(); }]]; const at = 0; page('pause', `<div class="panel"><h2>${why ?? 'Paused'}</h2><nav class="list">${l.map((x) => `<button class="row" data-row><b>${x[0]}</b></button>`).join('')}</nav></div>`); G.screen = 'pause'; rows(l.map((x) => ({ go: x[1] })), { back, at });
}
function events(race) {
  for (const e of race.events) {
    view.onEvent(e); const k = e.k, me = k && !G.attract && (k.human >= 0 || (G.mode === 'watch' && k.id === view.cams[0].id)), dev = me && G.players[k.human]?.dev; if (G.attract) continue;
    if (e.type === 'count') { hud.count(e.n); if (!audio.announce(e.n)) audio.play('count'); } else if (e.type === 'go') { hud.count('GO!'); audio.announce('go'); audio.play('go'); audio.song(race.track.def.music[race.track.chapter]); setTimeout(() => G.race === race && chapter(race), 900); }
    if (e.type === 'chapter') { audio.play('page'); audio.song(race.track.def.music[e.chapter], 1 + 0.03 * e.page); setTimeout(() => G.race === race && chapter(race), 700); }
    if (e.type === 'jet' || e.type === 'train') { const d = Math.min(...view.cams.map((c) => { const q = race.karts[c.id], g = race.track.delta(q.ms, e.s); return g < -15 ? 999 : Math.abs(g); })); if (d < (e.type === 'jet' ? 45 : 130)) audio.play(e.type, {}, Math.max(0.25, 1 - d / 140)); continue; }
    if (e.by?.human >= 0 && e.by !== k) { const n = k.driver.name; if (e.type === 'grab') hud.say(e.by.id, `Gotcha, ${n}!`, 1000); if (e.type === 'oiled') hud.say(e.by.id, `${n} slipped!`, 1000); if (e.type === 'grab' || e.type === 'oiled') audio.shout(e.by.driver, 'gotcha', 0.6); }
    if (e.type === 'use' && (me || e.item === 'roar')) audio.play(e.item.replace('3', ''), e); else if (me && !['use', 'jump', 'drift', 'finish', 'lap', 'roared'].includes(e.type)) audio.play(e.type, e);
    if (e.type === 'spin' && e.by?.human >= 0 && e.by !== k) audio.shout(e.by.driver, 'gotcha');
    if (!me) continue; const R = { spin: [1, 0.8, 380], wall: [0.6, 0.3, 140], bump: [0.4, 0.3, 90], land: [0.35, 0.2, 90], grab: [0.8, 0.6, 500], oiled: [0.7, 0.5, 450], reflect: [0.4, 0.8, 200], gadget: [0.2, 0.6, 140], ready: [0, 0.4, 90], robbed: [0.4, 0.4, 200], bounce: [0.5, 0.5, 130], warp: [0.3, 0.8, 260], ring: [0.1, 0.6, 120], mini: [0.2, 0.7, 220], pad: [0.2, 0.7, 260], tier: [0, 0.35, 70], roared: [0.8, 0.8, 500], launch: [0.3, 0.8, 350] }[e.type]; if (R && dev) input.rumble(dev, ...R);
    if (e.type === 'lap') { const fin = e.lap === race.laps; if (k.rank > 1 || race.mode !== 'race') hud.say(k.id, fin ? 'Final lap!' : `Lap ${e.lap}`); audio.play(fin ? 'final' : 'lap'); }
    if (e.type === 'fold') { if (e.form === 'boat') audio.play('splash'); if (e.form === 'plane' && !told(k, 'plane')) hud.say(k.id, k.assist === 'little' ? 'You are a paper plane!' : `Hold ${G.players[k.human]?.dev === 'touch' ? 'DRIFT' : tv && dev === 'kb1' ? '▲' : dev?.startsWith('kb') ? 'Space' : btn('RB')} to climb`, 2200); else if (e.form === 'boat' && !told(k, 'boat')) hud.say(k.id, 'You are a paper boat!', 1500); }
    if (e.type === 'grab') hud.say(k.id, `${e.by.driver.name} grabbed you!`, 1100); if (e.type === 'oiled') hud.say(k.id, 'Oil!', 900); if (e.type === 'reflect') hud.say(k.id, 'Bounced back!', 1000); if (e.type === 'robbed') hud.say(k.id, `${e.by.driver.name} took your ${e.item ? ITEMS[e.item].name : 'coins'}!`, 1200); if (e.type === 'gadget' && e.item) hud.say(k.id, `Got ${e.tgt.driver.name}’s ${ITEMS[e.item].name}!`, 1200); if (e.type === 'dud' && e.why) hud.say(k.id, 'Nobody in reach', 700);
    if (e.type === 'warp') hud.say(k.id, 'Portal!', 900); if (e.type === 'dodge') hud.say(k.id, 'Dodged!', 900); if (e.type === 'block') hud.say(k.id, 'Blocked!', 900); if (e.perfect) hud.say(k.id, 'Perfect!', 800); if (e.type === 'side') hud.say(k.id, { bridge: 'Over the bridge!', sky: 'Follow the crane!', gondola: 'Up the gondola line!', stage: 'Backstage!', plan: 'The first plan!', pen: 'The new road!', coaster: 'The big coaster!', paint: 'The painted road!' }[k.path.def.sign] ?? (e.kind === 'short' ? 'Shortcut!' : 'Side road!'), 900); if (e.type === 'launch') hud.say(k.id, 'Rocket start!'); if (e.type === 'stall') hud.say(k.id, 'Too early!'); if (e.type === 'roared') hud.say(k.id, 'ROAR!'); if (e.type === 'finish') { hud.say(k.id, race.mode === 'trial' ? 'Finish!' : `${e.rank}${ord(e.rank)} place!`, 6000); audio.play(e.rank <= 3 ? 'win' : 'lose'); audio.play('cheer'); audio.announce(e.rank === 1 ? 'win' : 'great'); if (e.rank <= 3) setTimeout(() => audio.shout(k.driver, 'didit'), 1300); }
    const line = { launch: ['woohoo', 1], mini: ['woohoo', e.tier === 3 ? 0.8 : 0.15], trick: ['yeah', 0.6], bounce: ['woohoo', 0.4], warp: ['yeah', 0.6], spin: ['ohno', 0.9], oiled: ['ohno', 0.7], grab: ['whoa', 0.7], robbed: ['ohno', 0.5], jump: ['whoa', 0.35], roared: ['whoa', 0.8] }[e.type]; if (line) audio.shout(k.driver, ...line);
    if (e.type === 'item' && e.item) hud.say(k.id, ITEMS[e.item].name, 900);
  }
  race.events.length = 0;
}
/** Announce the chapter on a ribbon, in the storyteller's voice. */
function chapter(race) { if (G.attract || G.screen !== 'race') return; const T = race.track, c = T.chapters[T.chapter]; if (!c?.name) return; hud.chapter(race.page + 1, c.name, c.line); if (!audio.clip('n_' + c.id, { g: 0.95 }) && race.page === race.laps - 1) audio.announce('final'); if (c.id === 'night' && T.def.id === 'harbour') setTimeout(() => { if (G.race === race && T.chapter === 2) { audio.clip('crane', { g: 0.7 }); } }, 2700); }
const told = (k, what) => { const s = (G.told ??= {}); return s[k.human + what] || !(s[k.human + what] = 1); };
view.onThunder = () => { if (!G.attract && G.screen === 'race') audio.clip('thunder', { g: 0.55 }); };
function results() {
  const r = G.race, cup = G.mode === 'cup', order = [...r.finishers].sort((a, b) => a.rank - b.rank), key = r.track.def.id + r.cls.id; let rec = false; audio.engines([]);
  for (const k of order) if (k.human >= 0 && !story().mirror && !story().order && (!save.best[key] || k.finish < save.best[key]) && r.laps === r.track.def.laps) { save.best[key] = k.finish; rec = true; }
  if (G.mode === 'trial') { const k = r.karts[0], old = save.ghosts[ghostKey()]; if (!old || k.finish < old.t) save.ghosts[ghostKey()] = { t: k.finish, kart: k.kart.id, driver: k.driver.id, parts: k.parts, p: G.rec }; persist(); page('results', `<div class="panel"><h2>${rec ? 'New best!' : 'Finished'}</h2><p class="huge">${fmt(k.finish)}</p><p class="laps">${k.lapTimes.map((t, i) => `<span>Lap ${i + 1}<b>${fmt(t)}</b></span>`).join('')}</p>${old ? `<p>Ghost to beat was ${fmt(old.t)}</p>` : ''}<nav class="list"><button class="row" data-row><b>Go again</b></button><button class="row" data-row><b>Change course</b></button><button class="row" data-row><b>Main menu</b></button></nav></div>`); return rows([{ go: loadRace }, { go: courses }, { go: () => home() }]); }
  const tbl = (l, f) => `<ol class="tbl">${l.map((k, i) => `<li class="${k.human >= 0 ? 'me' : ''}" style="--pc:${PCOL[k.human] ?? 'transparent'};--i:${i}"><em>${i + 1}</em><i style="background:${k.driver.helmet}"></i><b>${k.driver.name}</b><small>${k.kart.name}</small>${f(k, i)}</li>`).join('')}</ol>`; persist();
  if (cup) order.forEach((k, i) => G.cup.pts.set(k.driver.id, (G.cup.pts.get(k.driver.id) ?? 0) + POINTS[i]));
  page('results', `<div class="panel wide"><h2>${story().name ?? r.track.def.name}${rec ? ' <span class="rec">New best time</span>' : ''}</h2>${tbl(order, (k, i) => `<span>${fmt(k.finish)}</span>${cup ? `<u>+${POINTS[i]}</u>` : ''}`)}<nav class="list line"><button class="row" data-row><b>${cup ? 'Standings' : 'Go again'}</b></button>${cup ? '' : '<button class="row" data-row><b>Change course</b></button><button class="row" data-row><b>Main menu</b></button>'}</nav></div>`); rows(cup ? [{ go: () => standings(tbl, order) }] : [{ go: loadRace }, { go: courses }, { go: () => home() }]); menu.across = true;
}
function standings(tbl, order) {
  const c = G.cup, l = [...order].sort((a, b) => c.pts.get(b.driver.id) - c.pts.get(a.driver.id)), ts = cupNow().races, end = c.i === ts.length - 1; c.grid = l.map(({ kart, driver, parts, human, assist }) => ({ kart, driver, parts, human, assist }));
  if (end) { const best = l.findIndex((k) => k.human >= 0) + 1, id = cupKey(cupNow(), CLASSES[G.cls]); if (!save.trophies[id] || best < save.trophies[id]) save.trophies[id] = best; persist(); audio.play(best <= 3 ? 'win' : 'lose'); }
  page('results', `<div class="panel wide ${end ? 'final' : ''}"><h2>${end ? `${ICON.cup}${l[0].driver.name} wins the ${cupNow().name}!` : `After race ${c.i + 1} of ${ts.length}`}</h2>${tbl(l, (k) => `<u>${c.pts.get(k.driver.id)} pts</u>`)}<nav class="list line"><button class="row" data-row><b>${end ? 'Main menu' : `Next: ${ts[c.i + 1].name}`}</b></button></nav></div>`); rows([{ go: () => (end ? home() : c.up ? upgrades() : (c.i++, loadRace())) }]); menu.across = true;
}

/* ---------- upgrades: after each Grand Prix race everyone picks a gadget at the same time, each with their own marker */
function upgrades() {
  const c = G.cup, humans = new Set(G.players.map((p) => DRIVERS[p.driver].id)); if (c.given !== c.i) { c.given = c.i; for (const e of c.grid) if (!humans.has(e.driver.id)) c.gear.set(e.driver.id, addGear(c.gear.get(e.driver.id) ?? [], autoPick(c.gear.get(e.driver.id) ?? []))); } // the rivals choose too
  G.up = G.players.map((p, i) => ({ at: i % GADGET_IDS.length, done: false, own: c.gear.get(DRIVERS[p.driver].id) ?? [] })); page('upgrade', ''); drawUp();
}
function drawUp() {
  const c = G.cup, U = G.up, one = U.length === 1, say = (u) => { const id = GADGET_IDS[u.at], g = GADGETS[id], p = preview(u.own, id), t = `Charges in ${Math.round(g.cd[p.lv - 1])} s`; return { new: `<b>New: ${g.name}</b>${t}`, up: `<b>${g.name} level ${p.lv}</b>${g.up}. ${t}`, max: `<b>${g.name} is at the top level</b>Keep what you have`, swap: `<b>Swap ${p.out && GADGETS[p.out].name} for ${g.name}</b>Keeps level ${p.lv}. ${t}` }[p.kind]; };
  ui.innerHTML = `<h2 class="hd">Pick an upgrade</h2><div class="gads ${one ? '' : 'multi'}">${GADGET_IDS.map((id, i) => { const g = GADGETS[id], here = U.map((u, n) => [u, n]).filter(([u]) => u.at === i), own = one && U[0].own.find((o) => o.id === id); return `<button class="gad ${here.length ? 'on' : ''}" data-g="${i}" style="--pc:${here.length ? PCOL[here[0][1]] : 'transparent'}"><small>${g.job}</small><div class="pic">${ICON[id]}</div><b>${g.name}</b><p>${g.note}</p>${own ? pips(own.lv) : ''}<div class="mk">${one ? '' : here.map(([u, n]) => `<i style="--pc:${PCOL[n]}" class="${u.done ? 'ok' : ''}">P${n + 1}</i>`).join('')}</div></button>`; }).join('')}</div><div class="bags">${U.map((u, n) => `<section class="bag ${u.done ? 'done' : ''}" style="--pc:${PCOL[n]}">${one ? '' : `<em>P${n + 1}</em>`}<div class="own">${[0, 1].map((j) => (u.own[j] ? `<span>${ICON[u.own[j].id]}${pips(u.own[j].lv)}</span>` : '<span class="nil"></span>')).join('')}</div><p>${u.done ? '<b>Ready!</b>' : say(u)}</p><button class="take" data-n="${n}">${u.done ? 'Ready!' : one ? 'Take it' : btn('A')}</button></section>`).join('')}</div><p class="blurb">Next: ${cupNow().races[c.i + 1].name}. Gadgets recharge by themselves while you race, and you can carry two.</p>`.replace(one ? '' : / Gadgets re.*two\./, '');
  ui.querySelectorAll('.gad').forEach((e) => (e.onclick = () => { const u = U.find((q) => !q.done); if (!u) return; u.at = +e.dataset.g; audio.play('move'); drawUp(); })); ui.querySelectorAll('.take').forEach((e) => (e.onclick = () => upKey({ dev: G.players[+e.dataset.n].dev, name: 'ok' })));
}
function upKey(e) {
  const n = e.dev === 'kb' ? 0 : G.players.findIndex((p) => p.dev === e.dev), u = G.up[n < 0 && G.up.length === 1 ? 0 : n], N = GADGET_IDS.length; if (!u || G.up.gone) return; const d = { left: -1, up: -1, right: 1, down: 1 }[e.name];
  if (d && !u.done) { u.at = mod(u.at + d, N); audio.play('move'); drawUp(); } else if (e.name === 'back' && u.done) { u.done = false; audio.play('back'); drawUp(); } else if ((e.name === 'ok' || e.name === 'menu') && !u.done) { u.done = true; audio.play('item'); drawUp(); }
  if (G.up.every((q) => q.done)) setTimeout(() => { if (G.screen !== 'upgrade' || G.up.gone || !G.up.every((q) => q.done)) return; G.up.gone = true; const c = G.cup; G.players.forEach((p, i) => c.gear.set(DRIVERS[p.driver].id, addGear(G.up[i].own, GADGET_IDS[G.up[i].at]))); c.i++; loadRace(); }, 700);
}

/* ---------- main loop */
let last = performance.now();
function handle(e) {
  if (e.name === 'gone') { if (G.screen === 'race' && G.players.some((p) => p.dev === e.dev)) pause('Controller disconnected'); return; }
  if (G.screen === 'title') { if (['ok', 'menu', 'x'].includes(e.name)) { audio.wake(); open(e.dev === 'kb' ? 'kb1' : e.dev); } }
  else if (G.screen === 'garage') garageKey(e); else if (G.screen === 'upgrade') upKey(e); else if (G.screen === 'race') { if (e.name === 'menu' || (e.dev === 'kb' && e.name === 'back')) pause(); else if (G.mode === 'watch' && G.race?.state !== 'over') { const d = { left: -1, right: 1, ok: 0 }[e.name]; if (d !== undefined) watchKey(d); } }
  else { if (menu?.across) e = { ...e, name: { left: 'up', right: 'down' }[e.name] ?? e.name }; if (e.name === 'menu') e = { ...e, name: G.screen === 'pause' ? 'back' : 'ok' }; navigate(e); }
}
// frame-rate readout: average, worst frame, script time, picture scale and drawing load over the last second
const fm = { n: 0, t: 0, worst: 0, cpu: 0 }, fel = document.createElement('div'); fel.id = 'fps'; document.body.append(fel);
function meter(ms, cpu) {
  const on = save.fps || Q.has('fps'); fel.hidden = !on; if (!on) return; fm.n++; fm.t += ms; fm.cpu += cpu; fm.worst = Math.max(fm.worst, ms); if (fm.t < 1000) return;
  const i = view.r.info.render; fel.textContent = `${Math.round((fm.n * 1000) / fm.t)} fps · worst ${fm.worst.toFixed(0)} ms · script ${(fm.cpu / fm.n).toFixed(1)} ms · ${Math.round(view.W * view.pr)}×${Math.round(view.H * view.pr)} · ${i.calls} draws · ${(i.triangles / 1e6).toFixed(2)}M tris${save.crashes ? ` · restarts ${save.crashes} (${save.crashAt})` : ''}`; fm.n = fm.t = fm.cpu = fm.worst = 0;
}
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last, dt = Math.min(0.1, ms / 1000); last = now; for (const e of input.poll(now)) handle(e);
  const race = G.race; if (race && !G.paused && !view.lost) {
    G.acc = Math.min(G.acc + dt, 0.1);
    while (G.acc >= STEP) { G.acc -= STEP; view.snapshot(); const ins = G.attract ? [] : G.players.map((p) => { const o = input.read(p.dev, ASSISTS[p.assist].id === 'little'); if (Q.has('auto')) { o.gas = 1; } return o; }); race.karts.forEach((k) => { if (k.human >= 0) k.lookBack = !!ins[k.human]?.look; });
      if (Q.has('auto') && !G.attract) race.karts.forEach((k) => { if (k.human >= 0 && !k._was) { k._was = 1; k.assist = 'little'; } });
      const was = race.state; race.step(ins); events(race); if (G.mode === 'trial' && !G.attract && race.state === 'race') { const n = Math.round(race.time / STEP), k = race.karts[0]; if (n % 6 === 0 && !k.done) G.rec.push([+k.x.toFixed(1), +k.y.toFixed(1), +k.z.toFixed(1), +k.a.toFixed(2)]); if (G.ghost) view.moveGhost(G.ghost.p, race.time / (STEP * 6)); } if (race.state === 'over' && was !== 'over' && !G.attract) { G.overAt = now; } }
    if (race.state === 'over' && G.screen === 'race' && now - G.overAt > 900) results();
    if (G.mode === 'watch' && !G.attract && G.screen === 'race') direct(now); if (!G.attract) { hud.update(now); audio.engines(G.screen === 'race' ? view.cams.map((c) => { const k = race.karts[c.id]; return { v: Math.abs(k.v) / race.cls.speed, gas: k.in.gas > 0.1, drift: !!k.drift, off: k.off }; }) : []); }
  }
  view.over = G.screen === 'garage' ? () => garage.draw([...ui.querySelectorAll('.slot')].map((s) => { const b = $('.stage', s)?.getBoundingClientRect(); return b && { x: b.left, y: b.top, w: b.width, h: b.height }; }), dt) : null;
  if (G.screen === 'race' && !G.paused) view.govern(ms); // before drawing: changing the size wipes the picture
  if (race) view.render(G.paused ? 1 : G.acc / STEP, G.paused ? 0 : dt);
  meter(ms, performance.now() - now);
}

/* ---------- graphics restarts: hold the race, wait for the chip to come back, and reload into the same race if it doesn't */
const KEEP = 'mk-resume', store = { get() { try { return JSON.parse(sessionStorage.getItem(KEEP)); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem(KEEP, JSON.stringify(v)) : sessionStorage.removeItem(KEEP); } catch { /* private window */ } } };
const cover = document.createElement('div'); cover.id = 'cover'; cover.hidden = true; document.body.append(cover); let lostAt = 0;
view.onLost = () => {
  lostAt = Date.now(); save.crashes = (save.crashes ?? 0) + 1; save.crashAt = `${G.race?.track.def.id ?? '-'} ${G.screen} ${G.race ? G.race.time.toFixed(0) : 0}s`; persist(); audio.engines([]); audio.duck(true); cover.innerHTML = '<h2>One moment…</h2><p>The picture is restarting. Your race is waiting.</p>'; cover.hidden = false;
  setTimeout(() => view.lost && reopen(), 3500);
};
view.onBack = (ok) => { if (!ok) return reopen(); cover.hidden = true; last = performance.now(); if (G.screen === 'race') pause('Picture restarted'); else if (G.screen !== 'pause') audio.duck(false); };
function reopen() {
  const n = (store.get()?.n ?? 0) + 1, racing = G.race && !G.attract && ['race', 'pause', 'loading', 'results'].includes(G.screen);
  store.set({ n, at: Date.now(), go: racing && n < 3, mode: G.mode, track: G.track, mine: G.mine?.code, cls: G.cls, mirror: G.mirror, cupN: G.cupN, players: G.players, cup: G.cup && { i: G.cup.i, pts: [...G.cup.pts], up: G.cup.up, given: G.cup.given, gear: [...G.cup.gear], grid: G.cup.grid?.map((k) => [k.kart.id, k.driver.id, k.human, k.assist, k.parts]) } });
  if (n > 3) { cover.innerHTML = '<h2>The picture keeps stopping</h2><p>Close the other browser tabs, or restart Edge, then open the game again.</p>'; store.set(null); return; }
  location.reload();
}
cover.innerHTML = '<h2>Getting the karts ready…</h2>'; cover.hidden = false; try { await loadModels(); cover.hidden = true; } catch { cover.innerHTML = '<h2>The karts did not load</h2><p>Check the connection, then reload the page.</p>'; await new Promise(() => {}); }
const kept = store.get(), back = kept && Date.now() - kept.at < 60000 ? kept : null; if (!back) store.set(null); else { view.lighter(); store.set({ n: back.n, at: back.at }); setTimeout(() => store.set(null), 60000); } // resume once; keep the count for a minute in case it happens again
if (back?.go) {
  Object.assign(G, { mode: back.mode, track: back.track, mine: back.mine ? course(back.mine).def ?? null : null, cls: back.cls, mirror: back.mirror, cupN: back.cupN ?? 0, players: back.players }); if (back.cup) G.cup = { i: back.cup.i, pts: new Map(back.cup.pts), up: back.cup.up, given: back.cup.given, gear: new Map(back.cup.gear), grid: back.cup.grid?.map(([k, d, human, assist, parts]) => ({ parts, kart: KARTS.find((q) => q.id === k), driver: DRIVERS.find((q) => q.id === d), human, assist })) ?? null };
  loadRace(); toast('Picture restarted. Here is your race again.');
} else if (Q.has('track')) { G.track = Math.max(0, PAGES.indexOf(pageById(Q.get('track')))); G.mode = Q.get('mode') ?? 'single'; G.cls = +(Q.get('cls') ?? 1); G.mirror = Q.has('mirror'); for (let i = 0; i < +(Q.get('players') ?? 1); i++) G.players.push({ ...mk(small && !i ? 'touch' : ['kb0', 'kb1', 'pad0', 'pad1'][i]), assist: +(Q.get('assist') ?? 0), ...(FIT ? { parts: Object.fromEntries(SLOTS.map((q, j) => [q, partOf(q, FIT[j]).id])) } : {}) }); if (G.mode === 'cup') G.cup = { i: 0, pts: new Map(), up: save.upgrades, gear: new Map() }; loadRace(); } else if (Q.has('draw') && decode(Q.get('draw')) && course(Q.get('draw')).def) { G.players.push(mk(small ? 'touch' : 'kb1')); attract(); const c = Q.get('draw'), def = course(c).def; if (Q.has('go')) { G.mine = def; G.mode = 'single'; loadRace(); } else drawing(c); history.replaceState(history.state, '', location.pathname); } else title();
document.fonts?.ready.then(() => document.body.classList.add('in')); requestAnimationFrame(frame); window.__game = { G, view, input, hud, audio };
