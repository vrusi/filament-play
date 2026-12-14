// Ground heights, ground colours and water, shaped by the WFC result.

function buildTerrain(group, cells, routes, noise) {
  // 2. Heights. Land flattens out near water so ponds stay level.
  const waterAt = (wx, wz) => {
    const gx = clamp((wx + HALF) / TILE, 0, SIZE - 0.001);
    const gz = clamp((wz + HALF) / TILE, 0, SIZE - 0.001);
    const x = gx | 0, z = gz | 0, u = gx - x, v = gz - z;
    const m = TILES[cells[z * SIZE + x]].water;
    return ((m & 1) * (1 - u) + ((m >> 1) & 1) * u) * (1 - v) +
           (((m >> 3) & 1) * (1 - u) + ((m >> 2) & 1) * u) * v;
  };
  const ridge = tileCenter(ANCHORS.ridge.x, ANCHORS.ridge.z);
  const heightAt = (wx, wz) => {
    let around = 0;
    for (const dx of [-4, 0, 4]) for (const dz of [-4, 0, 4]) around += waterAt(wx + dx, wz + dz) / 9;
    const hills = noise(wx / 18 + 5, wz / 18 + 5) * 2.4 +
                  6 * Math.exp(-((wx - ridge.x) ** 2 + (wz - ridge.z) ** 2) / 500);
    return hills * (1 - smoothstep(0, 0.3, around)) - 1.1 * smoothstep(0.3, 0.75, waterAt(wx, wz));
  };

  // 3. Ground.
  const geo = new THREE.PlaneGeometry(SIZE * TILE, SIZE * TILE, SIZE * 4, SIZE * 4);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const base = new THREE.Color(COLORS.ground), light = new THREE.Color(COLORS.groundLight),
        path = new THREE.Color(COLORS.path), c = new THREE.Color();
  const isPath = (wx, wz) => {
    const x = Math.floor((wx + HALF) / TILE), z = Math.floor((wz + HALF) / TILE);
    if (!routes.has(z * SIZE + x)) return false;
    const mid = tileCenter(x, z), dx = wx - mid.x, dz = wz - mid.z;
    if (Math.hypot(dx, dz) <= 1.1) return true;
    return DIRS.some(([ox, oz]) => routes.has((z + oz) * SIZE + x + ox) &&
      (ox ? dx * ox >= 0 && Math.abs(dz) <= 1.1 : dz * oz >= 0 && Math.abs(dx) <= 1.1));
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, heightAt(x, z));
    c.copy(base).lerp(light, noise(x / 5, z / 5));
    if (isPath(x, z)) c.copy(path);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  group.add(new THREE.Mesh(geo, solid(0xffffff, { vertexColors: true })));

  const water = new THREE.Mesh(new THREE.PlaneGeometry(SIZE * TILE, SIZE * TILE),
    hushed(new THREE.MeshStandardMaterial({ color: COLORS.water, emissive: 0x16254d, transparent: true, opacity: 0.72, roughness: 0.2 })));
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_Y;
  group.add(water);

  return heightAt;
}
