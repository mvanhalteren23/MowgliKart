/**
 * Story mode: nine stops on a folded map. A race lets you travel on once you have finished it, whatever your place; a boss has to be beaten,
 * and gets a little slower every time you lose to them, so nobody is ever stuck.
 *   panels   small comic before the race: [picture, words]. Pictures: page:<chapter>, boss, me (the first player's own driver)
 */
export const STOPS = [
  { id: 'windy', page: 'harbour', name: 'A Windy Page', panels: [['page:0', 'One windy day, the biggest book in the world blew open.'], ['me', 'Up popped a harbour, a road and ten racers. Who will win the first page?']] },
  { id: 'inkling', page: 'harbour', boss: 'octopus', order: [1, 0, 2], name: 'Something Under the Bridge', panels: [['page:1', 'Then the water went dark, and the waves began to giggle.'], ['boss', 'Captain Inkling! He thinks the whole harbour is his bath.'], ['me', 'Watch for the red rings, and throw everything you find at him.']] },
  { id: 'uphill', page: 'sky', name: 'The Road Goes Up', panels: [['page:0', 'The Captain shook hands. All eight of them. That took a while.'], ['me', 'After the harbour the road went up, and up, and up.']] },
  { id: 'kite', page: 'sky', boss: 'kite', order: [1, 0, 2], name: 'A Very Old Kite', panels: [['page:1', 'High in the clouds, somebody had lost a string.'], ['boss', 'Old Flutterwick has not been home for a hundred years. He is grumpy about it.'], ['me', 'When he is grumpy he drops fireballs. Do not be under one.']] },
  { id: 'show', page: 'theatre', name: 'Shh, It Is Starting', panels: [['page:0', 'They tied a new string on him, and he flew home to bed.'], ['page:2', 'Down the mountain the lights went out, and the curtain went up.']] },
  { id: 'city', page: 'blueprint', name: 'Behind the Curtain', panels: [['page:0', 'Backstage was a city that nobody had finished building.'], ['page:1', 'And somebody with a red pen kept changing her mind.']] },
  { id: 'party', page: 'carnival', name: 'Everybody In!', panels: [['page:0', 'A brand new city needs a party.'], ['me', 'Drive through the gaps in the wheels. Not the other bits.']] },
  { id: 'blank', page: 'unfinished', name: 'No Colours Left', panels: [['page:0', 'Only one page to go, and it was still a pencil sketch.'], ['me', 'Whoever is in front paints it. So get in front!']] },
  { id: 'late', page: 'unfinished', boss: 'librarian', order: [1, 0, 2], name: 'This Book Is Late', panels: [['page:1', 'THUMP. Something red landed on the last page.'], ['boss', 'Miss Quillfeather! The book is late, and she has come to take it back.'], ['me', 'Reach the last line before she does, and we can keep the story.']] },
];
export const ENDING = [['boss', 'Miss Quillfeather put down her stamp. “Well,” she said, “perhaps one more chapter.”'], ['page:2', 'So the book stayed open. It is open now.'], ['me', 'The end. Until the next gust of wind.']];
export const fresh = () => ({ at: 0, stars: {}, lost: {}, told: false });
/** What a race changes on the map. rank = best place among the players; won = the boss was beaten. */
export function travel(tale, i, { rank = 10, won = false }) {
  const s = STOPS[i], was = tale.stars[s.id] ?? 0, ok = !s.boss || won, stars = s.boss ? (won ? 3 : 0) : rank === 1 ? 3 : rank <= 3 ? 2 : 1, first = ok && !was; if (!ok) tale.lost[s.id] = (tale.lost[s.id] ?? 0) + 1; else { tale.stars[s.id] = Math.max(was, stars); tale.at = Math.max(tale.at, Math.min(STOPS.length - 1, i + 1)); }
  return { ok, stars: ok ? stars : 0, first, end: first && i === STOPS.length - 1 };
}
export const ease = (tale, i) => Math.min(4, tale.lost[STOPS[i].id] ?? 0);
