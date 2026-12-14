// The hand-placed things: beacons, marks, the highest flower and the wrecked skiff.

function buildLandmarks(group, heightAt, life, colliders, decor) {
  // 5. Landmarks.
  const beacons = [];
  // A beacon: a stepped plinth and three curved prongs holding a crystal.
  const plinth = mergeParts([[tinted(loft([[-0.2, 1.25], [0.25, 1.1], [0.27, 0.85], [0.55, 0.72]], 7), 0x35335c, 0x7a75a6)]]);
  const prongs = mergeParts([0, 1, 2].map(i => [tinted(
    sweep([[0, 0.5, 0.34], [0, 1.5, 0.2], [0, 2.3, 0.5], [0, 3.05, 0.52], [0, 3.55, 0.24]], [0.14, 0.09, 0.08, 0.06, 0.008], 5), 0x55527e, 0xb6abd8),
    placed(0, 0, 0, 0, i / 3 * Math.PI * 2)]));
  const gem = loft([[-0.55, 0.02], [0, 0.34], [0.6, 0.02]], 6);
  const stone = solid(0xffffff, { vertexColors: true }), dead = solid(0x55536e), lit = bright(COLORS.filament);
  // `lean` tilts a forgotten beacon that has stood untouched since the Quiet.
  const beacon = (key, name, x, z, lean = 0) => {
    const y = heightAt(x, z), tower = new THREE.Group();
    tower.position.set(x, y, z);
    tower.rotation.set(lean, 0, lean * 0.6);
    const part = (geometry, material, height = 0) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = height;
      mesh.castShadow = mesh.receiveShadow = true;
      tower.add(mesh);
      return mesh;
    };
    part(plinth, stone);
    part(prongs, stone);
    const head = part(gem, dead, 2.75);
    group.add(tower);
    const shine = glow(COLORS.filament, 3.2, 0.6);
    tower.updateMatrixWorld();
    head.getWorldPosition(shine.position);
    shine.material.fog = false;
    shine.visible = false;
    group.add(shine);
    beacons.push({ key, name, x, z, lit: false,
      light() {
        this.lit = true;
        head.material = lit;
        shine.visible = true;
      } });
    life.push({ x, z });
    colliders.push({ x, z, r: 0.9, always: true });
  };
  for (const key of SETTLEMENTS) {
    const a = ANCHORS[key], m = tileCenter(a.x, a.z);
    beacon(key, a.name, m.x + 2.4, m.z - 2);
  }
  for (const f of FORGOTTEN) beacon(f.key, f.name, f.x, f.z, 0.12);
  decor.flower(FORGOTTEN[0].x + 2.2, FORGOTTEN[0].z + 1.4, 9, 3); // the old beacon grown into a stem
  const marks = createMarks(group, heightAt, colliders);

  const top = tileCenter(ANCHORS.flower.x, ANCHORS.flower.z);
  decor.flower(top.x + 3, top.z - 3, 22, 7);

  createOldPod(group, heightAt, colliders);

  // The wrecked survey skiff: a faceted hull, one wing dug in, a tail and a canopy.
  const start = tileCenter(ANCHORS.paleward.x, ANCHORS.paleward.z);
  const hull = loft([[-2.6, 0.05, 0.05], [-1.7, 0.5, 0.34], [-0.2, 0.95, 0.56], [1.3, 0.78, 0.46], [2.6, 0.04, 0.06]], 8).rotateZ(-Math.PI / 2);
  const fin = () => loft([[0, 0.85, 0.07], [1.5, 0.34, 0.04], [2.1, 0.03, 0.01]], 6);
  const skiff = new THREE.Mesh(mergeParts([
    [tinted(hull, 0x3f4568, 0xa4acce), placed(0, 0.45, 0)],
    [tinted(loft([[0, 0.42, 0.66], [0.22, 0.36, 0.56], [0.45, 0.14, 0.24]], 8), 0x6f9fd0, 0xcfe6ff), placed(0.55, 0.88, 0, 0, Math.PI / 2)],
    [tinted(fin(), 0x4a5076, 0x8a92b8), placed(-0.5, 0.4, 0.5, 1.45, 0, 0.5)],
    [tinted(fin(), 0x4a5076, 0x8a92b8), placed(-0.5, 0.5, -0.5, -1.25, 0, 0.5)],
    [tinted(fin(), 0x50567e, 0xc9a870), placed(-1.6, 0.55, 0, 0, 0, 0.75, 0.6)],
  ]), solid(0xffffff, { vertexColors: true, side: THREE.DoubleSide }));
  skiff.position.set(start.x - 3.5, heightAt(start.x - 3.5, start.z + 2), start.z + 2);
  skiff.rotation.set(0.06, 0.6, -0.2);
  skiff.castShadow = skiff.receiveShadow = true;
  group.add(skiff);
  colliders.push({ x: skiff.position.x, z: skiff.position.z, r: 2, always: true });

  return { beacons, marks, start: { x: start.x, z: start.z }, skiff: { x: skiff.position.x, z: skiff.position.z } };
}
