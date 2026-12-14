// Vell villages, grown as one plant: homes joined by living stems overhead.
// Each cell has a stem leaving it, or not, on each of its four sides, and wave
// function collapse makes sure that every stem meets another.

// Grid across, metres per cell, height of the stems (above the camera) and size of a home.
const VILLAGE = { cells: 7, cell: 4, height: 5.8, home: 1.4 };
const VILLAGES = ['paleward', 'brightfall', 'lowhum']; // Undergold is composed by hand

// A piece is four bits: a stem to the north, east, south and west.
const arms = mask => [0, 1, 2, 3].filter(d => mask & (1 << d));
const PIECES = compatible(Array.from({ length: 16 }, (_, m) => m),
  (a, b, d) => ((a >> d) & 1) === ((b >> ((d + 2) % 4)) & 1));
// How often each shape is chosen: nothing, a home at the end of a stem, a run or
// a bend, a fork, a crossing.
const pieceWeight = mask => [4, 3.5, mask === 5 || mask === 10 ? 2 : 1.4, 0.8, 0.2][arms(mask).length];

// Cells joined to each other by stems, as lists.
function joined(cells, size) {
  const seen = new Set();
  return cells.flatMap((mask, i) => {
    if (!mask || seen.has(i)) return [];
    const group = [i];
    seen.add(i);
    for (const at of group) {
      for (const d of arms(cells[at])) {
        const next = at + DIRS[d][0] + DIRS[d][1] * size;
        if (!seen.has(next)) { seen.add(next); group.push(next); }
      }
    }
    return [group];
  });
}

// `open(x, z)` says what may stand in a cell: 'nothing', 'stems' only, or 'any'.
// Returns the pieces of the largest village found in a few tries.
function planVillage(rand, open) {
  const n = VILLAGE.cells;
  const start = Array.from({ length: n * n }, (_, i) => {
    const x = i % n, z = (i / n) | 0, use = open(x, z);
    let bits = 0;
    for (let mask = 0; mask < 16; mask++) {
      const off = DIRS.some(([dx, dz], d) => mask & (1 << d) && (x + dx < 0 || z + dz < 0 || x + dx >= n || z + dz >= n));
      const stands = use === 'any' || mask === 0 || (use === 'stems' && arms(mask).length === 2);
      if (!off && stands) bits |= 1 << mask;
    }
    return bits;
  });
  let best = [], most = -1;
  for (let attempt = 0; attempt < 16 && most < 7; attempt++) {
    const cells = solveWFC(rand, { size: n, compat: PIECES, start, weightAt: (x, z, mask) => pieceWeight(mask) });
    for (const group of joined(cells, n)) {
      const homes = group.filter(i => arms(cells[i]).length === 1).length;
      if (homes > most) { most = homes; best = cells.map((mask, i) => (group.includes(i) ? mask : 0)); }
    }
  }
  return best;
}

// Grows one village round a settlement. Returns what wakes its windows.
function createVillage(key, rand, { heightAt, life, colliders, decor, looks, routes }) {
  const anchor = ANCHORS[key], centre = tileCenter(anchor.x, anchor.z), n = VILLAGE.cells, half = (n - 1) / 2;
  const at = i => ({ x: centre.x + (i % n - half) * VILLAGE.cell, z: centre.z + (((i / n) | 0) - half) * VILLAGE.cell });
  const onRoad = i => routes.has((anchor.z + ((i / n) | 0) - half) * SIZE + anchor.x + i % n - half);
  const cells = planVillage(rand, (x, z) => {
    const i = z * n + x, spot = at(i);
    const taken = [GRANDMOTHER, OLD_POD].some(p => Math.hypot(spot.x - p.x, spot.z - p.z) < 5);
    if (taken || Math.max(Math.abs(x - half), Math.abs(z - half)) <= 1) return 'nothing'; // the square by the beacon
    return onRoad(i) || heightAt(spot.x, spot.z) < WATER_Y + 0.3 ? 'stems' : 'any';
  });

  const window = `window-${key}`;
  looks[window] = bright(0x2c2648);
  const top = i => {
    const spot = at(i);
    return new THREE.Vector3(spot.x, Math.max(heightAt(spot.x, spot.z), WATER_Y) + VILLAGE.height, spot.z);
  };
  const turn = new THREE.Quaternion(), forward = new THREE.Vector3(0, 0, 1);
  // A stem from a to b, drooping a little.
  const stem = (a, b) => {
    const along = b.clone().sub(a);
    turn.setFromUnitVectors(forward, along.clone().normalize());
    decor.put('beam', 'leaf', new THREE.Matrix4().compose(a, turn, new THREE.Vector3(1, 1, along.length())), at.spot);
    // A leaf or two hanging from it.
    for (const share of [0.35, 0.8]) {
      if (rand() < 0.4) continue;
      const from = a.clone().addScaledVector(along, share);
      decor.put('leaf', 'leaf', placed(from.x, from.y - 0.25, from.z, Math.PI - 0.4 + rand() * 0.8, rand() * 6, 0, 0.35 + rand() * 0.25), at.spot);
    }
  };
  const hanging = (from, size) => {
    decor.put('bud', 'shell', placed(from.x, from.y - size * 3.2, from.z, 0, rand() * 6, 0, size), at.spot);
    decor.put('bead', 'spark', placed(from.x, from.y - size * 0.1, from.z, 0, 0, 0, 0.09), at.spot);
  };
  const doorway = (x, y, z, facing, size) => decor.put('opening', window,
    placed(x + Math.sin(facing) * size * 1.04, y + size * 0.8, z + Math.cos(facing) * size * 1.04, 0, facing, 0, size * 0.34, size * 0.66, size * 0.12), at.spot);

  cells.forEach((mask, i) => {
    if (!mask) return;
    const spot = at(i), node = top(i), ways = arms(mask);
    const ground = node.y - VILLAGE.height;
    at.spot = spot; // everything in one cell rises out of the fog together
    // Each half of a stem meets its neighbour's in the middle of the shared edge.
    for (const d of ways) stem(node, node.clone().add(top(i + DIRS[d][0] + DIRS[d][1] * n)).multiplyScalar(0.5));
    if (ways.length === 1) {
      // A home: a bud that the end of a stem comes down to, door towards the square.
      const size = VILLAGE.home * (0.9 + rand() * 0.2), facing = Math.atan2(centre.x - spot.x, centre.z - spot.z);
      stem(node, new THREE.Vector3(spot.x, ground + size * 2.9, spot.z));
      decor.put('bud', 'shell', placed(spot.x, ground, spot.z, 0, facing, 0, size), spot);
      decor.put('collar', 'leaf', placed(spot.x, ground, spot.z, 0, facing, 0, size), spot);
      doorway(spot.x, ground, spot.z, facing, size);
      colliders.push({ x: spot.x, z: spot.z, r: size + 0.2 });
      life.push({ x: spot.x, z: spot.z });
      return;
    }
    if (!onRoad(i) && ground > WATER_Y + 0.2) {
      decor.put('stem', 'stem', placed(spot.x, ground - 0.2, spot.z, 0, rand() * 6, 0, 3.2, VILLAGE.height + 0.2, 3.2), spot);
      colliders.push({ x: spot.x, z: spot.z, r: 0.35 });
    }
    if (ways.length > 2) decor.put('crown', 'crown', placed(spot.x, node.y, spot.z, 0, rand() * 6, 0, 1.3), spot);
    else if (rand() < 0.6) hanging(node, 0.3 + rand() * 0.18);
  });

  let lit = false;
  return beacons => {
    if (lit || !beacons.find(b => b.key === key).lit) return;
    lit = true;
    looks[window].color.set(0xffc766);
  };
}
