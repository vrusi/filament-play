// Flowers, pods and grass. They stay hidden until their spot is revealed.

function createDecorations(group, rand, heightAt, life, colliders) {
  // 4. Decorations. Each kind is one "instanced mesh": one shape drawn many times.
  const batches = {};
  const dummy = new THREE.Object3D();
  let whole = null;
  const put = (kind, x, y, z, sx, sy, sz, ry = 0, rx = 0) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(rx, ry, 0, 'YXZ');
    dummy.updateMatrix();
    const at = whole || { x, z }; // parts of one plant appear together
    (batches[kind] ||= []).push({ x: at.x, z: at.z, matrix: dummy.matrix.clone(), grown: 0 });
  };
  const glows = [];
  const addGlow = (x, y, z, color, size, opacity) => {
    const s = glow(color, size, opacity);
    s.position.set(x, y, z);
    group.add(s);
    glows.push({ sprite: s, x, z, opacity });
  };

  const flower = (x, z, height, width) => {
    life.push({ x, z });
    whole = { x, z };
    const y = heightAt(x, z);
    put('stem', x, y + height / 2, z, width * 0.07, height, width * 0.07);
    const turn = rand() * 6.28, petals = rand() > 0.5 ? 'petalPearl' : 'petalLilac';
    for (let i = 0; i < 6; i++) {
      const a = turn + i * Math.PI / 3;
      put(petals, x + Math.sin(a) * width * 0.55, y + height + 0.25 * width, z + Math.cos(a) * width * 0.55,
        width * 0.38, width * 0.09, width * 0.7, a, -0.4);
    }
    put('heart', x, y + height + 0.1, z, width * 0.28, width * 0.2, width * 0.28);
    addGlow(x, y + height + 0.3, z, COLORS.gold, width * 2.2, 0.55);
    colliders.push({ x, z, r: width * 0.09 + 0.25 });
    whole = null;
  };
  const pod = (x, z, s) => {
    life.push({ x, z });
    whole = { x, z };
    const y = heightAt(x, z);
    put('pod', x, y + s * 1.1, z, s, s * 1.35, s, rand() * 6);
    put('podTip', x, y + s * 2.65, z, s * 0.35, s * 0.8, s * 0.35);
    const a = rand() * 6.28;
    put('window', x + Math.sin(a) * s * 0.9, y + s, z + Math.cos(a) * s * 0.9, s * 0.22, s * 0.38, s * 0.1, a);
    addGlow(x + Math.sin(a) * s * 1.1, y + s, z + Math.cos(a) * s * 1.1, COLORS.gold, s * 2.4, 0.6);
    colliders.push({ x, z, r: s + 0.2 });
    whole = null;
  };
  const tuft = (x, z) => {
    const y = heightAt(x, z), s = 0.08 + rand() * 0.1, h = 0.25 + rand() * 0.5;
    put('blade', x, y + h / 2, z, s * 0.35, h, s * 0.35, rand() * 6);
    put(rand() > 0.5 ? 'budGold' : 'budLilac', x, y + h, z, s, s, s);
  };

  // Fill every tile according to what WFC chose for it.
  function plant(cells) {
    for (let z = 0; z < SIZE; z++) for (let x = 0; x < SIZE; x++) {
      const name = TILES[cells[z * SIZE + x]].name;
      const mid = tileCenter(x, z);
      const jx = mid.x + (rand() - 0.5) * 1.5, jz = mid.z + (rand() - 0.5) * 1.5;
      const atAnchor = Object.values(ANCHORS).some(a => Math.hypot(x - a.x, z - a.z) < 1.8);
      if (atAnchor) continue; // keep anchor spots clear for landmarks
      // Undergold has its own buildings and blooms: only the grass is shared.
      // The same goes for the spot where the grandmother sits.
      const ownPlace = Math.hypot(x - ANCHORS.undergold.x, z - ANCHORS.undergold.z) < 5 ||
                       Math.hypot(mid.x - GRANDMOTHER.x, mid.z - GRANDMOTHER.z) < 7;
      if (ownPlace && (name === 'stem' || name === 'pod' || name === 'cluster')) continue;
      if (name === 'bloom') for (let i = 0; i < 6; i++) tuft(mid.x + (rand() - 0.5) * 3.6, mid.z + (rand() - 0.5) * 3.6);
      else if (name === 'meadow' && rand() < 0.5) tuft(jx, jz);
      else if (name === 'stem') flower(jx, jz, 4 + rand() * 6, 1.6 + rand() * 1.6);
      else if (name === 'pod') pod(jx, jz, 1 + rand() * 0.4);
      else if (name === 'cluster') { pod(mid.x - 0.9, mid.z - 0.6, 0.9); pod(mid.x + 1, mid.z + 0.2, 0.7); pod(mid.x - 0.1, mid.z + 1.3, 0.55); }
      else if (name === 'stones') for (let i = -1; i <= 1; i++) put('stone', mid.x + i * 1.2, WATER_Y + 0.05, mid.z + (rand() - 0.5), 0.55, 0.15, 0.55, rand() * 6);
    }
  }

  // Turn everything collected so far into instanced meshes.
  function finish() {
    const shapes = {
      stem: [new THREE.CylinderGeometry(0.7, 1, 1, 6), solid(0x5d5a86)],
      blade: [new THREE.CylinderGeometry(0.4, 1, 1, 4), solid(0x55527c)],
      petalPearl: [new THREE.IcosahedronGeometry(1, 0), solid(COLORS.pearl, { emissive: 0x3a3550 })],
      petalLilac: [new THREE.IcosahedronGeometry(1, 0), solid(COLORS.lilac, { emissive: 0x2c2448 })],
      heart: [new THREE.IcosahedronGeometry(1, 0), bright(COLORS.filament)],
      budGold: [new THREE.IcosahedronGeometry(1, 0), bright(COLORS.gold)],
      budLilac: [new THREE.IcosahedronGeometry(1, 0), bright(COLORS.lilac)],
      pod: [new THREE.SphereGeometry(1, 9, 7), solid(COLORS.lilac, { emissive: 0x241d3d })],
      podTip: [new THREE.ConeGeometry(1, 1, 9), solid(COLORS.pearl, { emissive: 0x2c2840 })],
      window: [new THREE.SphereGeometry(1, 8, 6), bright(0xffd98a)],
      stone: [new THREE.CylinderGeometry(1, 1.1, 1, 7), solid(0x77739a)],
    };
    const nothing = new THREE.Matrix4().makeScale(0, 0, 0);
    const meshes = Object.entries(batches).map(([kind, items]) => {
      const mesh = new THREE.InstancedMesh(...shapes[kind], items.length);
      items.forEach((item, i) => { item.index = i; mesh.setMatrixAt(i, nothing); });
      mesh.frustumCulled = false;
      group.add(mesh);
      return { mesh, items };
    });

    // Things rise out of the fog once their spot is revealed.
    const matrix = new THREE.Matrix4(), scale = new THREE.Matrix4(), position = new THREE.Vector3();
    // Only items still waiting or growing are kept in each list.
    function update(dt) {
      for (const batch of meshes) {
        const { mesh } = batch;
        let changed = false;
        batch.items = batch.items.filter(item => {
          if (revealedAt(item.x, item.z) < 0.4) return true;
          item.grown = Math.min(1, item.grown + dt * 1.4);
          const k = 1 - (1 - item.grown) ** 3;
          position.setFromMatrixPosition(item.matrix);
          matrix.copy(item.matrix).multiply(scale.makeScale(k, k, k));
          matrix.setPosition(position.x, position.y - (1 - k) * 1.5, position.z);
          mesh.setMatrixAt(item.index, matrix);
          changed = true;
          return item.grown < 1;
        });
        if (changed) mesh.instanceMatrix.needsUpdate = true;
      }
      for (const g of glows) g.sprite.material.opacity = g.opacity * revealedAt(g.x, g.z);
    }
    return update;
  }

  return { flower, pod, plant, finish };
}
