// The living network in one world: its threads and beacons.

function createNetwork(scene, world, rand) {
  const threads = [];
  const nodes = []; // every thread node that has appeared so far
  let checked = 0;  // how many of them have been checked against the cold beacons
  // Keys in the order they were woken. Waking them again in this order regrows the same threads.
  const order = [];

  function add(list, seconds) {
    const growth = createThreads(world, list, seconds, n => nodes.push(n));
    threads.push(growth);
    scene.add(growth.mesh);
  }

  // Anything with x, z and light() can be woken: beacons, and the gate.
  function lightBeacon(beacon, instant = false) {
    if (order.includes(beacon.key)) return;
    order.push(beacon.key);
    beacon.light();
    revealCircle(beacon.x, beacon.z, 12);
    add(growFromBeacon(world, rand, beacon), instant ? 0 : GROWTH.seconds);
  }

  // A cold beacon wakes when a thread touches it.
  function wakeBeacons() {
    for (const b of world.beacons) {
      if (!b.lit && COLD_BEACONS.includes(b.key) && nodes.some(n => Math.hypot(n.x - b.x, n.z - b.z) < 3.5)) lightBeacon(b);
    }
  }

  function update(dt) {
    for (const t of threads) t.update(dt);
    if (nodes.length !== checked) {
      checked = nodes.length;
      wakeBeacons();
    }
  }

  function dispose() {
    for (const t of threads) { scene.remove(t.mesh); t.mesh.dispose(); }
  }

  // Once you are across, the moon's threads stay behind.
  function hide() {
    for (const t of threads) t.mesh.visible = false;
  }

  return { order, lightBeacon, update, hide, dispose };
}
