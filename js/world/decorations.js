// Flowers, pods, plants and stones. They stay hidden until their spot is revealed.

function createDecorations(group, rand, heightAt, life, colliders, shapes, looks) {
  // Each kind is one "instanced mesh": one shape drawn many times.
  const batches = new Map(); // "shape:look" -> items
  let whole = null;
  // `part` is the spot whose appearing this belongs to, if not its own.
  const put = (shape, look, matrix, part = null) => {
    const key = shape + ':' + look;
    if (!batches.has(key)) batches.set(key, []);
    const at = part || whole || { x: matrix.elements[12], z: matrix.elements[14] }; // parts of one plant appear together
    batches.get(key).push({ x: at.x, z: at.z, matrix, grown: 0 });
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
    const y = heightAt(x, z), turn = rand() * 6.28;
    put('stem', 'stem', placed(x, y - 0.2, z, 0, turn, 0, width * 1.5, height + 0.2, width * 1.5));
    put('crown', 'crown', placed(x, y + height, z, 0, turn, 0, width * 0.8));
    put('bead', 'spark', placed(x, y + height + width * 0.1, z, 0, 0, 0, width * 0.1));
    addGlow(x, y + height + 0.3, z, COLORS.gold, width * 1.6, 0.3);
    colliders.push({ x, z, r: width * 0.09 + 0.25 });
    whole = null;
  };
  const pod = (x, z, s) => {
    life.push({ x, z });
    whole = { x, z };
    const y = heightAt(x, z), a = rand() * 6.28;
    const wx = x + Math.sin(a) * s * 1.06, wz = z + Math.cos(a) * s * 1.06;
    put('bud', 'shell', placed(x, y, z, 0, a, 0, s));
    put('collar', 'leaf', placed(x, y, z, 0, a, 0, s));
    put('opening', 'warm', placed(wx, y + s * 0.8, wz, 0, a, 0, s * 0.3, s * 0.62, s * 0.1));
    addGlow(wx, y + s * 0.8, wz, COLORS.gold, s * 1.9, 0.25);
    colliders.push({ x, z, r: s + 0.2 });
    whole = null;
  };
  // A clump of leaves, sometimes with a few bells standing out of it.
  const tuft = (x, z, size, bells) => {
    whole = { x, z };
    const y = heightAt(x, z), count = 4 + Math.floor(rand() * 3);
    for (let i = 0; i < count; i++) {
      put('leaf', 'leaf', placed(x, y - 0.03, z, 0.35 + rand() * 0.6, i / count * 6.283 + rand(), 0, size * (0.6 + rand() * 0.7)));
    }
    const color = rand() > 0.5 ? 'warm' : 'shell';
    for (let i = 0; i < bells; i++) {
      const bx = x + (rand() - 0.5) * size, bz = z + (rand() - 0.5) * size, tall = size * (0.6 + rand() * 0.7);
      put('stalk', 'stem', placed(bx, y, bz, 0, rand() * 6, 0, 1, tall, 1));
      put('bell', color, placed(bx, y + tall - 0.05, bz, 0, rand() * 6, 0, 0.11 + rand() * 0.07));
    }
    whole = null;
  };
  const rocks = (x, z) => {
    whole = { x, z };
    for (let i = 0; i < 3; i++) {
      const s = (i ? 0.2 : 0.5) + rand() * 0.3, rx = x + (i ? (rand() - 0.5) * 2 : 0), rz = z + (i ? (rand() - 0.5) * 2 : 0);
      put('rock', 'rock', placed(rx, heightAt(rx, rz), rz, 0, rand() * 6, 0, s, s * (0.7 + rand() * 0.6), s));
    }
    whole = null;
  };

  // Fill every tile according to what WFC chose for it.
  function plant(cells) {
    for (let z = 0; z < SIZE; z++) for (let x = 0; x < SIZE; x++) {
      const name = TILES[cells[z * SIZE + x]].name;
      const mid = tileCenter(x, z);
      const jx = mid.x + (rand() - 0.5) * 1.5, jz = mid.z + (rand() - 0.5) * 1.5;
      const atAnchor = Object.values(ANCHORS).some(a => Math.hypot(x - a.x, z - a.z) < 1.8);
      if (atAnchor) continue; // keep anchor spots clear for landmarks
      // Settlements have their own buildings: only the grass is shared.
      // The same goes for the spot where the grandmother sits.
      const ownPlace = SETTLEMENTS.some(k => Math.hypot(x - ANCHORS[k].x, z - ANCHORS[k].z) < 5) ||
                       Math.hypot(mid.x - GRANDMOTHER.x, mid.z - GRANDMOTHER.z) < 7;
      if (ownPlace && (name === 'stem' || name === 'pod' || name === 'cluster')) continue;
      if (name === 'bloom') tuft(jx, jz, 0.8 + rand() * 0.4, 3 + Math.floor(rand() * 3));
      else if (name === 'meadow' && rand() < 0.2) tuft(jx, jz, 0.3 + rand() * 0.3, 0);
      else if (name === 'meadow' && rand() < 0.05) rocks(jx, jz);
      else if (name === 'stem') flower(jx, jz, 4 + rand() * 6, 1.6 + rand() * 1.6);
      else if (name === 'pod') pod(jx, jz, 1 + rand() * 0.4);
      else if (name === 'cluster') { pod(mid.x - 0.9, mid.z - 0.6, 0.9); pod(mid.x + 1, mid.z + 0.2, 0.7); pod(mid.x - 0.1, mid.z + 1.3, 0.55); }
      else if (name === 'stones') for (let i = -1; i <= 1; i++) put('rock', 'rock', placed(mid.x + i * 1.2, WATER_Y - 0.1, mid.z + (rand() - 0.5), 0, rand() * 6, 0, 0.55, 0.22, 0.55));
    }
  }

  // Turn everything collected so far into instanced meshes.
  function finish() {
    const nothing = new THREE.Matrix4().makeScale(0, 0, 0);
    const meshes = [...batches].map(([key, items]) => {
      const [shape, look] = key.split(':');
      const mesh = new THREE.InstancedMesh(shapes[shape], looks[look], items.length);
      items.forEach((item, i) => { item.index = i; mesh.setMatrixAt(i, nothing); });
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = true;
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

  return { put, flower, pod, plant, finish };
}
