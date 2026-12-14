// Filament growth, using the space colonization algorithm:
//   1. scatter "attraction points" (light and life),
//   2. each point pulls the closest branch tip towards itself,
//   3. every pulled branch grows one small step,
//   4. a point disappears once a branch reaches it. Repeat.

const GROWTH = {
  range: 46,       // how far from the beacon Filament can reach
  step: 1.4,       // length of one new segment
  influence: 13,   // how far a point can pull from
  kill: 2.2,       // a point this close to a branch is used up
  extra: 260,      // random points that make the branching look organic
  seconds: 6,      // how long growing from a beacon takes on screen
};

function colonize(rand, start, points) {
  const nodes = [{ x: start.x, z: start.z, parent: null, weight: 1 }];
  // A point already at the start would pull from zero distance and give no direction.
  let open = points.filter(p => {
    const d = Math.hypot(p.x - start.x, p.z - start.z);
    return d > GROWTH.kill && d < GROWTH.range;
  });

  for (let round = 0; round < 200 && open.length; round++) {
    const pulls = new Map(); // node -> summed direction
    for (const p of open) {
      let best = null, bestDistance = GROWTH.influence;
      for (const n of nodes) {
        const d = Math.hypot(p.x - n.x, p.z - n.z);
        if (d < bestDistance) { best = n; bestDistance = d; }
      }
      if (!best) continue;
      const pull = pulls.get(best) || { x: 0, z: 0 };
      pull.x += (p.x - best.x) / bestDistance;
      pull.z += (p.z - best.z) / bestDistance;
      pulls.set(best, pull);
    }

    let grew = 0;
    for (const [node, pull] of pulls) {
      const x = pull.x + (rand() - 0.5) * 0.3, z = pull.z + (rand() - 0.5) * 0.3;
      const length = Math.hypot(x, z) || 1;
      const next = { x: node.x + x / length * GROWTH.step, z: node.z + z / length * GROWTH.step, parent: node, weight: 1 };
      if (inHush(next.x, next.z)) continue; // nothing grows in the Hush
      if (nodes.some(n => Math.hypot(n.x - next.x, n.z - next.z) < GROWTH.step * 0.5)) continue;
      nodes.push(next);
      grew++;
    }
    open = open.filter(p => !nodes.some(n => Math.hypot(p.x - n.x, p.z - n.z) < GROWTH.kill));
    if (!grew) break;
  }

  // Branches with more growing out of them are thicker.
  for (let i = nodes.length - 1; i > 0; i--) nodes[i].parent.weight += nodes[i].weight;
  return nodes;
}

const SEGMENT = new THREE.CylinderGeometry(1, 1, 1, 4);
const THREAD = new THREE.MeshBasicMaterial({ color: 0xe6c67e, fog: false });

// A whole network growing out of a beacon, towards light and life.
function growFromBeacon(world, rand, beacon) {
  const extra = Array.from({ length: GROWTH.extra }, () => {
    const a = rand() * 6.283, r = Math.sqrt(rand()) * GROWTH.range;
    return { x: beacon.x + Math.cos(a) * r, z: beacon.z + Math.sin(a) * r };
  });
  return colonize(rand, beacon, world.life.concat(extra));
}

// Places segment `index` of an instanced thread mesh between points a and b.
const segmentDummy = new THREE.Object3D(), SEGMENT_UP = new THREE.Vector3(0, 1, 0), segmentDir = new THREE.Vector3();
function placeSegment(mesh, index, a, b, width) {
  segmentDir.subVectors(b, a);
  const length = segmentDir.length();
  segmentDummy.position.addVectors(a, b).multiplyScalar(0.5);
  segmentDummy.quaternion.setFromUnitVectors(SEGMENT_UP, segmentDir.normalize());
  segmentDummy.scale.set(width, length, width);
  segmentDummy.updateMatrix();
  mesh.setMatrixAt(index, segmentDummy.matrix);
}

// Turns a list of nodes into a mesh that draws itself over `seconds`.
// onNode is called for each node as it appears.
function createThreads(world, nodes, seconds, onNode) {
  const mesh = new THREE.InstancedMesh(SEGMENT, THREAD, Math.max(1, nodes.length - 1));
  mesh.count = 0;
  mesh.frustumCulled = false;
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const lift = n => Math.max(world.heightAt(n.x, n.z), WATER_Y) + 0.12;

  let shown = 1, progress = 1;
  revealCircle(nodes[0].x, nodes[0].z, 7);
  onNode(nodes[0]);

  function update(dt) {
    if (shown >= nodes.length) return;
    progress += seconds ? nodes.length * dt / seconds : nodes.length;
    for (; shown < Math.min(nodes.length, progress); shown++) {
      const n = nodes[shown];
      a.set(n.parent.x, lift(n.parent), n.parent.z);
      b.set(n.x, lift(n), n.z);
      placeSegment(mesh, shown - 1, a, b, Math.min(0.085, 0.016 + Math.sqrt(n.weight) * 0.006));
      revealCircle(n.x, n.z, 7);
      onNode(n);
    }
    mesh.count = shown - 1;
    mesh.instanceMatrix.needsUpdate = true;
  }
  if (!seconds) update(0);
  return { mesh, update };
}
