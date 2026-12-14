// Sizes, colours and the hand-placed map. Change these to reshape the game.

const SIZE = 48; // tiles per side
const TILE = 4;  // metres per tile
const HALF = SIZE * TILE / 2;
const WATER_Y = -0.45;

const COLORS = {
  skyTop: 0x141a33, skyLow: 0x2a3566, ground: 0x2b2946, groundLight: 0x454070,
  pearl: 0xece6f2, lilac: 0xb8a6d9, gold: 0xe8c46a,
  filament: 0xfff1c9, water: 0x3d5c9e,
};

// Hand-placed anchors, in tile coordinates. WFC fills in everything between.
const ANCHORS = {
  paleward:   { x: 8,  z: 38, name: 'Paleward' },
  undergold:  { x: 18, z: 29, name: 'Undergold' },
  ridge:      { x: 27, z: 22, name: 'The ridge' },
  brightfall: { x: 34, z: 14, name: 'Brightfall' },
  lowhum:     { x: 38, z: 29, name: 'Lowhum' },
  flower:     { x: 41, z: 7,  name: 'The highest flower' },
};
const ROUTES = [['paleward', 'undergold'], ['undergold', 'ridge'], ['ridge', 'brightfall'],
                ['ridge', 'lowhum'], ['brightfall', 'flower']];

const SETTLEMENTS = ['paleward', 'undergold', 'brightfall', 'lowhum'];
// These cannot be touched awake: a thread has to reach them. Every other beacon wakes only by touch.
const COLD_BEACONS = ['brightfall', 'lowhum'];

// Where the grandmother sits, in metres: beside the walk from Paleward to Undergold.
const GRANDMOTHER = { x: -39, z: 43 };

// The Hush storm on the ridge path, and what you can find around it.
const STORM = {
  seconds: 45,      // how long it lasts
  outside: 12,      // seconds you can stand outside the light
  beacon: 12,       // metres of shelter around a lit beacon
  lantern: 7,       // and around a lit pod by the road
  parting: 10,      // how long, and how wide, the fog stands back from you halfway
  trigger: 14,      // how close to the ridge sets it off
};
const DAWN_SPOT = { x: 30, z: -1 }; // beside the path from the ridge to Lowhum
const OLD_POD = { x: 57, z: 29 };

// The Zirevi planet, as seen from the moon.
const PLANET = { x: 140, y: 95, z: -430 };

// Old beacons nobody has touched since the Quiet, in metres. Touch one awake and its
// threads grow round the Hush to the cold beacon beyond.
const FORGOTTEN = [
  { key: 'stem', name: 'An old beacon', x: 16, z: -42 },     // reaches Brightfall
  { key: 'ridgetop', name: 'An old beacon', x: 60, z: 0 },   // reaches Lowhum, from above
];

// Pattern-readers' marks, in metres, that only show near you. They lead off the
// roads lost in the Hush to the forgotten beacons.
const MARK_TRAILS = [
  [[12, -11], [6, -16], [2, -23], [4, -31], [10, -38]],
  [[20, -9], [28, -9], [36, -8], [44, -7], [52, -4]],
];
const MARK_SIGHT = 6; // how close you must be to see one

// The Cold Ring, the dead Zirevi gate at the highest flower.
const GATE = { radius: 2.6, wake: 4 }; // seconds to fill with light

// The colour of a Vell's light works like a tone of voice.
const MOODS = {
  calm: 0x9fc4ff, pale: 0xdfe8ff, gold: 0xffd27a, violet: 0xa98bff,
  hardViolet: 0x8b4dff, dimViolet: 0x6f5ca8, dim: 0x7c86a8, none: 0x30344a,
};

// Patches of dense Hush, in metres. Filament cannot grow into them.
// The old roads to Brightfall and Lowhum are lost in them.
const HUSH_PATCHES = [
  { x: 24, z: -22, r: 12 },
  { x: 37, z: 8, r: 11 },
  { x: 37, z: 36, r: 11 },
];
const inHush = (x, z, margin = 0) => HUSH_PATCHES.some(p => Math.hypot(x - p.x, z - p.z) < p.r + margin);
