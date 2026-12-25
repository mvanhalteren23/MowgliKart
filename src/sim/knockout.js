/**
 * Knockout: one long drive through five pages, a lap of each. The last karts over every line are out; the rest roll straight on to the next page,
 * in the order they arrived, with whatever they are carrying.
 */
const leg = (page, chapter = 0) => ({ page, chapter });
export const ROUTES = [
  { id: 'coast', name: 'Coast to Coast', note: 'Sea, sky, cliffs and candy floss', legs: [leg('harbour'), leg('sky', 2), leg('gorge'), leg('wood', 2), leg('carnival', 2)] },
  { id: 'deep', name: 'Into the Dark', note: 'Shadows, caves and starlight', legs: [leg('theatre'), leg('mine', 1), leg('wood', 1), leg('blueprint', 2), leg('snow', 2)] },
  { id: 'over', name: 'Over the Top', note: 'Mostly in the air', legs: [leg('unfinished', 1), leg('gorge', 2), leg('mine', 2), leg('sky'), leg('snow', 1)] },
  { id: 'any', name: 'Surprise Drive', note: 'Five different pages every time', legs: null },
];
/** How many go through each page. The last page has no cut: first over the line wins. */
export const cuts = (n) => (n >= 10 ? [8, 6, 4, 2] : n >= 8 ? [6, 4, 3, 2] : [Math.max(2, n - 1), 2, 2, 2]);
export function begin(route, pages, rnd = Math.random) {
  const legs = route.legs ?? [...pages].map((p) => [rnd(), p]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(([, p]) => leg(p.id, Math.floor(rnd() * p.chapters.length))); return { route: route.id, legs, i: 0, grid: null, out: [], size: 0 };
}
export const cutNow = (ko) => cuts(ko.size)[ko.i];
/** After a page: who goes on (as next page's grid, front first) and who is out. */
export function settle(ko, race) {
  const order = [...race.finishers].sort((a, b) => a.rank - b.rank), n = cutNow(ko) ?? order.length, on = order.slice(0, n), off = order.slice(n); let was = on[0].finish;
  ko.grid = on.map((k) => { const gap = Math.min(1.1, Math.max(0.28, k.finish - was)); was = k.finish; return { kart: k.kart, driver: k.driver, mate: k.mate, duo: k.duo, cop: k.cop, mh: k.mh, flip: k.flip, parts: k.parts, human: k.human, assist: k.assist, gear: k.gear?.map(({ id, lv }) => ({ id, lv })), carry: { coins: k.coins, item: k.keep?.[0] ?? k.item, uses: k.keep?.[1] ?? k.uses, item2: k.item2, uses2: k.uses2, gap } }; });
  ko.out = [...off.map((k) => ({ driver: k.driver, mate: k.mate, kart: k.kart, human: k.human, page: ko.i })), ...ko.out]; ko.i++; return { on, off };
}
/** Everybody's place once it is all over, or once no player is left. */
export const places = (ko, last = []) => [...last.map((k) => ({ driver: k.driver, mate: k.mate, kart: k.kart, human: k.human, page: 5 })), ...ko.out];
/** Keep a drive through a page reload: people and karts by name only, then back again. */
const slim = (e) => ({ ...e, kart: e.kart.id, driver: e.driver.id, mate: e.mate?.id }), find = (l, id) => l.find((q) => q.id === id);
export const pack = (ko) => ko && { ...ko, grid: ko.grid?.map(slim) ?? null, out: ko.out.map(slim) };
export const unpack = (o, karts, drivers) => { if (!o) return null; const full = (e) => ({ ...e, kart: find(karts, e.kart), driver: find(drivers, e.driver), mate: e.mate ? find(drivers, e.mate) : undefined }); return { ...o, grid: o.grid?.map(full) ?? null, out: o.out.map(full) }; };
