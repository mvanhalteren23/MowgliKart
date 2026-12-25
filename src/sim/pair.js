/**
 * Two in a kart: one drives, the other throws. The thrower rides in a sidecar, holds two items, aims with the stick, and by leaning into a drift helps it charge.
 * With one player the partner is a computer driver, who looks after the second item and throws it when the moment is right.
 */
export const LEAN = 0.45, AIM = 0.34; // extra drift charge when leaning in fully; how far to the side a throw can be aimed
/** One kart's controls out of two people's. a = at the wheel, b = in the sidecar. */
export const pair = (a, b) => ({ ...a, item: b.item, itemP: b.itemP, back: b.back, fwd: b.fwd, aim: b.steer, swapP: b.driftP, g1P: a.g1P || b.g1P, g2P: a.g2P || b.g2P, look: a.look || b.look, any2: true });
/** Rivals and lone players: put the rest of the cast two to a kart. */
export const couples = (list) => list.reduce((o, d, i) => { if (i % 2) o.at(-1).push(d); else o.push([d]); return o; }, []).filter((q) => q.length === 2);
/** Both holding "look back" together for a moment means: change places. */
export function swapped(crew, a, b, dt) { const both = a.look && b.look; crew.hold = both ? (crew.hold ?? 0) + dt : 0; if (both && !crew.done && crew.hold > 0.35) { crew.done = true; return true; } if (!both) crew.done = false; return false; }
