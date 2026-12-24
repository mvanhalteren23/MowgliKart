// Stats run roughly 0.94..1.06 so every kart can win; `weight` decides who gets shoved.
export const KARTS = [
  { id: 'cart', name: 'Grocery Rocket', speed: 1.00, accel: 1.00, turn: 1.00, weight: 1.0, color: '#e8432e' },
  { id: 'coop', name: 'Chicken Coop', speed: 1.03, accel: 0.90, turn: 0.95, weight: 1.35, color: '#b4622a' },
  { id: 'tub', name: 'Bubble Tub', speed: 0.98, accel: 1.08, turn: 1.04, weight: 0.9, color: '#8fd3e8' },
  { id: 'dog', name: 'Hot Dog', speed: 1.02, accel: 0.97, turn: 0.98, weight: 1.1, color: '#e79a3c' },
  { id: 'barrel', name: 'Pirate Barrel', speed: 1.04, accel: 0.86, turn: 0.93, weight: 1.45, color: '#7a4b28' },
  { id: 'jet', name: 'Cardboard Jet', speed: 1.01, accel: 1.02, turn: 1.01, weight: 0.8, color: '#d3a263' },
  { id: 'skate', name: 'Roller Skate', speed: 0.97, accel: 1.10, turn: 1.07, weight: 0.75, color: '#f06ba8' },
  { id: 'taco', name: 'Taco Truck', speed: 1.00, accel: 0.98, turn: 1.02, weight: 1.15, color: '#f2bf3a' },
  { id: 'truck', name: 'Fire Engine', speed: 1.03, accel: 0.93, turn: 0.96, weight: 1.3, color: '#d8262c' },
  { id: 'sub', name: 'Tin Submarine', speed: 0.99, accel: 1.04, turn: 1.03, weight: 0.95, color: '#f0a81f' },
];
// st = small nudges to the kart's stats (heavy drivers shove, light ones get away quickly). ai = how they race when the computer drives:
// short/split = chance of taking a shortcut or second route, wob = weaving, drift = how eagerly they slide (1 = normal), bully = leans on neighbours,
// block = moves in front of whoever is behind, tail = hunts slipstreams, coin = goes for coins, hold = how long items are kept, dodge = how early they see trouble.
export const DRIVERS = [
  { id: 'mowgli', voice: 'mowgli', name: 'Mowgli', trait: 'Explorer. Loves the side roads', helmet: '#f5b81f', skin: '#f6cfa8', st: {}, ai: { split: 0.75, short: 0.5 } },
  { id: 'mads', voice: 'mads', name: 'Mads', trait: 'Daredevil. Never misses a shortcut', helmet: '#e8752c', skin: '#fbd9bd', st: { accel: 0.04, turn: 0.02, speed: -0.022, weight: -0.2 }, ai: { short: 0.85, split: 0.4, drift: 1.2, hold: 0.7 } },
  { id: 'luna', voice: 'dog', name: 'Luna', trait: 'Chaser. Sticks to your tail', helmet: '#5d5a5e', skin: '#3a3638', st: { accel: 0.06, turn: 0.02, speed: -0.015, weight: -0.25 }, ai: { tail: 1, short: 0.35, split: 0.3 } },
  { id: 'robot', voice: 'robot', name: 'Robot', trait: 'Precise. Drives the perfect line', helmet: '#9fb0c2', skin: '#c9d2dc', st: { speed: 0.008, accel: -0.02, weight: 0.15 }, ai: { wob: 0, short: 0.6, split: 0.2, dodge: 1.4 } },
  { id: 'trex', voice: 'rex', name: 'T Rex', trait: 'Bully. Shoves anyone alongside', helmet: '#2f9a4a', skin: '#5fa83e', st: { speed: 0.018, accel: -0.07, turn: -0.025, weight: 0.5 }, ai: { bully: 1, short: 0.3, split: 0.3, hold: 0.6, dodge: 0.7 } },
  { id: 'chicken', voice: 'hen', name: 'Chicken', trait: 'Panicker. Weaves all over the road', helmet: '#fff3d6', skin: '#fffaf0', st: { accel: 0.08, turn: 0.03, speed: -0.006, weight: -0.3 }, ai: { wob: 2, short: 0.4, split: 0.5, hold: 0.35, dodge: 1.6 } },
  { id: 'nick', voice: 'nick', name: 'Uncle Nick', trait: 'Fire fighter. Calm, saves items for defence', helmet: '#d8262c', skin: '#eebf98', st: { speed: 0.01, accel: -0.03, weight: 0.25 }, ai: { hold: 2, block: 0.4, short: 0.4, split: 0.3, dodge: 1.5 } },
  { id: 'patrick', voice: 'patrick', name: 'Uncle Patrick', trait: 'Wild card. Nobody knows what’s next', helmet: '#8a5cf0', skin: '#f0c8a4', st: { turn: 0.02, weight: 0.05 }, ai: { wild: 1, wob: 1.8, short: 0.7, split: 0.7, hold: 0.2, drift: 1.35 } },
  { id: 'adam', voice: 'adam', name: 'Uncle Adam', trait: 'Muscle. Hard to pass, harder to move', helmet: '#ff5f4a', skin: '#e2a878', st: { speed: 0.022, accel: -0.08, turn: -0.02, weight: 0.6 }, ai: { block: 1, short: 0.2, split: 0.3, drift: 0.8 } },
  { id: 'bluejay', voice: 'fish', name: 'Blue Jay', trait: 'Drifter. Slides through every bend', helmet: '#2f6df0', skin: '#2f6df0', st: { turn: 0.04, accel: 0.02, speed: -0.01, weight: -0.2 }, ai: { drift: 1.7, short: 0.5, split: 0.5 } },
  { id: 'bear', voice: 'bear', name: 'Bear', trait: 'Collector. Can’t resist a coin', helmet: '#a8703c', skin: '#b67c45', st: { weight: 0.15, accel: -0.01 }, ai: { coin: 1, short: 0.25, split: 0.55, hold: 1.4 } },
  { id: 'sarah', voice: 'sarah', name: 'Auntie Sarah', trait: 'The boss. Leads and won’t let you by', helmet: '#e0418c', skin: '#f7d2b4', st: { speed: 0.012, turn: 0.01, accel: -0.01, weight: 0.05 }, ai: { block: 0.8, hold: 1.3, short: 0.4, split: 0.3, wob: 0.5 } },
  { id: 'naomi', voice: 'naomi', name: 'Naomi', trait: 'Witch. Finds every portal and shortcut', helmet: '#7a3fd0', skin: '#f3cdb0', st: { turn: 0.035, accel: 0.02, speed: -0.012, weight: -0.1 }, ai: { short: 0.9, split: 0.5, drift: 1.2, hold: 0.8 } },
  { id: 'horse', voice: 'horse', name: 'Jet', trait: 'Black horse. Unbeatable flat out', helmet: '#23222b', skin: '#26232c', st: { speed: 0.026, accel: -0.07, turn: -0.015, weight: 0.4 }, ai: { tail: 1, drift: 0.9, short: 0.25, split: 0.35, dodge: 1.3 } },
  { id: 'grandpa', voice: 'grandpa', name: 'Grandpa', trait: 'Completely bonkers. Stand well back', helmet: '#22a7a0', skin: '#f2c3a0', st: { accel: 0.05, turn: 0.015, speed: -0.006 }, ai: { wild: 1, wob: 1.7, hold: 0.3, short: 0.6, split: 0.6, drift: 1.4 } },
  { id: 'matt', voice: 'matt', name: 'Matt', trait: 'Chill thrill seeker. If it’s steep, he’s sending it', helmet: '#ff8a2a', skin: '#eebb90', st: { turn: 0.025, accel: 0.015, speed: -0.004, weight: 0.05 }, ai: { short: 0.8, split: 0.6, drift: 1.45, hold: 1.2, wob: 0.6 } },
];
/** A kart's numbers once its driver has climbed in. */
export const combine = (k, d) => Object.fromEntries(['speed', 'accel', 'turn', 'weight'].map((q) => [q, k[q] + (d.st?.[q] ?? 0)]));
export const CLASSES = [
  { id: 'chill', name: 'Chill', note: 'Gentle speed, easygoing rivals', speed: 24, ai: 0.885, band: [0.1, 0.02], ease: 700 },
  { id: 'zippy', name: 'Zippy', note: 'The normal race', speed: 30, ai: 0.94, band: [0.13, 0.03], ease: 480 },
  { id: 'wild', name: 'Wild', note: 'Very fast, rivals play to win', speed: 35.5, ai: 0.975, band: [0.08, 0.04], ease: 800 },
];
export const ASSISTS = [
  { id: 'off', name: 'Off', note: 'You do all the driving' },
  { id: 'smart', name: 'Helper', note: 'Nudges you away from the edges' },
  { id: 'little', name: 'Little Driver', note: 'Drives itself and keeps up. Steer if you like, any button uses items' },
];
export const POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2];
// w = how likely each is for the leader, the middle of the pack and last place
export const ITEMS = {
  soda: { name: 'Soda Can', note: 'Shake, open, whoosh', w: [2, 6, 6] },
  soda3: { name: 'Triple Soda', note: 'Three small cans, three boosts', w: [0, 2, 5], uses: 3 },
  banana: { name: 'Banana', note: 'Hold it behind as a shield, let go to drop it, push up to throw', w: [8, 3, 0] },
  banana3: { name: 'Banana Bunch', note: 'Three to leave lying about', w: [4, 2, 0], uses: 3 },
  sling: { name: 'Slingshot', note: 'Three quick shots. Line them up', w: [3, 5, 2], uses: 3 },
  missile: { name: 'Missile', note: 'Hunts the kart in front. Hop over it to dodge', w: [0, 6, 4] },
  missile3: { name: 'Triple Missile', note: 'Three of them', w: [0, 1, 3], uses: 3 },
  snow: { name: 'Snowball', note: 'Bounces off the walls', w: [4, 4, 1] },
  bubble: { name: 'Bubble', note: 'Blocks one hit', w: [6, 3, 1] },
  boom: { name: 'Boom Box', note: 'Blasts everyone near you, missiles too', w: [3, 3, 1] },
  hen: { name: 'Angry Hen', note: 'Flies all the way to the leader', w: [0, 0.6, 2] },
  roar: { name: 'Yeti Roar', note: 'Slows everyone in front', w: [0, 0.8, 2.5] },
  comet: { name: 'Comet Ride', note: 'Unstoppable, drives itself', w: [0, 0, 3] },
};
export const ITEM_IDS = Object.keys(ITEMS);
