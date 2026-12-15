// Vell villages, grown as one plant: homes joined by living stems overhead.
// Each cell has a stem leaving it, or not, on each of its four sides. The pieces
// were laid by wave function collapse (tools/bake/villages.js) so that every stem meets another.

// Grid across, metres per cell, height of the stems (above the camera) and size of a home.
const VILLAGE = { cells: 7, cell: 4, height: 5.8, home: 1.4 };
const VILLAGES = ['paleward', 'brightfall', 'lowhum']; // Undergold is composed by hand

// A piece is four bits: a stem to the north, east, south and west.
const arms = mask => [0, 1, 2, 3].filter(d => mask & (1 << d));

// Where the cells of a village stand: `at(i)` is the middle of cell i, `onRoad(i)` says whether a road runs through it.
function villageGrid(key, routes) {
  const anchor = ANCHORS[key], centre = tileCenter(anchor.x, anchor.z), n = VILLAGE.cells, half = (n - 1) / 2;
  return {
    centre, half,
    at: i => ({ x: centre.x + (i % n - half) * VILLAGE.cell, z: centre.z + (((i / n) | 0) - half) * VILLAGE.cell }),
    onRoad: i => routes.has((anchor.z + ((i / n) | 0) - half) * SIZE + anchor.x + i % n - half),
  };
}

// Grows one village round a settlement, from its baked `cells`. Returns what wakes its windows.
function createVillage(key, rand, cells, { heightAt, life, colliders, decor, looks, routes }) {
  const { centre, at, onRoad } = villageGrid(key, routes), n = VILLAGE.cells;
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
