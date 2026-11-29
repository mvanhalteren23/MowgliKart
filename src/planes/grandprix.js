import { CUPS, GP_POINTS } from './course.js';

/**
 * Grand Prix: a cup of 4 races with Mario-Kart points (15, 12, 10, 8, 6, 4, 2, 1). Pure data, no rendering, so the host,
 * the tests and the results screen all share it. Each race's grid is the reverse of the standings (the leader starts at
 * the back), every pilot keeps their weapon for the whole cup.
 */
export class GrandPrix {
  constructor(cupId, entries) {
    this.cupId = CUPS[cupId] ? cupId : 'canyon'; this.cup = CUPS[this.cupId];
    this.races = [...this.cup.races]; this.round = 0;
    this.entries = entries.map((e) => ({ ...e }));
    this.table = new Map(this.entries.map((e) => [e.id, { id: e.id, name: e.name, color: e.color, human: !!e.human, weapon: e.weapon, points: 0, results: [] }]));
  }
  get courseId() { return this.races[this.round]; }
  get raceNumber() { return this.round + 1; }
  get final() { return this.round >= this.races.length - 1; }
  get done() { return this.round >= this.races.length; }
  /** Record one race: `order` = finishing order of plane ids. Returns the points each got this race. */
  record(order) {
    const got = new Map();
    order.forEach((id, i) => { const r = this.table.get(id); if (!r) return; const pts = GP_POINTS[i] ?? 0; r.points += pts; r.results.push({ pos: i + 1, pts }); got.set(id, pts); });
    return got;
  }
  /** Standings: points, then the better result in the latest race. */
  standings() {
    return [...this.table.values()].sort((a, b) => b.points - a.points || (a.results.at(-1)?.pos ?? 9) - (b.results.at(-1)?.pos ?? 9));
  }
  /** Entries in grid order for the next race (first race: as given; afterwards the leader starts last). */
  grid() {
    if (this.round === 0) return this.entries;
    const order = this.standings().map((r) => r.id).reverse();
    return order.map((id) => this.entries.find((e) => e.id === id));
  }
  advance() { this.round++; return !this.done; }
  /** Plain-data snapshot for the network / results screen. */
  toJSON() { return { cupId: this.cupId, round: this.round, races: this.races, table: this.standings() }; }
}
