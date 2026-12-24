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
];
export const DRIVERS = [
  { id: 'mowgli', voice: 'kidA', pitch: 1.06, name: 'Mowgli', helmet: '#f5b81f', suit: '#138a7d', hair: '#f0d28a', skin: '#f6cfa8' },
  { id: 'zoe', voice: 'kidB', pitch: 1, name: 'Zoe', helmet: '#e8432e', suit: '#7b3fb5', hair: '#2b1a12', skin: '#8d5a3a' },
  { id: 'finn', voice: 'kidC', pitch: 1, name: 'Finn', helmet: '#e8752c', suit: '#e8662e', hair: '#c4521e', skin: '#f6cfa8' },
  { id: 'rosa', voice: 'kidB', pitch: 0.93, name: 'Rosa', helmet: '#f06ba8', suit: '#2f4fc0', hair: '#3a2014', skin: '#d49a6a' },
  { id: 'gus', voice: 'kidA', pitch: 0.92, name: 'Gus', helmet: '#59b33c', suit: '#d8a22a', hair: '#8a5a2b', skin: '#f2c49a' },
  { id: 'luna', voice: 'kidB', pitch: 1.09, name: 'Luna', helmet: '#8a5cf0', suit: '#1f9fb8', hair: '#14141c', skin: '#e8b98a' },
  { id: 'dex', voice: 'kidC', pitch: 0.92, name: 'Dex', helmet: '#9fb0c2', suit: '#c73535', hair: '#1a120c', skin: '#6b4128' },
  { id: 'pip', voice: 'kidC', pitch: 1.12, name: 'Pip', helmet: '#2f9a4a', suit: '#e0568a', hair: '#e07a2a', skin: '#fad7b8' },
];
export const CLASSES = [
  { id: 'chill', name: 'Chill', note: 'Gentle speed, easygoing rivals', speed: 24, ai: 0.90 },
  { id: 'zippy', name: 'Zippy', note: 'The normal race', speed: 30, ai: 0.965 },
  { id: 'wild', name: 'Wild', note: 'Very fast, rivals play to win', speed: 35.5, ai: 1.0 },
];
export const ASSISTS = [
  { id: 'off', name: 'Off', note: 'You do all the driving' },
  { id: 'smart', name: 'Helper', note: 'Nudges you away from the edges' },
  { id: 'little', name: 'Little Driver', note: 'Goes by itself. Steer when you like, press any button for items' },
];
export const POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
export const ITEMS = {
  juice: { name: 'Rocket Juice', w: [2, 6, 7] },
  juice3: { name: 'Triple Juice', w: [0, 2, 6] },
  snow: { name: 'Snowball', w: [5, 6, 2] },
  hen: { name: 'Homing Hen', w: [1, 6, 4] },
  goo: { name: 'Goo Puddle', w: [7, 3, 0] },
  bubble: { name: 'Bubble', w: [6, 3, 1] },
  roar: { name: 'Yeti Roar', w: [0, 1, 3] },
  comet: { name: 'Comet Ride', w: [0, 0, 4] },
};
export const ITEM_IDS = Object.keys(ITEMS);
