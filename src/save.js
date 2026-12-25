const KEY = 'mowgli-kart-v2', def = { trophies: {}, best: {}, ghosts: {}, music: 6, sfx: 8, quality: 'auto', safe: 4, fps: false, last: [], screen: 'auto', steer: 'thumb', upgrades: true };
export const save = (() => { try { return { ...def, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...def }; } })();
// rev 3: side roads, new drivers and new handling, so older lap records and ghosts no longer apply
if (save.rev !== 3) { save.rev = 3; save.best = {}; save.ghosts = {}; save.last = []; }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } };
