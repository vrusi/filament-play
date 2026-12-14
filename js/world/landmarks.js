// The hand-placed things: beacons, marks, the highest flower and the wrecked skiff.

function buildLandmarks(group, heightAt, life, colliders, decor) {
  // 5. Landmarks.
  const beacons = [];
  const crystal = new THREE.IcosahedronGeometry(1, 0);
  const base = new THREE.CylinderGeometry(1, 1.1, 1, 7), pole = new THREE.CylinderGeometry(0.7, 1, 1, 6);
  const stone = solid(0x77739a), poleStone = solid(0x5d5a86), dead = solid(0x4a4860), lit = bright(COLORS.filament);
  // `lean` tilts a forgotten beacon that has stood untouched since the Quiet.
  const beacon = (key, name, x, z, lean = 0) => {
    const y = heightAt(x, z), tower = new THREE.Group();
    tower.position.set(x, y, z);
    tower.rotation.set(lean, 0, lean * 0.6);
    const part = (geometry, material, height, sx, sy, sz) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = height;
      mesh.scale.set(sx, sy, sz);
      tower.add(mesh);
      return mesh;
    };
    part(base, stone, 0.15, 1.1, 0.4, 1.1);
    part(pole, poleStone, 1.4, 0.2, 2.4, 0.2);
    const head = part(crystal, dead, 2.9, 0.45, 0.7, 0.45);
    group.add(tower);
    const shine = glow(COLORS.filament, 6, 0.9);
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

  decor.pod(GRANDMOTHER.x + 1.9, GRANDMOTHER.z - 0.6, 1.2);

  createOldPod(group, heightAt, colliders);

  // The wrecked survey skiff.
  const start = tileCenter(ANCHORS.paleward.x, ANCHORS.paleward.z);
  const skiff = new THREE.Group();
  const part = (geometry, color, x, y, z, rz = 0) => {
    const mesh = new THREE.Mesh(geometry, solid(color));
    mesh.position.set(x, y, z);
    mesh.rotation.z = rz;
    skiff.add(mesh);
  };
  part(new THREE.SphereGeometry(1, 8, 6).scale(2.4, 0.6, 1.1), 0x6d7391, 0, 0.45, 0);
  part(new THREE.SphereGeometry(0.6, 8, 5), 0x9fb4d8, 0.8, 0.9, 0);
  part(new THREE.BoxGeometry(1.6, 0.1, 3.4), 0x565c78, -0.8, 0.55, 0, 0.18);
  part(new THREE.ConeGeometry(0.4, 1.4, 5), 0x565c78, -2.3, 1, 0, 0.9);
  skiff.position.set(start.x - 3.5, heightAt(start.x - 3.5, start.z + 2), start.z + 2);
  skiff.rotation.set(0.06, 0.6, -0.2);
  group.add(skiff);
  colliders.push({ x: skiff.position.x, z: skiff.position.z, r: 2, always: true });

  return { beacons, marks, start: { x: start.x, z: start.z }, skiff: { x: skiff.position.x, z: skiff.position.z } };
}
