// Beacons: old machines that Filament grows out of. A deck with lamps, three
// jointed pylons round a crystal, and two rings that turn once it is awake.

function createBeaconKit() {
  const metal = (geometry, low, high, matrix) => [tinted(geometry, low, high), matrix];
  const three = [0, 1, 2].map(i => i / 3 * Math.PI * 2);
  return {
    body: mergeParts([
      metal(loft([[-0.2, 1.2], [0.2, 1.12], [0.24, 1.0]], 8), 0x2a2e48, 0x5d6284),
      metal(loft([[0.22, 0.86], [0.46, 0.78], [0.5, 0.66]], 8), 0x6f749a, 0xaeb2cc),
      ...three.flatMap(a => [
        // A pylon that leans out, then in over the crystal, with a collar at each joint.
        metal(sweep([[0, 0.45, 0.46], [0, 1.5, 0.34]], [0.11, 0.08], 4), 0x6f749a, 0xaeb2cc, placed(0, 0, 0, 0, a)),
        metal(sweep([[0, 1.5, 0.34], [0, 2.6, 0.55]], [0.065, 0.055], 4), 0x8f93b4, 0xaeb2cc, placed(0, 0, 0, 0, a)),
        metal(sweep([[0, 2.6, 0.55], [0, 3.5, 0.3]], [0.055, 0.018], 4), 0x8f93b4, 0xd6d8e8, placed(0, 0, 0, 0, a)),
        metal(new THREE.BoxGeometry(0.2, 0.16, 0.2), 0x2a2e48, 0x454a6e, placed(Math.sin(a) * 0.34, 1.5, Math.cos(a) * 0.34, 0, a)),
        metal(new THREE.BoxGeometry(0.16, 0.14, 0.16), 0x2a2e48, 0x454a6e, placed(Math.sin(a) * 0.55, 2.6, Math.cos(a) * 0.55, 0, a)),
        // A cable out to a ground stake.
        metal(sweep([[0, 0.3, 0.9], [0, 0.05, 1.5], [0, 0.02, 2.0]], [0.05, 0.045, 0.04], 4), 0x20243c, 0x2a2e48, placed(0, 0, 0, 0, a + 1.05)),
        metal(loft([[-0.1, 0.14], [0.14, 0.1], [0.18, 0.04]], 6), 0x454a6e, 0x8f93b4, placed(Math.sin(a + 1.05) * 2.05, 0, Math.cos(a + 1.05) * 2.05)),
      ]),
    ]),
    // Lamps round the deck.
    lamps: mergeParts(Array.from({ length: 8 }, (_, i) => i / 8 * Math.PI * 2).map(a =>
      [new THREE.BoxGeometry(0.26, 0.055, 0.05), placed(Math.sin(a) * 0.79, 0.37, Math.cos(a) * 0.79, 0, a)])),
    ring: new THREE.TorusGeometry(0.72, 0.028, 4, 12),
    gem: loft([[-0.55, 0.02], [0, 0.34], [0.6, 0.02]], 6),
    stone: solid(0xffffff, { vertexColors: true }),
    dark: solid(0x55536e),
    lit: bright(COLORS.filament),
  };
}

// Stands one beacon in the world. `lean` tilts a forgotten one.
function placeBeacon(group, kit, key, name, x, y, z, lean) {
  const tower = new THREE.Group();
  tower.position.set(x, y, z);
  tower.rotation.set(lean, 0, lean * 0.6);
  const part = (geometry, material, height = 0, tiltX = 0, tiltZ = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = height;
    mesh.rotation.set(tiltX, 0, tiltZ);
    mesh.castShadow = mesh.receiveShadow = true;
    tower.add(mesh);
    return mesh;
  };
  part(kit.body, kit.stone);
  const lamps = part(kit.lamps, kit.dark);
  const head = part(kit.gem, kit.dark, 2.75);
  const rings = [part(kit.ring, kit.dark, 2.75, 1.25, 0.2), part(kit.ring, kit.dark, 2.75, 1.9, -0.35)];
  rings[1].scale.setScalar(0.82);
  group.add(tower);
  const shine = glow(COLORS.filament, 3.2, 0.6);
  tower.updateMatrixWorld();
  head.getWorldPosition(shine.position);
  shine.material.fog = false;
  shine.visible = false;
  group.add(shine);
  return {
    key, name, x, z, lit: false,
    light() {
      this.lit = true;
      for (const mesh of [head, lamps, ...rings]) mesh.material = kit.lit;
      shine.visible = true;
    },
    // The rings turn while it is awake.
    spin(dt) {
      if (!this.lit) return;
      rings[0].rotation.y += dt * 0.5;
      rings[1].rotation.y -= dt * 0.7;
    },
  };
}
