import './style.css';
import { BOON, ENEMIES, FEATS, HEROES, HERO_LIST, LANTERNS, REGIONS, SCENES, TIPS, type Boon } from './sim/content';
import { ROOMS, boonChoices, buyHero, buyLantern, chooseDoor, dayKey, doorChoices, enterRoom, finishRun, leaveRoom, parseSave, runMods, score, startRun, takeBoon, type Door, type Run, type Save } from './sim/run';
import { hash } from './sim/rng';
import type { Elem, HeroId, World } from './sim/types';
import { DT, WAKE_NEED, createWorld, maxHpFor, step } from './sim/world';
import { initAudio, play, setMood, setVolume, suspendAudio } from './view/audio';
import { DOOR, ICON } from './view/icons';
import { initInput, mode, readInput, reset, setPause } from './view/input';
import { COLOR, draw, drawVillage, initView, loadArt, onEvent, paintFloor, portrait, toWorld, view } from './view/render';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const ui = $('#ui'), hud = $('#hud'), KEY = 'emberwake.save';
let memory: string | null = null; // storage can be blocked (private windows); the session still works
const read = () => { try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; } };
let save: Save = parseSave(read()), w: World | null = null, paused = true, dawn = false, freeze = 0, settle = 0, tut = -1, sayT = 0;
const persist = () => { memory = JSON.stringify(save); try { localStorage.setItem(KEY, memory); } catch { /* in-memory only */ } };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const lit = () => Object.values(save.lanterns).reduce((a, b) => a + b, 0);
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const num = (n: number) => n.toLocaleString();

/* ── screens ─────────────────────────────────────────────── */
function screen(html: string, cls = '', on: Record<string, (el: HTMLElement) => void> = {}): HTMLElement {
  ui.innerHTML = `<main class="scr ${cls}">${html}</main>`; const el = ui.firstElementChild as HTMLElement; const t0 = performance.now();
  el.querySelectorAll<HTMLElement>('[data-on]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.guard !== undefined && performance.now() - t0 < 350) return; initAudio(); on[b.dataset.on!]?.(b); }));
  el.querySelectorAll<HTMLElement>('[data-art]').forEach((h) => { const [n, f, s] = h.dataset.art!.split(':'); h.replaceWith(portrait(n!, +(f ?? 0), +(s ?? 3))); });
  if (matchMedia('(pointer: fine)').matches) el.querySelector<HTMLElement>('.go:not(.alt),.card')?.focus({ preventScroll: true }); return el;
}
const close = () => { ui.innerHTML = ''; };
function title(): void {
  w = null; paused = true; hud.hidden = true; setMood('camp');
  const r = save.run, fresh = !save.runs && !r && !save.seenTut;
  screen(`<h1>Emberwake</h1><p class="sub" style="text-shadow:0 2px 6px #000">The night came and did not leave. Carry the last flame out, and bring the morning back.</p><div style="flex:1"></div>
    <div class="row">${r ? `<button class="go" data-on="cont">Continue · ${REGIONS[r.region]!.name}</button><button class="go alt" data-on="camp">Village</button>` : fresh ? '<button class="go" data-on="first">Light the lantern</button>' : '<button class="go" data-on="camp">Enter the village</button>'}<button class="go alt" data-on="opt">Settings</button></div>
    <p class="keysh">${mode === 'touch' ? 'Left thumb moves. Right thumb fights. Plays either way up.' : 'WASD move · Mouse aim and attack · Right-click skill · Space dash · Q swap · E wake'}</p>`, '', { cont: () => resume(), camp: () => camp(), first: () => tutorial(), opt: () => settings(title) });
}
function settings(back: () => void): void {
  const o = save.opt, el = screen(`<h2>Settings</h2>
    <label class="opt">Music<input type="range" min="0" max="1" step=".05" value="${o.music}" data-k="music"></label><label class="opt">Sound<input type="range" min="0" max="1" step=".05" value="${o.sfx}" data-k="sfx"></label>
    <label class="opt">Screen shake<input type="checkbox" ${o.shake ? 'checked' : ''} data-k="shake"></label><label class="opt"><span>Gentle night<br><small style="color:var(--dim)">Take half damage. No penalty.</small></span><input type="checkbox" ${o.assist ? 'checked' : ''} data-k="assist"></label>
    <div class="row" style="margin-top:12px"><button class="go" data-on="ok">Done</button><button class="go alt" data-on="copy">Back up save</button><button class="go alt" data-on="load">Restore save</button></div><textarea id="paste" hidden aria-label="Save backup" rows="3"></textarea><p class="keysh" id="msg">Your progress is saved on this device after every fight.</p>`, 'mid dimmed', {
    ok: () => { persist(); if (w) w.assist = o.assist; back(); }, copy: () => { const t = btoa(JSON.stringify(save)); void (navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => ($('#msg').textContent = 'Copied. Paste it somewhere safe.'), () => ($('#msg').textContent = 'This browser blocked copying.')); },
    load: () => { const box = $<HTMLTextAreaElement>('#paste'); if (box.hidden) { box.hidden = false; box.focus(); $('#msg').textContent = 'Paste your backup above, then press Restore save again.'; return; }
      try { const raw = atob(box.value.trim()); if (JSON.parse(raw).v !== 1) throw 0; save = parseSave(raw); persist(); setVolume(save.opt.music, save.opt.sfx); play.buy(); title(); } catch { $('#msg').textContent = 'That isn’t an Emberwake save. Nothing was changed.'; } } });
  el.querySelectorAll<HTMLInputElement>('[data-k]').forEach((i) => i.addEventListener('input', () => { const k = i.dataset.k as keyof typeof o; (o as Record<string, number | boolean>)[k] = i.type === 'checkbox' ? i.checked : +i.value; setVolume(o.music, o.sfx); view.shake = o.shake; }));
}
const COMBO: Partial<Record<string, string>> = { 'fire+water': 'Steam: a scalding burst', 'storm+water': 'Arc: lightning leaps between soaked foes', 'frost+water': 'Freeze, then break them apart', 'fire+sap': 'Inferno: sap explodes', 'sap+storm': 'Inferno: sap explodes', 'fire+wind': 'Firestorm: flames leap foe to foe', 'fire+frost': 'Crack: they take 30% more', 'frost+stone': 'Pair with frozen foes to shatter' };
const comboText = (p: HeroId[]) => COMBO[p.map((h) => HEROES[h].elem).sort().join('+')] ?? 'No direct reaction. Power on their own.';
let tab: 'party' | 'lanterns' | 'feats' = 'party', look: HeroId = 'kael';
function camp(): void {
  w = null; paused = true; hud.hidden = true; setMood('camp'); persist(); const day = dayKey(new Date()), H = HEROES[look], own = save.heroes.includes(look);
  const party = `<div class="heroes">${HERO_LIST.map((h) => { const o = save.heroes.includes(h.id), i = save.party.indexOf(h.id); return `<button class="hero ${i >= 0 ? 'sel' : ''} ${o ? '' : 'locked'}" style="--c:${COLOR[h.elem]}" data-on="hero" data-id="${h.id}" aria-pressed="${i >= 0}"><i data-art="${h.id}:0:3"></i><strong>${h.name}</strong><span>${o ? ICON[h.elem] + (i >= 0 ? 'In party' : h.role) : `${ICON.embers}${h.cost}`}</span></button>`; }).join('')}</div>
    <div class="info"><b>${H.name}, ${H.role}.</b> “${H.line}”<br><b>${H.skill.name}:</b> ${H.skill.text}<br><span class="combo">${esc(HEROES[save.party[0]!].name)} + ${esc(HEROES[save.party[1]!].name)} · ${comboText(save.party)}</span>${own ? '' : `<div style="margin-top:8px"><button class="go" data-on="buyh" ${save.embers < H.cost ? 'disabled' : ''}>Bring ${H.name} home · ${H.cost} embers</button></div>`}</div>`;
  const lamps = `<div class="lamps">${LANTERNS.map((l) => { const n = save.lanterns[l.id] ?? 0, c = l.costs[n]; return `<button class="lampb ${c !== undefined && save.embers >= c ? 'can' : ''}" data-on="lamp" data-id="${l.id}" ${c === undefined || save.embers < c ? 'disabled' : ''}><strong>${l.name}</strong><span>${l.text}</span><span class="pips">${'◆'.repeat(n)}${'◇'.repeat(l.max - n)}</span><span class="cost">${c === undefined ? 'Fully lit' : `${c} embers`}</span></button>`; }).join('')}</div>`;
  const feats = FEATS.map((f) => { const d = save.feats.includes(f.id); return `<div class="feat ${d ? 'done' : ''}"><div>${f.name}<small>${f.text}</small></div><b>${d ? 'Done' : `+${f.reward}`}</b></div>`; }).join('');
  const N = save.night;
  screen(`<div class="head"><h2>Lanternwick</h2><span class="wallet">${num(save.embers)} embers</span><button class="go alt" data-on="back">Menu</button></div>
    <div class="tabs" role="tablist">${([['party', 'Party'], ['lanterns', 'Lanterns'], ['feats', `Feats ${save.feats.length}/${FEATS.length}`]] as const).map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'sel' : ''}" data-on="tab" data-id="${k}">${n}</button>`).join('')}</div>
    <div class="panel">${tab === 'party' ? party : tab === 'lanterns' ? lamps : feats}</div>
    <div class="row" style="margin-top:14px">${save.run ? '<button class="go" data-on="cont">Continue run</button>' : `<button class="go" data-on="run">Walk into the night</button>`}${save.nightMax ? `<button class="go alt" data-on="night" ${save.run ? 'disabled' : ''}>Darkness ${N} of ${save.nightMax}</button>` : ''}<button class="go alt" data-on="daily" ${save.run ? 'disabled' : ''}>Tonight’s run${save.daily?.day === day ? ` · best ${num(save.daily.score)}` : ''}</button></div>
    <p class="keysh">${save.wins ? `${save.wins} ${save.wins === 1 ? 'dawn' : 'dawns'} · fastest ${mmss(save.bestTime)}` : 'Tonight’s run gives you a new pair of heroes every day, with no upgrades.'}</p>`, '', {
    back: () => title(), cont: () => resume(), tab: (b) => { tab = b.dataset.id as typeof tab; play.ui(); camp(); }, night: () => { save.night = (save.night + 1) % (save.nightMax + 1); play.ui(); camp(); },
    hero: (b) => { const id = b.dataset.id as HeroId; look = id; if (save.run) play.no(); else if (save.heroes.includes(id) && !save.party.includes(id)) { save.party = [save.party[1]!, id]; play.swap(); } else play.ui(); const y = ui.firstElementChild!.scrollTop; camp(); ui.firstElementChild!.scrollTop = y; },
    buyh: () => { if (buyHero(save, look)) { play.buy(); if (!save.run) save.party = [save.party[1]!, look]; } camp(); }, lamp: (b) => { if (buyLantern(save, b.dataset.id!)) play.buy(); camp(); },
    run: () => begin(null), daily: () => begin(day) });
}
const begin = (daily: string | null) => { save.run = startRun(save, daily ? hash('emberwake ' + daily) : (Math.random() * 4294967296) >>> 0, daily); persist(); resume(); };
function resume(): void { const r = save.run; if (!r) return camp(); if (r.pending === 'boon') boons(r); else if (r.pending === 'doors') doors(r); else fight(r); }

/* ── the run ─────────────────────────────────────────────── */
function launch(world: World, mood: 'fight' | 'boss'): void { w = world; paintFloor(w); close(); hud.hidden = false; paused = false; settle = 0; reset(); setMood(mood, w.region); hudKey = ''; }
function fight(r: Run): void { persist(); const wasRng = r.rng, world = enterRoom(save, r); r.rng = wasRng; launch(world, r.door.kind === 'boss' ? 'boss' : 'fight'); if (r.depth === 0 || (r.room === 0 && r.door.kind !== 'boss')) say(`<b>${REGIONS[r.region]!.name}</b><br>${REGIONS[r.region]!.text}`, 4); }
function afterFight(): void {
  const r = save.run; if (!w || !r) return; leaveRoom(r, w); paused = true; if (r.over) return results(r); persist(); setMood('calm'); boons(r);
}
const TAGN: Record<string, string> = { swift: 'Craft', heart: 'Heart', duo: 'Bond' }, RAR = ['', 'Rare', 'Radiant'];
function boons(r: Run): void {
  hud.hidden = true; const g = { ...r, rng: hash(`${r.seed}:boon:${r.depth}:${r.rerolls}`) } as Run, list = boonChoices(g, runMods(save, r).luck);
  const card = (b: Boon) => { const n = r.boons[b.id] ?? 0; return `<button class="card r${b.rar}" style="--c:${COLOR[b.tag as Elem] ?? '#ffcf8a'}" data-guard data-on="take" data-id="${b.id}"><span class="k">${ICON[b.tag] ?? ''}${TAGN[b.tag] ?? b.tag[0]!.toUpperCase() + b.tag.slice(1)}${b.rar ? ` · ${RAR[b.rar]}` : ''}</span><strong>${b.name}</strong><p>${b.text}</p>${n ? `<small>You have ${n} of ${b.max}</small>` : ''}</button>`; };
  screen(`<h2>${r.door.kind === 'boss' ? `${ENEMIES[REGIONS[r.region]!.boss].name} is at rest` : 'The flame grows'}</h2><p class="sub">Choose one to keep for this run.</p><div class="cards">${list.map(card).join('')}</div><div class="row">${r.rerolls ? '<button class="go alt" data-guard data-on="re">Look again (1)</button>' : ''}<button class="go alt" data-guard data-on="skip">Take 8 embers instead</button></div>`, 'mid dimmed', {
    take: (b) => { play.buy(); takeBoon(save, r, b.dataset.id!); persist(); doors(r); }, skip: () => { play.ui(); takeBoon(save, r, null); persist(); doors(r); }, re: () => { r.rerolls--; persist(); play.ui(); boons(r); } });
}
function doors(r: Run): void {
  hud.hidden = true; const ds = doorChoices(r), max = maxHpFor(runMods(save, r)), boss = ds[0]!.kind === 'boss';
  screen(`<h2>${boss ? ENEMIES[REGIONS[r.region]!.boss].name : 'Which way?'}</h2><p class="sub">${boss ? ENEMIES[REGIONS[r.region]!.boss].tip : `${REGIONS[r.region]!.name} · ${ROOMS - r.room} ${ROOMS - r.room === 1 ? 'step' : 'steps'} from what waits there`}<br>Health ${Math.ceil(r.hp)} of ${max} · ${num(r.embers)} embers</p>
    <div class="cards">${ds.map((d, i) => { const D = DOOR[d.kind]; return `<button class="card" style="--c:${D.col}" data-guard data-on="go" data-i="${i}"><span class="k" style="font-size:0">${ICON[d.kind]}</span><strong>${boss ? 'Face it' : D.name}</strong><p>${D.text}</p></button>`; }).join('')}</div>
    <div class="chips">${Object.entries(r.boons).map(([id, n]) => `<span title="${esc(BOON[id]!.text)}">${BOON[id]!.name}${n > 1 ? ` ×${n}` : ''}</span>`).join('')}</div><p class="keysh">${TIPS[r.depth % TIPS.length]}</p>`, 'mid dimmed', {
    go: (b) => { const d: Door = ds[+b.dataset.i!]!; if (chooseDoor(save, r, d) === 'rest') { play.clear(); persist(); doors(r); } else { play.ui(); fight(r); } } });
}
function results(r: Run): void {
  const won = r.over === 'won', sc = score(r), before = save.nightMax, scene = SCENES[save.scene % SCENES.length]!, got = finishRun(save, r); persist(); hud.hidden = true; dawn = won; w = null; setMood(won ? 'dawn' : 'camp'); if (won) play.dawn();
  const next = HERO_LIST.filter((h) => !save.heroes.includes(h.id)).sort((a, b) => a.cost - b.cost)[0];
  screen(`<h2>${won ? 'Morning.' : 'The flame gutters, but holds'}</h2><p class="sub">${won ? 'It starts as a grey line, then a gold one. Someone in the village starts to laugh.' : `You reached ${REGIONS[r.region]!.name}. Every ember you gathered came home with you.`}</p>
    <div class="stats"><div><b>${num(r.embers)}</b>embers</div><div><b>${r.kills}</b>foes felled</div><div><b>${r.best}</b>best chain</div><div><b>${r.perfects}</b>perfect dodges</div><div><b>${mmss(r.time)}</b>fighting</div>${r.daily ? `<div><b>${num(sc)}</b>score</div>` : ''}</div>
    ${got.length ? `<div class="chips">${got.map((id) => { const f = FEATS.find((x) => x.id === id)!; return `<span style="background:#4a2f14;color:#ffcf8a">Feat: ${f.name} +${f.reward}</span>`; }).join('')}</div>` : ''}${save.nightMax > before ? `<p class="sub"><b>Darkness ${save.nightMax} unlocked.</b> Harder nights, richer embers.</p>` : ''}
    <div class="scene"><i data-art="${scene.who}:0:3"></i><p>${scene.text}</p></div>${next ? `<p class="keysh" style="margin:0 0 12px">${save.embers >= next.cost ? `You can bring ${next.name} home now.` : `${next.cost - save.embers} more embers brings ${next.name} home.`}</p>` : ''}
    <div class="row"><button class="go" data-guard data-on="v">Back to the village</button></div>`, 'mid', { v: () => { dawn = false; tab = next && save.embers >= next.cost ? 'party' : 'lanterns'; if (next) look = next.id; camp(); } });
}
function pause(): void {
  if (!w || paused || w.state !== 'fight') return; paused = true; reset(); suspendAudio(true); const r = save.run;
  screen(`<h2>Paused</h2><div class="chips" style="margin-top:10px">${r ? Object.entries(r.boons).map(([id, n]) => `<span>${BOON[id]!.name}${n > 1 ? ` ×${n}` : ''}: ${BOON[id]!.text}</span>`).join('') : ''}</div><div class="row"><button class="go" data-on="go">Keep going</button><button class="go alt" data-on="opt">Settings</button><button class="go alt" data-on="quit">${r ? 'Save and leave' : 'Leave'}</button>${r ? '<button class="go alt" data-on="end">End run</button>' : ''}</div>${r ? '<p class="keysh">If you leave now, this fight starts over when you return.</p>' : ''}`, 'mid dimmed', {
    go: unpause, opt: () => { suspendAudio(false); settings(() => { paused = false; pause(); }); }, quit: () => { suspendAudio(false); if (tut >= 0) { tut = -1; save.seenTut = true; } persist(); title(); }, end: () => { suspendAudio(false); r!.over = 'lost'; r!.embers += w!.embers; results(r!); } });
}
function unpause(): void { suspendAudio(false); close(); reset(); paused = false; }

/* ── first fight: learn by doing, one thing at a time ────── */
function tutorial(): void {
  tut = 0; save.party = ['orla', 'kael']; const t = createWorld({ seed: 7, region: 0, depth: 0, party: ['orla', 'kael'], waves: [['hound'], ['hound', 'hound'], ['hound', 'hound', 'hound', 'snuffer']], assist: true }); launch(t, 'fight'); setMood('calm', 0); tutSay();
}
const tk = (touch: string, keys: string) => (mode === 'touch' ? touch : keys);
function tutSay(): void {
  const T = [() => `${tk('Drag anywhere on the left', '<b>WASD</b>')} to move`, () => `${tk('Hold the big button', 'Hold <b>left mouse</b>')} to attack. Orla <b>soaks</b> what she hits`, () => `${tk('Tap Kael’s face', 'Press <b>Q</b>')} to swap. His fire turns water to <b>steam</b>`, () => `Red marks the next blow. ${tk('Tap the arrows', 'Press <b>Space</b>')} to dash clear`, () => 'Soak, swap, burn. <b>Finish them</b>'][tut];
  if (T) say(T(), 999);
}
function tutStep(moved: boolean): void {
  if (!w || tut < 0) return; const p0 = tut;
  if (tut === 0 && moved && w.time > 1.6) tut = 1; else if (tut === 1 && w.foes.some((f) => f.wet > 0 && f.hp > 0)) tut = 2; else if (tut === 2 && w.reactSeen.steam > 0) tut = 3; else if (tut === 3 && (w.p.dash > 0 || w.wave > 2)) tut = 4;
  if (tut !== p0) { play.perfect(); tutSay(); } if (tut < 3 && w.foes.length === 1 && w.foes[0]!.hp < 14) w.foes[0]!.hp = 14; // the practice foe waits for the lesson
}

/* ── HUD ─────────────────────────────────────────────────── */
function say(html: string, secs: number): void { $('#say').innerHTML = html; $('#say').classList.add('on'); sayT = secs; }
let hudKey = '', chainN = 0;
function updateHud(): void {
  if (!w) return; const p = w.p, H = HEROES[w.party[w.active]!], O = HEROES[w.party[(w.active + 1) % w.party.length]!], r = save.run;
  const f = Math.max(0, p.hp / p.max); $('#hpf').style.transform = $('#hpg').style.transform = `scaleX(${f})`; $('#hpt').textContent = `${Math.ceil(p.hp)}`; $('.hp').classList.toggle('low', f < 0.3); const wk = p.wakeT > 0 ? p.wakeT / (5.5 + w.mods.wakeDur) : p.wake / WAKE_NEED; $('#wkf').style.transform = `scaleX(${wk})`; $('.wk').classList.toggle('full', wk >= 1 || p.wakeT > 0); $<HTMLElement>('.wak').hidden = p.wake < WAKE_NEED || p.wakeT > 0;
  const key = [w.active, mode, w.wave, r?.room, r?.region, p.charges].join(); $('#emb').textContent = tut >= 0 ? '' : `◆ ${num((r?.embers ?? 0) + w.embers)}`;
  if (key !== hudKey) {
    hudKey = key; hud.classList.toggle('keys', mode !== 'touch'); const pad = mode === 'pad', set = (s: string, inner: string, col: string, k: string) => { const b = $(s); b.style.setProperty('--c', col); b.style.color = col; b.innerHTML = `<u></u>${inner}<kbd>${k}</kbd>`; };
    set('.atk', ICON.sword!, COLOR[H.elem], pad ? 'X' : 'Click'); set('.skl', ICON[H.elem]!, COLOR[H.elem], pad ? 'Y' : 'R'); set('.dsh', `${ICON.swift}<em>${p.charges}</em>`, '#e8dcf2', pad ? 'A' : 'Space'); set('.swp', '', COLOR[O.elem], pad ? 'B' : 'Q'); $('.swp').insertBefore(portrait(O.id, 0, 2), $('.swp kbd')); set('.wak', ICON.wake!, '#ffcf8a', pad ? 'R3' : 'E'); $('.swp').setAttribute('aria-label', `Swap to ${O.name}`); $('.skl').setAttribute('aria-label', H.skill.name);
    $('#where').innerHTML = tut >= 0 ? '' : `<span class="hdhide">${REGIONS[w.region]!.name}</span><br>${Array.from({ length: ROOMS + 1 }, (_, i) => `<i class="${i === ROOMS ? 'k ' : ''}${r ? (i < r.room ? 'd' : i === r.room ? 'n' : '') : ''}"></i>`).join('')}`;
  }
  const cd = (s: string, v: number) => { ($(s).firstElementChild as HTMLElement).style.transform = `scaleY(${Math.max(0, Math.min(1, v))})`; }; cd('.skl', p.skillCd[w.active]! / (H.skill.cd * Math.max(0.35, 1 - w.mods.skillCd))); cd('.swp', p.swapCd / 1.1); $('.dsh').classList.toggle('off', p.charges < 1);
  const b = w.foes.find((x) => x.boss); $<HTMLElement>('#boss').hidden = !b; if (b) { $('#bossn').textContent = ENEMIES[b.def].name; $('#bossf').style.transform = $('#bossg').style.transform = `scaleX(${Math.max(0, b.hp / b.max)})`; }
  if (w.chain !== chainN) { const c = $('#chain'); chainN = w.chain; if (chainN > 1) { c.textContent = `Chain ×${chainN}`; c.style.cssText = `opacity:1;font-size:${Math.min(56, 24 + chainN * 2.4)}px`; c.animate([{ transform: 'translateX(-50%) scale(1.45)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 160 }); } else c.style.opacity = '0'; }
}

/* ── loop ────────────────────────────────────────────────── */
let last = 0, acc = 0, vt = 0;
function events(): void {
  if (!w) return;
  for (const e of w.ev) {
    onEvent(e, w);
    switch (e.k) {
      case 'hit': play.hit(e.heavy, e.crit); if (e.heavy) freeze = Math.max(freeze, 0.022); break; case 'react': play.react(e.r, e.chain); freeze = Math.max(freeze, e.r === 'shatter' || e.r === 'inferno' ? 0.06 : 0.04); if (navigator.vibrate && mode === 'touch') navigator.vibrate(12); break;
      case 'hurt': play.hurt(); freeze = 0.07; if (navigator.vibrate && mode === 'touch') navigator.vibrate(45); break; case 'swing': play.swing(HEROES[e.hero].elem); break; case 'dash': play.dash(); break; case 'perfect': play.perfect(); break; case 'swap': play.swap(); break; case 'skill': play.skill(); break; case 'boom': play.boom(); break; case 'ember': play.ember(); break;
      case 'die': play.die(e.boss); if (e.boss) freeze = 0.3; break; case 'wake': if (e.on) { play.wake(); freeze = 0.12; say(`<b>The drake wakes.</b> ${HEROES[w.party[w.active]!].elem[0]!.toUpperCase() + HEROES[w.party[w.active]!].elem.slice(1)} is its breath`, 1.8); } break; case 'clear': play.clear(); settle = tut >= 0 ? 1.4 : 1.1; if (tut < 0) say('<b>The dark draws back</b>', 1.4); break; case 'dead': play.dead(); settle = 1.8; break; case 'warn': play.warn(); say(`<b>${ENEMIES[REGIONS[w.region]!.boss].name}</b><br>${ENEMIES[REGIONS[w.region]!.boss].tip}`, 3); break; case 'phase': play.warn(); break; case 'revive': play.wake(); freeze = 0.25; break;
    }
  } w.ev = [];
}
function frame(now: number): void {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; vt += dt;
  if (!w) return drawVillage(vt, lit(), dawn, ui.querySelector('h1') ? save.party : []);
  if (!paused) {
    if (freeze > 0) { freeze -= dt; acc = 0; } else { acc += dt; let first = true; const inp = readInput(toWorld); if (held) { inp.dash ||= held.dash; inp.swap ||= held.swap; inp.skill ||= held.skill; inp.wake ||= held.wake; held = null; } while (acc >= DT) { acc -= DT; step(w, first ? inp : { ...inp, dash: false, swap: false, skill: false, wake: false }); first = false; events(); if (freeze > 0) break; } if (first && (inp.dash || inp.swap || inp.skill || inp.wake)) held = inp; if (tut >= 0) tutStep(Math.hypot(inp.mx, inp.my) > 0.2); }
    if (sayT > 0) { sayT -= dt; if (sayT <= 0) $('#say').classList.remove('on'); } updateHud();
    if (w.state !== 'fight') { settle -= dt; if (settle <= 0) { paused = true; $('#say').classList.remove('on'); if (tut >= 0) { const dead = w.state === 'dead'; tut = -1; save.seenTut = true; persist(); if (dead) tutorial(); else begin(null); } else afterFight(); } }
  }
  if (w) draw(w, paused ? 0 : dt);
}
let held: ReturnType<typeof readInput> | null = null; // a press on a frame with no sim tick (120 Hz screens) is never lost

async function boot(): Promise<void> {
  initView($<HTMLCanvasElement>('#cv')); initInput(hud, $('#knob'), () => !hud.hidden && !paused); setPause(() => { if (!paused) pause(); else if (w && ui.querySelector('[data-on=go]') && ui.textContent?.includes('Paused')) unpause(); }); $('#pauseb').addEventListener('click', pause); $('#pauseb').addEventListener('pointerdown', (e) => e.stopPropagation());
  setVolume(save.opt.music, save.opt.sfx); view.shake = save.opt.shake && !matchMedia('(prefers-reduced-motion:reduce)').matches; screen('<p class="sub">Lighting the lantern…</p>', 'mid');
  try { await loadArt(); } catch { screen('<h2>The art didn’t load</h2><p class="sub">Check your connection and try again.</p><button class="go" data-on="r">Try again</button>', 'mid dimmed', { r: () => location.reload() }); return; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); suspendAudio(true); } else if (!w || !paused || w.state !== 'fight') suspendAudio(false); }); addEventListener('blur', () => { if (!document.hidden && mode !== 'touch') pause(); });
  title(); requestAnimationFrame(frame);
  if (import.meta.env.PROD && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('./sw.js').then(() => caches.open('emberwake-1')).then((c) => Promise.allSettled([...new Set([location.href.split('#')[0]!, new URL('./manifest.webmanifest', location.href).href, ...performance.getEntriesByType('resource').map((r) => r.name).filter((n) => n.startsWith(location.origin))])].map((u) => c.add(u)))).catch(() => {}); // offline from the first visit
  if (import.meta.env.DEV || location.hash === '#test') Object.assign(window, { game: { get w() { return w; }, get save() { return save; }, set save(s) { save = s; }, camp, begin, resume, results, title, step } });
}
void boot();
