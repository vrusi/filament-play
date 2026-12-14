// What E would do where you are standing, if anything. Each kind of thing is
// explained the first time only; after that the hint is just the key.
let action = null;
const learned = new Set();
function updatePrompt() {
  if (waking.active) {
    action = null;
    return showPrompt(waking.prompt);
  }
  const near = world.beacons.find(b => !b.lit && Math.hypot(player.x - b.x, player.z - b.z) < 3.5);
  if (near && !COLD_BEACONS.includes(near.key)) {
    action = { kind: 'beacon', prompt: '<b>E</b> · Touch the beacon', run: () => network.lightBeacon(near) };
  } else action = cast.offer(player) || crossing.offer(player);
  showPrompt(action && (learned.has(action.kind) ? '<b>E</b>' : action.prompt));
  // A cold beacon says so once, by not answering.
  if (near && !action && !learned.has('cold')) {
    learned.add('cold');
    notice('Cold. It does not answer your touch.');
  }
}
