const KEY = 'mowgli-kart-v2', def = { trophies: {}, best: {}, ghosts: {}, music: 6, sfx: 8, quality: 'auto', safe: 4, fps: false, last: [], screen: 'auto', steer: 'thumb', upgrades: true };
export const save = (() => { try { return { ...def, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...def }; } })();
// rev 3: side roads, new drivers and new handling, so older lap records and ghosts no longer apply
if (save.rev !== 3) { save.rev = 3; save.best = {}; save.ghosts = {}; save.last = []; }
// rev 4: Zippy is a tenth slower and six courses have new roads, so those records start again; everything else stays
if (!save.roads) { save.roads = 1; for (const l of [save.best, save.ghosts]) for (const k of Object.keys(l)) if (/zippym?$/.test(k) || /^(surf|dragon|ember|witch|whistler|seasky|volcano)(chill|wild)m?$/.test(k)) delete l[k]; }
// rev 5: every race is now three laps or one run from start to finish, and most bends have changed, so only the roads that stayed as they were keep their records
if (save.roads !== 2) { save.roads = 2; for (const l of [save.best, save.ghosts]) for (const k of Object.keys(l)) if (!/^(bath|yeti2|whistler|canyon3|jungle3|yeti3|moon3)(chill|zippy|wild)m?$/.test(k)) delete l[k]; }
// rev 6: four pages of the book have a high road they did not have before
if (save.roads < 3) { save.roads = 3; for (const l of [save.best, save.ghosts]) for (const k of Object.keys(l)) if (/^(castle|dino|circus|garden)(chill|zippy|wild)m?$/.test(k)) delete l[k]; }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } };
