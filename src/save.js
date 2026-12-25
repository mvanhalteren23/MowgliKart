import { fresh } from './sim/tale.js';
import { earn, STICKERS } from './sim/stickers.js';
const KEY = 'mowgli-kart-v3', def = { trophies: {}, best: {}, ghosts: {}, music: 6, sfx: 8, quality: 'auto', safe: 4, fps: false, last: [], screen: 'auto', steer: 'thumb', upgrades: true, mine: [], stickers: [], tale: null };
export const save = (() => { try { return { ...def, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...def }; } })();
// rev 3: side roads, new drivers and new handling, so older lap records and ghosts no longer apply
if (save.rev !== 3) { save.rev = 3; save.best = {}; save.ghosts = {}; save.last = []; }
if (!Array.isArray(save.mine)) save.mine = []; save.mine = save.mine.filter((c) => /^[\w-]{130}$/.test(c)); // drawn courses, as text
if (!save.tale?.stars) save.tale = fresh(); save.stickers = Array.isArray(save.stickers) ? save.stickers.filter((q) => STICKERS.some((s) => s.id === q)) : []; earn(save); // cups won and courses drawn before there was an album still count
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } };
