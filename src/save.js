const KEY = 'mowgli-kart-v2', def = { trophies: {}, best: {}, ghosts: {}, music: 6, sfx: 8, quality: 'auto', safe: 4, fps: false, last: [] };
export const save = (() => { try { return { ...def, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...def }; } })();
// course layouts changed in Dec 2026: old lap records and ghosts no longer apply
if (save.rev !== 2) { save.rev = 2; save.best = {}; save.ghosts = {}; }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } };
