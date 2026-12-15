// Ground heights, ground colours and water, shaped by the baked map.

// How high the ground is at (wx, wz): hills, flattened near water, dipping into ponds.
function heightField(cells, noise) {
  const waterAt = (wx, wz) => {
    const gx = clamp((wx + HALF) / TILE, 0, SIZE - 0.001);
    const gz = clamp((wz + HALF) / TILE, 0, SIZE - 0.001);
    const x = gx | 0, z = gz | 0, u = gx - x, v = gz - z;
    const m = TILES[cells[z * SIZE + x]].water;
    return ((m & 1) * (1 - u) + ((m >> 1) & 1) * u) * (1 - v) +
           (((m >> 3) & 1) * (1 - u) + ((m >> 2) & 1) * u) * v;
  };
  const ridge = tileCenter(ANCHORS.ridge.x, ANCHORS.ridge.z);
  return (wx, wz) => {
    let around = 0;
    for (const dx of [-4, 0, 4]) for (const dz of [-4, 0, 4]) around += waterAt(wx + dx, wz + dz) / 9;
    const hills = noise(wx / 18 + 5, wz / 18 + 5) * 2.4 +
                  6 * Math.exp(-((wx - ridge.x) ** 2 + (wz - ridge.z) ** 2) / 500);
    return hills * (1 - smoothstep(0, 0.3, around)) - 1.1 * smoothstep(0.3, 0.75, waterAt(wx, wz));
  };
}

function buildTerrain(group, noise, heightAt) {
  // Ground: flat facets in a few night blues, the grid nudged so it does not show.
  const cuts = SIZE * 3, spacing = SIZE * TILE / cuts;
  const grid = new THREE.PlaneGeometry(SIZE * TILE, SIZE * TILE, cuts, cuts);
  grid.rotateX(-Math.PI / 2);
  const pos = grid.attributes.position;
  const nudge = (x, z, salt) => (noise(x * 0.83 + salt, z * 0.79 + salt) - 0.5) * spacing * 0.9;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    if (Math.abs(x) < HALF && Math.abs(z) < HALF) pos.setXYZ(i, x + nudge(x, z, 3), 0, z + nudge(x, z, 17));
    pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
  }
  const geo = grid.toNonIndexed();
  grid.dispose();
  const bands = [0x262544, 0x2d2b50, 0x36335e].map(c => new THREE.Color(c));
  const shore = new THREE.Color(0x3a4a74), c = new THREE.Color();
  const at = geo.attributes.position, colors = [];
  for (let i = 0; i < at.count; i += 3) {
    const x = (at.getX(i) + at.getX(i + 1) + at.getX(i + 2)) / 3, z = (at.getZ(i) + at.getZ(i + 1) + at.getZ(i + 2)) / 3;
    const y = (at.getY(i) + at.getY(i + 1) + at.getY(i + 2)) / 3;
    if (y < WATER_Y + 0.3) c.copy(shore);
    else c.copy(bands[Math.min(2, Math.floor(noise(x / 9, z / 9) * 3))]);
    c.multiplyScalar(0.95 + noise(x * 1.7, z * 1.7) * 0.1);
    for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, solid(0xffffff, { vertexColors: true }));
  ground.receiveShadow = true;
  group.add(ground, layPath(heightAt, noise));

  const water = new THREE.Mesh(new THREE.PlaneGeometry(SIZE * TILE, SIZE * TILE),
    hushed(new THREE.MeshStandardMaterial({ color: COLORS.water, emissive: 0x16254d, transparent: true, opacity: 0.72, roughness: 0.2 })));
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_Y;
  group.add(water);
}

// The roads: flat stones laid along each route, a little uneven.
function layPath(heightAt, noise) {
  const spots = [];
  for (const steps of routeSteps()) {
    const curve = new THREE.CatmullRomCurve3(steps.map(([x, z]) => {
      const mid = tileCenter(x, z);
      return new THREE.Vector3(mid.x, 0, mid.z);
    }));
    for (const at of curve.getSpacedPoints(Math.round(curve.getLength() / 1.15))) {
      if (spots.every(s => s.distanceTo(at) > 0.9)) spots.push(at); // roads share their first stretch
    }
  }
  const slab = tinted(loft([[-0.2, 0.66], [0.06, 0.62], [0.11, 0.48]], 6), 0x34325a, 0x6c6690);
  const stones = new THREE.InstancedMesh(slab, solid(0xffffff, { vertexColors: true }), spots.length);
  spots.forEach((at, i) => {
    const x = at.x + (noise(i * 1.7, 2) - 0.5) * 0.7, z = at.z + (noise(3, i * 1.3) - 0.5) * 0.7;
    const size = 0.7 + noise(i * 0.9, i * 0.4) * 0.55;
    stones.setMatrixAt(i, placed(x, Math.max(heightAt(x, z), WATER_Y), z, 0, noise(i * 2.3, 5) * 6, 0, size, 0.8, size * 0.85));
  });
  stones.receiveShadow = true;
  stones.frustumCulled = false;
  return stones;
}
