// Everything about how a kart drives is five numbers that always add up to 60: [speed, pickup, corners, grip, weight], 12 being average.
// Karts start at 60; drivers and parts only move points around, so no combination has more than any other. `drive` turns points into handling.
export const STATS = [['speed', 'Speed', 'How fast it goes flat out'], ['accel', 'Pickup', 'Gets going quickly, and boosts last longer'], ['turn', 'Corners', 'Turns sharply and drifts faster'], ['grip', 'Grip', 'Holds speed while steering, on grass, oil and syrup'], ['weight', 'Weight', 'Shoves others and shakes off hits']], TOTAL = 60;
/** How heavy a racer is belongs to the racer: karts and parts only trim it. Every one of these gives something for everything it takes, and the numbers come from `node art/balance.mjs weights`.
 * speed/accel/turn/weight multiply what the points come to; fall = how fast it drops once it is on the way down; wide = how far the back steps out in a drift; dizzy = how long a hit lasts; shove = how much harder it is to push, steer = how quickly the wheels answer, keep = how long speed above its best lasts. */
export const WEIGHTS = {
  light: { id: 'light', name: 'Light', note: 'Away first, turns on a coin, floats a long way. Easily shoved, soon back up to speed', speed: 0.982, accel: 1.18, turn: 1.04, fall: 0.72, wide: 0.7, dizzy: 0.72, shove: 0.62, steer: 12, keep: 0.92 },
  medium: { id: 'medium', name: 'Medium', note: 'A bit of everything, and no bad habits', speed: 1, accel: 1, turn: 1, fall: 1, wide: 1, dizzy: 1, shove: 1, steer: 9.5, keep: 1 },
  heavy: { id: 'heavy', name: 'Heavy', note: 'Slow to get going, fastest flat out. Big wide drifts, shoves everybody, lands with a thump', speed: 1.016, accel: 0.85, turn: 0.965, fall: 1.18, wide: 1.6, dizzy: 1.12, shove: 1.6, steer: 7.6, keep: 1.4, stamp: true },
};
export const KARTS = [
  { id: 'cart', name: 'Grocery Rocket', pts: [12, 12, 12, 12, 12], color: '#e8432e' },
  { id: 'coop', name: 'Chicken Coop', pts: [14, 10, 10, 11, 15], color: '#b4622a' },
  { id: 'tub', name: 'Bubble Tub', pts: [11, 14, 14, 11, 10], color: '#8fd3e8' },
  { id: 'dog', name: 'Hot Dog', pts: [13, 11, 11, 12, 13], color: '#e79a3c' },
  { id: 'barrel', name: 'Pirate Barrel', pts: [15, 9, 9, 11, 16], color: '#7a4b28' },
  { id: 'jet', name: 'Cardboard Jet', pts: [13, 12, 13, 12, 10], color: '#d3a263' },
  { id: 'skate', name: 'Roller Skate', pts: [10, 15, 15, 11, 9], color: '#f06ba8' },
  { id: 'taco', name: 'Taco Truck', pts: [12, 11, 13, 11, 13], color: '#f2bf3a' },
  { id: 'truck', name: 'Fire Engine', pts: [14, 10, 10, 12, 14], color: '#d8262c' },
  { id: 'sub', name: 'Tin Submarine', pts: [11, 13, 13, 12, 11], color: '#f0a81f' },
];
// Three slots of parts. Every row adds up to nothing: what one stat gains, others give.
export const PARTS = {
  wheels: { name: 'Wheels', list: [
    { id: 'stock', name: 'Own Wheels', note: 'The ones it came with', pts: [0, 0, 0, 0, 0] },
    { id: 'donut', name: 'Doughnuts', note: 'Light, springy and freshly iced', pts: [0, 2, 0, -1, -1] },
    { id: 'paw', name: 'Monster Paws', note: 'Claws dig in anywhere', pts: [0, -1, -1, 2, 0] },
    { id: 'vinyl', name: 'Vinyl Records', note: 'Smooth, fast and a bit slippery', pts: [2, 0, 0, -2, 0] },
    { id: 'cutter', name: 'Pizza Cutters', note: 'Slices through corners', pts: [0, 0, 2, -1, -1] },
    { id: 'cheese', name: 'Cheese Wheels', note: 'Big, heavy and hard to stop', pts: [1, -2, -1, 0, 2] },
  ] },
  engine: { name: 'Engine', list: [
    { id: 'stock', name: 'Own Engine', note: 'Nothing fancy', pts: [0, 0, 0, 0, 0] },
    { id: 'popcorn', name: 'Popcorn Popper', note: 'Pops off the line', pts: [-1, 2, 0, 0, -1] },
    { id: 'hamster', name: 'Hamster Power', note: 'Small, nimble, runs on seeds', pts: [0, 1, 1, 0, -2] },
    { id: 'kettle', name: 'Rocket Kettle', note: 'Slow to boil, then hang on', pts: [2, -2, 0, 0, 0] },
    { id: 'volcano', name: 'Pocket Volcano', note: 'Hot, heavy and not keen on corners', pts: [1, 0, -2, 0, 1] },
    { id: 'fan', name: 'Swamp Fan', note: 'Blows you round bends and through mud', pts: [-2, 0, 1, 1, 0] },
  ] },
  extra: { name: 'Extra', list: [
    { id: 'stock', name: 'Nothing', note: 'Keep it simple', pts: [0, 0, 0, 0, 0] },
    { id: 'fin', name: 'Shark Fin', note: 'Cuts the air. Scares the ducks', pts: [1, 0, 1, -1, -1] },
    { id: 'duck', name: 'Lucky Duck', note: 'Floats over the rough stuff', pts: [-1, 1, 0, 1, -1] },
    { id: 'anvil', name: 'Anvil', note: 'Nobody will push you about', pts: [0, -2, -1, 0, 3] },
    { id: 'plunger', name: 'Plungers', note: 'Suction. Lots of suction', pts: [-2, -1, 1, 2, 0] },
    { id: 'balloon', name: 'Balloons', note: 'So light it nearly takes off', pts: [0, 2, 1, 0, -3] },
  ] },
};
export const SLOTS = Object.keys(PARTS), partOf = (slot, id) => PARTS[slot].list.find((p) => p.id === id) ?? PARTS[slot].list[0];
// w = light, medium or heavy. st = points a driver moves about, in the same order as a kart's (heavy drivers shove, light ones get away quickly). catch = what they say on the character select. ai = how they race when the computer drives:
// short/split = chance of taking a shortcut or second route, wob = weaving, drift = how eagerly they slide (1 = normal), bully = leans on neighbours,
// block = moves in front of whoever is behind, tail = hunts slipstreams, coin = goes for coins, hold = how long items are kept, dodge = how early they see trouble.
export const DRIVERS = [
  { id: 'mowgli', w: 'medium', voice: 'mowgli', name: 'Mowgli', trait: 'Explorer. Loves the side roads', helmet: '#f5b81f', skin: '#f6cfa8', catch: 'Follow me! I know a shortcut!', more: ['Adventure time! Hold on tight!', 'Secret road! Shh, don’t tell!', 'Ready, steady, zoomies!'], st: [0, 0, 0, 0, 0], ai: { split: 0.75, short: 0.5 } },
  { id: 'mads', w: 'light', voice: 'mads', name: 'Mads', trait: 'Daredevil. Never misses a shortcut', helmet: '#e8752c', skin: '#fbd9bd', catch: 'Blink and you’ll miss me!', more: ['Last one there is a soggy sandwich!', 'Catch me if you can!', 'I only have one speed: fast!'], st: [-2, 1, 1, 1, -1], ai: { short: 0.85, split: 0.4, drift: 1.2, hold: 0.7 } },
  { id: 'luna', w: 'light', voice: 'dog', name: 'Luna', trait: 'Chaser. Sticks to your tail', helmet: '#5d5a5e', skin: '#3a3638', catch: 'Woof! (Throw the stick!)', more: ['Woof woof! (Is that a squirrel?)', 'Arf! (Race you to the park)', 'Ruff! (Best. Day. Ever.)'], st: [-1, 1, 1, 1, -2], ai: { tail: 1, short: 0.35, split: 0.3 } },
  { id: 'robot', w: 'heavy', voice: 'robot', name: 'Robot', trait: 'Precise. Drives the perfect line', helmet: '#9fb0c2', skin: '#c9d2dc', catch: 'Calculating… You lose. Beep boop.', more: ['Scanning track. Fun detected.', 'I have calculated every corner. Twice.', 'Please keep arms and legs inside your human.'], st: [1, -1, 0, -1, 1], ai: { wob: 0, short: 0.6, split: 0.2, dodge: 1.4 } },
  { id: 'trex', w: 'heavy', voice: 'rex', name: 'T Rex', trait: 'Bully. Shoves anyone alongside', helmet: '#2f9a4a', skin: '#5fa83e', catch: 'RAAAWR! (Little arms, big plans)', more: ['GRRRR! (I skipped breakfast)', 'ROAR! (Hug me. If you can)', 'RAWR! (Extinct? Not today)'], st: [1, -2, -1, 0, 2], ai: { bully: 1, short: 0.3, split: 0.3, hold: 0.6, dodge: 0.7 } },
  { id: 'chicken', w: 'light', voice: 'hen', name: 'Chicken', trait: 'Panicker. Weaves all over the road', helmet: '#fff3d6', skin: '#fffaf0', catch: 'Bawk! (I meant to do that)', more: ['Cluck cluck! (Which way is forward?)', 'Bok bok! (I crossed the road. Twice)', 'Buck-AWK! (Nobody panic!)'], st: [-1, 2, 1, 0, -2], ai: { wob: 2, short: 0.4, split: 0.5, hold: 0.35, dodge: 1.6 } },
  { id: 'nick', w: 'medium', voice: 'nick', name: 'Uncle Nick', trait: 'Fire fighter. Calm, saves items for defence', helmet: '#d8262c', skin: '#eebf98', catch: 'Stand back! I’m coming in hot!', more: ['Somebody call for a hero?', 'Boots on, sirens on, let’s roll!', 'Safety first. Then speed!'], st: [0, -1, -1, 1, 1], ai: { hold: 2, block: 0.4, short: 0.4, split: 0.3, dodge: 1.5 } },
  { id: 'patrick', w: 'medium', voice: 'patrick', name: 'Uncle Patrick', trait: 'Wild card. Nobody knows what’s next', helmet: '#8a5cf0', skin: '#f0c8a4', catch: 'Guten Tag! Uncle Patrick is here!', more: ['Is this the road to the party?', 'My beard is fast and my kart is faster!', 'Today we drive with the heart!'], st: [0, 0, 1, -1, 0], ai: { wild: 1, wob: 1.8, short: 0.7, split: 0.7, hold: 0.2, drift: 1.35 } },
  { id: 'adam', w: 'heavy', voice: 'adam', name: 'Uncle Adam', trait: 'Muscle. Hard to pass, harder to move', helmet: '#ff5f4a', skin: '#e2a878', catch: 'Never skip leg day!', more: ['These arms were made for steering!', 'Warm up’s over. Let’s go!', 'I eat hills for breakfast!'], st: [2, -2, -1, -1, 2], ai: { block: 1, short: 0.2, split: 0.3, drift: 0.8 } },
  { id: 'bluejay', w: 'light', voice: 'fish', name: 'Blue Jay', trait: 'Drifter. Slides through every bend', helmet: '#2f6df0', skin: '#2f6df0', catch: 'Blub blub! (Let’s make waves)', more: ['Glub! (Just keep drifting)', 'Bloop! (Something smells fishy)', 'Splish! (I brought my own water)'], st: [-1, 0, 2, 0, -1], ai: { drift: 1.7, short: 0.5, split: 0.5 } },
  { id: 'bear', w: 'heavy', voice: 'bear', name: 'Bear', trait: 'Collector. Can’t resist a coin', helmet: '#a8703c', skin: '#b67c45', catch: 'Who wants a bear hug?', more: ['Last one home does the washing up!', 'I packed snacks for the whole race!', 'Slow and steady? Not today!'], st: [-1, 0, 0, 0, 1], ai: { coin: 1, short: 0.25, split: 0.55, hold: 1.4 } },
  { id: 'sarah', w: 'medium', voice: 'sarah', name: 'Auntie Sarah', trait: 'The boss. Leads and won’t let you by', helmet: '#e0418c', skin: '#f7d2b4', catch: 'I’m the boss here!', more: ['Meeting’s at the finish line. Don’t be late!', 'I had this won before breakfast.', 'Watch and take notes, everybody.'], st: [1, 0, 0, -1, 0], ai: { block: 0.8, hold: 1.3, short: 0.4, split: 0.3, wob: 0.5 } },
  { id: 'naomi', w: 'light', voice: 'naomi', name: 'Naomi', trait: 'Witch. Finds every portal and shortcut', helmet: '#7a3fd0', skin: '#f3cdb0', catch: 'Fancy a little magic?', more: ['I saw this race in my crystal ball.', 'Eye of newt, wheel of kart!', 'Watch closely. Now I’m gone!'], st: [-1, 1, 1, 0, -1], ai: { short: 0.9, split: 0.5, drift: 1.2, hold: 0.8 } },
  { id: 'horse', w: 'heavy', voice: 'horse', name: 'Jet', trait: 'Black horse. Unbeatable flat out', helmet: '#23222b', skin: '#26232c', catch: 'Neigh! (Eat my dust)', more: ['Neigh! (Hold your horses. I can’t)', 'Whinny! (Carrots at the finish)', 'Snort! (I was born to gallop)'], st: [2, -2, -1, 0, 1], ai: { tail: 1, drift: 0.9, short: 0.25, split: 0.35, dodge: 1.3 } },
  { id: 'grandpa', w: 'medium', voice: 'grandpa', name: 'Grandpa', trait: 'Mushroom farmer. Completely bonkers', helmet: '#d8962e', skin: '#f2c3a0', catch: 'Hold my dentures!', more: ['I’ve got slippers faster than you!', 'Back in my day, we had no steering wheels!', 'Who’s driving? Oh! It’s me!'], st: [0, 1, 0, -1, 0], ai: { wild: 1, wob: 1.7, hold: 0.3, short: 0.6, split: 0.6, drift: 1.4 } },
  { id: 'matt', w: 'medium', voice: 'matt', name: 'Matt', trait: 'Chill thrill seeker. If it’s steep, he’s sending it', helmet: '#ff8a2a', skin: '#eebb90', catch: 'Hey. Let’s send it.', more: ['Steep? Nah. That’s just a fun hill.', 'First tracks, baby!', 'Smell that? That’s powder.'], st: [-1, 0, 1, 1, -1], ai: { short: 0.8, split: 0.6, drift: 1.45, hold: 1.2, wob: 0.6 } },
  { id: 'iver', w: 'light', voice: 'iver', name: 'Iver', trait: 'Elf. Light as a leaf, quick as an arrow', helmet: '#e8752c', skin: '#f6d0ac', catch: 'Straight as an arrow!', more: ['The forest is fast today!', 'I can hear the finish line from here!', 'Pointy ears, pointy turns!'], st: [0, 1, 1, -1, -1], ai: { short: 0.7, split: 0.7, dodge: 1.4 } },
  { id: 'elias', w: 'light', voice: 'elias', name: 'Elias', trait: 'Frog. Leaps before he looks', helmet: '#5cc23a', skin: '#f9d6ba', catch: 'Ribbit! Hop to it!', more: ['Jump first, think later!', 'Lily pads, here I come!', 'Anybody seen a fly?'], st: [-2, 2, 1, 0, -1], ai: { wob: 1.4, short: 0.5, split: 0.8, hold: 0.6 } },
  { id: 'olive', w: 'light', voice: 'olive', name: 'Olive', trait: 'Princess. Everybody else can wait', helmet: '#8a5ad8', skin: '#f9d8be', catch: 'Make way for the princess!', more: ['Princesses do not wait at corners!', 'Sparkles on! Ready!', 'You may all follow me!'], st: [-1, 0, 0, 2, -1], ai: { block: 0.6, coin: 0.8, hold: 1.2, split: 0.5 } },
  { id: 'emerson', w: 'medium', voice: 'emerson', name: 'Emerson', trait: 'Hockey star. Checks you into the boards', helmet: '#f4f6f8', skin: '#eec29c', catch: 'He shoots, he scores!', more: ['Laces tight, sticks down!', 'Overtime is my time!', 'Ice in my veins, baby!'], st: [0, -1, 1, -1, 1], ai: { bully: 0.8, drift: 1.3, short: 0.4, split: 0.4 } },
  { id: 'pearson', w: 'medium', voice: 'pearson', name: 'Pearson', trait: 'Rock star. Louder, faster, no brakes', helmet: '#e8263c', skin: '#eec4a0', catch: 'Are you ready to rock?', more: ['Make some noise!', 'My kart only has one volume: loud!', 'This one’s for the fans in the back!'], st: [1, 1, -1, -1, 0], ai: { short: 0.6, split: 0.5, drift: 1.35, hold: 0.4 } },
  { id: 'tyler', w: 'medium', voice: 'tyler', name: 'Uncle Tyler', trait: 'John Bunyan. Steady wheels on a long road', helmet: '#46414a', skin: '#f0c6a2', catch: 'Onward, pilgrims! Read the road!', more: ['The road goes up! So do we!', 'A light heart makes a fast kart!', 'There is a story round every bend!'], st: [1, -2, 0, 2, -1], ai: { wob: 0.4, hold: 1.6, short: 0.3, split: 0.5, dodge: 1.3 } },
  { id: 'serge', w: 'heavy', voice: 'serge', name: 'Uncle Serge', trait: 'On the run. He is not going back', helmet: '#22242c', skin: '#eebc98', catch: 'You’ll never catch me!', more: ['I was in the library the whole time.', 'New plan. Same as the old plan. Drive!', 'Nobody saw nothing.'], st: [1, -1, -1, -1, 2], ai: { block: 0.6, short: 0.75, split: 0.3, dodge: 1.2 } },
  { id: 'dave', w: 'medium', voice: 'dave', name: 'Dr Dave', trait: 'Doctor. Runs on coffee and good advice', helmet: '#3f9fc8', skin: '#efc3a0', catch: 'The doctor will see you now!', more: ['Take two laps and call me in the morning!', 'Coffee first. Then speed.', 'Right, who ordered the fast one?'], st: [0, 1, 0, 0, -1], ai: { wob: 0.7, hold: 0.5, dodge: 1.5, drift: 1.2, split: 0.5 } },
];
/** Points for a kart with its driver and parts aboard: always 60 in all. */
export const points = (kart, driver, parts = {}) => kart.pts.map((p, i) => p + (driver.st?.[i] ?? 0) + SLOTS.reduce((a, q) => a + partOf(q, parts[q]).pts[i], 0));
/** What one point is worth. Worked out with `node art/balance.mjs stats` so that a point is worth the same whichever stat it goes to. */
export const WORTH = { speed: 0.0044, accel: 0.04, turn: 0.018, grip: 1, weight: 0.13 };
/** Points into handling, 1 = average. Far from average each further point does a little less. */
export function combine(kart, driver, parts) { const p = points(kart, driver, parts), o = {}; STATS.forEach(([id], i) => { const d = 9 * Math.tanh((p[i] - 12) / 9); o[id] = id === 'grip' ? d * WORTH.grip : 1 + d * WORTH[id]; }); const w = (o.w = WEIGHTS[driver.w] ?? WEIGHTS.medium); o.speed *= w.speed; o.accel *= w.accel; o.turn *= w.turn; o.weight = Math.max(0.3, o.weight) * w.shove; return o; }
/** A computer driver's choice of parts. */
export const randomParts = (rnd = Math.random) => Object.fromEntries(SLOTS.map((q) => [q, PARTS[q].list[Math.floor(rnd() * PARTS[q].list.length)].id]));
export const CLASSES = [
  { id: 'chill', name: 'Chill', note: 'Gentle speed, easygoing rivals', speed: 24, ai: 0.885, band: [0.1, 0.02], ease: 700 },
  { id: 'zippy', name: 'Zippy', note: 'The normal race', speed: 27, ai: 0.94, band: [0.13, 0.03], ease: 480 },
  { id: 'wild', name: 'Wild', note: 'Very fast, rivals play to win', speed: 35.5, ai: 0.975, band: [0.08, 0.04], ease: 800 },
];
export const ASSISTS = [
  { id: 'off', name: 'Off', note: 'You do all the driving' },
  { id: 'smart', name: 'Helper', note: 'Goes by itself. You steer, and it keeps you on the road' },
  { id: 'little', name: 'Little Driver', note: 'Drives itself and keeps up. Steer if you like, any button uses items' },
];
export const POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2];
// w = how likely each is for the leader, the middle of the pack and last place
export const ITEMS = {
  soda: { name: 'Soda Can', note: 'Shake, open, whoosh', w: [2, 6, 6] },
  soda3: { name: 'Triple Soda', note: 'Three small cans, three boosts', w: [0, 2, 5], uses: 3 },
  banana: { name: 'Banana', note: 'Hold it behind as a shield, let go to drop it, push up to throw', w: [8, 3, 0] },
  banana3: { name: 'Banana Bunch', note: 'Three to leave lying about', w: [4, 2, 0], uses: 3 },
  sling: { name: 'Slingshot', note: 'Three quick balls that bounce off the barriers', w: [3, 5, 2], uses: 3 },
  missile: { name: 'Missile', note: 'Hunts the kart in front. Hop over it to dodge', w: [0, 6, 4] },
  missile3: { name: 'Triple Missile', note: 'Three of them', w: [0, 1, 3], uses: 3 },
  snow: { name: 'Snowball', note: 'Bounces off the walls', w: [4, 4, 1] },
  bubble: { name: 'Bubble', note: 'Blocks one hit', w: [6, 3, 1] },
  boom: { name: 'Boom Box', note: 'Blasts everyone near you, missiles too', w: [3, 3, 1] },
  hen: { name: 'Angry Hen', note: 'Flies all the way to the leader', w: [0, 0.6, 2] },
  roar: { name: 'Yeti Roar', note: 'Slows everyone in front', w: [0, 0.8, 2.5] },
  potato: { name: 'Hot Potato', note: 'It ticks! Bump somebody to pass it on before it blows', w: [0, 3, 2] },
  sheep: { name: 'Stampede', note: 'Sheep charge at everybody in front of you', w: [0, 2.6, 2] },
  bees: { name: 'Bee Buddies', note: 'Three guards sting anyone who comes close and stop shots', w: [4, 2, 0] },
  clock: { name: 'Time Bubble', note: 'Slow motion for everybody inside, except you', w: [2, 2.6, 1.4] },
  swap: { name: 'Switcheroo', note: 'Change places with the racer in front', w: [0, 1, 2.2] },
  comet: { name: 'Comet Ride', note: 'Unstoppable, drives itself', w: [0, 0, 3] },
};
export const ITEM_IDS = Object.keys(ITEMS);
