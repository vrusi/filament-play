// Undergold: petal pods hanging from giant blooms, pods resting in leaf collars,
// and gardens along the water. Every other settlement is still the simple kind.

// Angles (degrees) and distances from the middle, keeping the two roads clear.
const UNDERGOLD_BLOOMS = [[12, 15, 13], [72, 14, 10], [185, 16, 12], [238, 13, 9], [292, 15, 14]];
const UNDERGOLD_PODS = [[46, 12], [210, 11.5], [262, 10.5]];
const UNDERGOLD_REACH = 24; // how far the gardens go

function createUndergold(group, rand, heightAt, life, colliders) {
  const centre = tileCenter(ANCHORS.undergold.x, ANCHORS.undergold.z);
  const shapes = undergoldShapes();
  const leafy = { vertexColors: true, side: THREE.DoubleSide };
  const looks = {
    shell: solid(0xffffff, { ...leafy, emissive: 0x241c46 }),
    crown: solid(0xffffff, { ...leafy, emissive: 0x3c2a3c }),
    leaf: solid(0xffffff, { ...leafy, emissive: 0x0c2226 }),
    stem: solid(0x4a5a86, { emissive: 0x141c34 }),
    warm: bright(0xe8b060),
    spark: bright(COLORS.filament),
  };

  const batches = new Map(); // "shape:look" -> matrices
  const put = (shape, look, matrix) => {
    const key = shape + ':' + look;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(matrix);
  };
  const shineAt = (x, y, z, color, size, opacity) => {
    const sprite = glow(color, size, opacity);
    sprite.position.set(x, y, z);
    group.add(sprite);
  };
  const at = (degrees, distance) => {
    const a = degrees * Math.PI / 180;
    return { x: centre.x + Math.cos(a) * distance, z: centre.z + Math.sin(a) * distance };
  };
  const vine = (points, radius) => {
    const curve = new THREE.CatmullRomCurve3(points);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 6), looks.stem));
    return curve;
  };

  // `turn` is the way it faces. A home on the ground has a tall doorway instead of a window.
  function pod(x, y, z, size, turn, home = false) {
    put('bud', 'shell', placed(x, y, z, 0, turn, 0, size));
    const out = size * 1.04, tall = home ? 0.75 : 0.34, up = home ? 0.8 : 1.15;
    put('opening', 'warm', placed(x + Math.sin(turn) * out, y + size * up, z + Math.cos(turn) * out, 0, turn, 0,
      size * (home ? 0.36 : 0.24), size * tall, size * 0.12));
    if (home) put('collar', 'leaf', placed(x, y, z, 0, turn, 0, size));
    put('bead', 'spark', placed(x, y + size * 3, z, 0, 0, 0, size * 0.1));
    shineAt(x + Math.sin(turn) * out, y + size * up, z + Math.cos(turn) * out, 0xffc062, size * 2.4, 0.2);
  }

  function leaves(x, z, size, count) {
    for (let i = 0; i < count; i++) {
      const a = i / count * 6.283 + rand();
      put('leaf', 'leaf', placed(x, heightAt(x, z), z, 0.55 + rand() * 0.5, a, 0, size * (0.7 + rand() * 0.6)));
    }
  }

  // A giant bloom leaning over the middle, with pods hung beneath its head.
  for (const [degrees, distance, height] of UNDERGOLD_BLOOMS) {
    const root = at(degrees, distance), top = at(degrees, distance - height * 0.32);
    const y = Math.max(heightAt(root.x, root.z), WATER_Y - 0.5), headY = y + height;
    const bend = at(degrees, distance + 0.8);
    vine([new THREE.Vector3(root.x, y - 0.5, root.z), new THREE.Vector3(bend.x, y + height * 0.55, bend.z),
          new THREE.Vector3(top.x, headY, top.z)], 0.3);
    const size = height * 0.42;
    put('crown', 'crown', placed(top.x, headY, top.z, 0, rand() * 6, 0, size));
    put('bead', 'spark', placed(top.x, headY + size * 0.12, top.z, 0, 0, 0, size * 0.13));
    shineAt(top.x, headY + 0.6, top.z, COLORS.gold, size * 2, 0.22);
    for (let i = 0; i < 9; i++) { // strands of pollen
      const a = i * 0.7 + rand(), r = size * (0.25 + rand() * 0.45), long = 0.6 + rand() * 1.8;
      const px = top.x + Math.cos(a) * r, pz = top.z + Math.sin(a) * r;
      put('stalk', 'stem', placed(px, headY - long, pz, 0, 0, 0, 0.6, long, 0.6));
      put('bead', 'spark', placed(px, headY - long, pz, 0, 0, 0, 0.07));
    }
    for (const side of [-1, 1]) {
      const a = degrees * Math.PI / 180 + side * 1.5, r = size * 0.55, podSize = 0.55 + rand() * 0.35;
      const px = top.x + Math.cos(a) * r, pz = top.z + Math.sin(a) * r;
      const py = heightAt(px, pz) + 4.4 + rand() * 1.4; // well above your head and the camera
      vine([new THREE.Vector3(top.x, headY, top.z), new THREE.Vector3((top.x + px) / 2 + 0.4, (headY + py) / 2 + 1, (top.z + pz) / 2),
            new THREE.Vector3(px, py + podSize * 2.9, pz)], 0.06);
      pod(px, py, pz, podSize, Math.atan2(centre.x - px, centre.z - pz));
    }
    leaves(root.x, root.z, 2.6, 6);
    life.push(root);
    colliders.push({ x: root.x, z: root.z, r: 0.8 });
  }

  // A home on the ground, with its doorway towards `facing`.
  function home(spot, size, facing) {
    const y = Math.max(heightAt(spot.x, spot.z), WATER_Y);
    pod(spot.x, y, spot.z, size, Math.atan2(facing.x - spot.x, facing.z - spot.z), true);
    life.push({ x: spot.x, z: spot.z });
    colliders.push({ x: spot.x, z: spot.z, r: size + 0.2 });
  }
  for (const [degrees, distance] of UNDERGOLD_PODS) home(at(degrees, distance), 1.35, centre);
  // The grandmother's, on the walk in. She sits in its doorway.
  const herPod = { x: GRANDMOTHER.x + 2.2, z: GRANDMOTHER.z - 0.8 };
  home(herPod, 1.2, GRANDMOTHER);

  // Gardens: clusters of bell flowers on dry ground, pads and shore leaves at the water.
  for (let i = 0; i < 420; i++) {
    const spot = at(rand() * 360, 5 + Math.sqrt(rand()) * UNDERGOLD_REACH);
    const y = heightAt(spot.x, spot.z);
    if (Math.hypot(spot.x - GRANDMOTHER.x, spot.z - GRANDMOTHER.z) < 4) continue; // nothing grows over her
    if (y < WATER_Y - 0.25) {
      put('pad', 'leaf', placed(spot.x, WATER_Y + 0.04, spot.z, 0, rand() * 6, 0, 0.5 + rand()));
      if (rand() < 0.25) put('bell', 'shell', placed(spot.x, WATER_Y + 0.05, spot.z, 0, 0, 0, 0.3));
    } else if (y < WATER_Y + 0.35) leaves(spot.x, spot.z, 1.1, 3);
    else if (i % 4 === 0 && Math.abs((spot.x - centre.x) + (spot.z - centre.z) * 1.2) > 4) { // off the roads
      leaves(spot.x, spot.z, 0.7, 4);
      for (let k = 0; k < 4; k++) {
        const px = spot.x + rand() - 0.5, pz = spot.z + rand() - 0.5, tall = 0.35 + rand() * 0.7;
        const py = heightAt(px, pz);
        put('stalk', 'stem', placed(px, py, pz, 0, 0, 0, 1, tall, 1));
        put('bell', k % 3 ? 'shell' : 'warm', placed(px, py + tall - 0.06, pz, 0, rand() * 6, 0, 0.16 + rand() * 0.14));
      }
    }
  }

  for (const [key, matrices] of batches) {
    const [shape, look] = key.split(':');
    const mesh = new THREE.InstancedMesh(shapes[shape], looks[look], matrices.length);
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  return createPollen(group, rand, centre, heightAt(centre.x, centre.z));
}
