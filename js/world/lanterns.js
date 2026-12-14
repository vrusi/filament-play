// Lit pods beside the ridge roads: they still shine, and in a storm their light is
// somewhere to stand.

// The roads that meet at the ridge, where the storm can catch you.
const LANTERN_ROADS = [['ridge', 'undergold'], ['ridge', 'brightfall'], ['ridge', 'lowhum']];
const LANTERN_SPACING = 11; // metres, close enough that you can see the next one

function createLanterns(group, heightAt, colliders, shapes, looks) {
  const spots = [];
  for (const [from, to] of LANTERN_ROADS) {
    const a = tileCenter(ANCHORS[from].x, ANCHORS[from].z), b = tileCenter(ANCHORS[to].x, ANCHORS[to].z);
    const length = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / length, dz = (b.z - a.z) / length;
    // The far end has its own beacon, so stop short of it.
    for (let along = from === 'ridge' && to === 'undergold' ? 0 : LANTERN_SPACING; along < length - 9; along += LANTERN_SPACING) {
      spots.push({ x: a.x + dx * along - dz * 2.6, z: a.z + dz * along + dx * 2.6 }); // beside the road
    }
  }
  const size = 0.6;
  for (const { x, z } of spots) {
    const y = Math.max(heightAt(x, z), WATER_Y);
    const add = (geometry, material, up, sx, sy = sx, sz = sx) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y + up, z);
      mesh.scale.set(sx, sy, sz);
      group.add(mesh);
    };
    add(shapes.bud, looks.shell, 0, size);
    add(shapes.opening, looks.warm, size * 1.3, size * 1.12, size * 0.34, size * 1.12); // a band of light round it
    add(shapes.bead, looks.spark, size * 3.1, 0.13);
    const shine = glow(COLORS.gold, 4, 0.45);
    shine.position.set(x, y + 1, z);
    group.add(shine);
    colliders.push({ x, z, r: size + 0.1, always: true });
  }
  return spots;
}
