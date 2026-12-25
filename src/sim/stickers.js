/** The sticker album. Each sticker looks at what just happened (`f`) and what has been saved (`s`). Stickers open new paper for the boat and plane, and hats. */
const page = (id, name) => ({ id: 'p-' + id, name, how: 'Win a race here', pic: 'page:' + id, test: (f) => f.type === 'race' && f.page === id && f.rank === 1 });
const boss = (id, name, how) => ({ id: 'b-' + id, name, how, pic: 'boss:' + id, test: (f) => f.type === 'boss' && f.boss === id && f.won });
const cup = (id, name) => ({ id: 'c-' + id, name, how: 'Finish this cup in the top three', pic: 'icon:cup', test: (f, s) => Object.entries(s.trophies ?? {}).some(([k, v]) => k.startsWith(id + '-') && v <= 3) });
const act = (id, name, how, pic, test) => ({ id, name, how, pic, test });
export const STICKERS = [
  act('first', 'First Page', 'Finish any race', 'icon:coin', (f) => ['race', 'boss', 'ko'].includes(f.type)),
  page('harbour', 'Harbour Master'), page('sky', 'Top of the World'), page('theatre', 'Leading Role'), page('blueprint', 'Architect'), page('carnival', 'Ringmaster'), page('unfinished', 'Painter'), page('mine', 'Bright Spark'), page('gorge', 'Look, No Road'), page('wood', 'Wise Owl'), page('snow', 'Snow Problem'),
  boss('octopus', 'Shook Eight Hands', 'Beat Captain Inkling'), boss('kite', 'A New String', 'Beat Old Flutterwick'), boss('librarian', 'One More Chapter', 'Beat Miss Quillfeather'),
  cup('harbour', 'Harbour Cup'), cup('day', 'Seaside Cup'), cup('dark', 'Midnight Cup'), cup('back', 'Back to Front Cup'), cup('twist', 'Twisty Cup'), cup('tour', 'Long Read Cup'),
  act('drawn', 'Road Builder', 'Draw a course of your own', 'icon:pencil', (f, s) => (s.mine ?? []).length > 0),
  act('home', 'Home Advantage', 'Win on a course you drew', 'icon:pencil', (f) => f.type === 'race' && f.mine && f.rank === 1),
  act('ghost', 'Ghost Hunter', 'Beat your own ghost in a time trial', 'icon:bubble', (f) => f.type === 'trial' && f.beat),
  act('perfect', 'Right on Time', 'Five perfect drifts in one race', 'icon:soda', (f) => (f.perfect ?? 0) >= 5),
  act('rings', 'Threading Needles', 'Fly through twelve gold rings in one race', 'icon:comet', (f) => (f.rings ?? 0) >= 12),
  act('dodge', 'Missed Me!', 'Hop over something thrown at you', 'icon:sling', (f) => (f.dodge ?? 0) >= 1),
  act('leap', 'Mind the Gap', 'Clear four big gaps in one race without touching a net', 'icon:pogo', (f) => (f.leap ?? 0) >= 4),
  act('mirror', 'Backwards Reader', 'Win a mirrored race', 'icon:lid', (f) => f.type === 'race' && f.mirror && f.rank === 1),
  act('wild', 'Fast Reader', 'Win at Wild speed', 'icon:missile', (f) => f.type === 'race' && f.cls === 'wild' && f.rank === 1),
  act('ko', 'Last Kart Rolling', 'Win a Knockout drive', 'icon:star', (f) => f.type === 'ko' && f.won),
  act('duo', 'Side by Side', 'Win a race with two in a kart', 'icon:hook', (f) => f.duo && (f.type === 'race' || f.type === 'ko') && f.rank === 1),
  act('crowd', 'Story Time', 'Race with four players', 'icon:hen', (f) => (f.type === 'race' || f.type === 'boss' || f.type === 'ko') && f.players === 4),
];
/** Stick in whatever has been earned; returns only the new ones. */
export function earn(save, f = {}) { const have = (save.stickers ??= []), got = STICKERS.filter((q) => !have.includes(q.id) && q.test(f, save)); have.push(...got.map((q) => q.id)); return got; }
export const PAPERS = [{ id: 'plain', name: 'Plain', at: 0 }, { id: 'stripe', name: 'Stripes', at: 2 }, { id: 'dot', name: 'Spots', at: 4 }, { id: 'check', name: 'Squares', at: 7 }, { id: 'wave', name: 'Waves', at: 10 }, { id: 'zig', name: 'Zigzags', at: 13 }, { id: 'gold', name: 'Gold Foil', at: 18 }];
export const HATS = [{ id: 'none', name: 'None', at: 0 }, { id: 'party', name: 'Party Cone', at: 1 }, { id: 'boat', name: 'Paper Hat', at: 3 }, { id: 'crown', name: 'Crown', at: 5 }, { id: 'pencil', name: 'Pencil', at: 8 }, { id: 'top', name: 'Top Hat', at: 11 }, { id: 'cup', name: 'Teacup', at: 15 }, { id: 'star', name: 'Star', at: 21 }];
export const open = (list, save) => list.filter((q) => q.at <= (save.stickers?.length ?? 0));
/** What the next stickers will open: { need, name } or null. */
export const next = (save) => { const n = save.stickers?.length ?? 0, l = [...PAPERS, ...HATS].filter((q) => q.at > n).sort((a, b) => a.at - b.at)[0]; return l ? { need: l.at - n, name: l.name, hat: HATS.includes(l) } : null; };
