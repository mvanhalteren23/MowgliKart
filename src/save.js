const KEY = 'mowgli-kart-v2', def = { trophies: {}, best: {}, ghosts: {}, music: 6, sfx: 8, quality: 'auto', safe: 4, fps: false, last: [] };
export const save = (() => { try { return { ...def, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...def }; } })();
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } };
