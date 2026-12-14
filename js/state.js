// What a save remembers, how it is put back, and when the game saves by itself.

let character = { ...DEFAULT_CHARACTER };
let played = 0; // seconds
let autosaveDue = false, savedBeacons = 0;

// Why saving is not possible right now, or null.
function saveBlocked() {
  if (!store.available) return 'This browser will not store saves.';
  if (cast.talking) return 'Not in the middle of a conversation.';
  if (waking.active) return 'Not until you are on your feet.';
  if (storm.active) return 'Not while the Quiet is on you.';
  if (crossing.phase === 'through') return 'Not in the middle of crossing.';
  return null;
}

function placeName() {
  if (crossing.phase === 'arrived') return 'Across the Cold Ring';
  const from = a => { const m = tileCenter(a.x, a.z); return Math.hypot(player.x - m.x, player.z - m.z); };
  return Object.values(ANCHORS).sort((a, b) => from(a) - from(b))[0].name;
}

const snapshot = () => ({
  version: SAVE_VERSION, saved: Date.now(), place: placeName(), played, seed, character,
  player: { x: player.x, y: player.y, z: player.z }, view: { ...view }, facing: hero.rotation.y,
  lit: network.order, marks: world.marks.shown, story: cast.story, log: talkLog.entries,
  storm: storm.happened, gate: crossing.phase, learned: [...learned],
});

function restore(data) {
  character = { ...DEFAULT_CHARACTER, ...data.character }; // older saves lack newer choices
  buildHero();
  seed = data.seed;
  loadWorld(data.lit);
  played = data.played;
  Object.assign(player, data.player, { vy: 0, grounded: true });
  Object.assign(view, data.view);
  hero.rotation.y = data.facing;
  world.marks.restore(data.marks);
  storm.happened = data.storm;
  crossing.restore(data.gate, player);
  cast.restore(data.story, player);
  talkLog.restore(data.log);
  for (const kind of data.learned) learned.add(kind);
}

// Saves at each beacon and after each conversation, as soon as saving is possible.
function autosave() {
  if (cast.talking || network.order.length !== savedBeacons) autosaveDue = true;
  savedBeacons = network.order.length;
  if (!autosaveDue || saveBlocked()) return;
  autosaveDue = false;
  writeSlot(AUTO_SLOT, snapshot());
}
