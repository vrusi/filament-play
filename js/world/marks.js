// Pattern-readers' marks: worn stones whose patterns only show near you.

function markTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.strokeStyle = '#fff';
  g.lineWidth = 3;
  g.beginPath(); // an arc that turns back on itself, and three points along a thread
  g.arc(32, 32, 20, 0.4, 4.6);
  g.arc(32, 22, 10, 4.6, 1.6, true);
  g.stroke();
  g.fillStyle = '#fff';
  for (const [x, y] of [[14, 52], [32, 56], [50, 52]]) g.fillRect(x - 2, y - 2, 4, 4);
  return new THREE.CanvasTexture(c);
}
const MARK = {
  stone: loft([[-0.25, 1.1, 0.95], [0.12, 0.98, 1.02, 0.04], [0.25, 0.86, 0.84, 0, 0.03]], 7),
  face: new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2),
  texture: markTexture(),
};

function createMarks(group, heightAt, colliders) {
  const stone = solid(0x5d5a86);
  const marks = MARK_TRAILS.flat().map(([x, z]) => {
    const y = Math.max(heightAt(x, z), WATER_Y);
    const block = new THREE.Mesh(MARK.stone, stone);
    block.position.set(x, y + 0.2, z);
    const pattern = new THREE.Mesh(MARK.face, new THREE.MeshBasicMaterial({
      map: MARK.texture, color: COLORS.gold, transparent: true, opacity: 0, depthWrite: false,
    }));
    pattern.position.set(x, y + 0.47, z);
    group.add(block, pattern);
    colliders.push({ x, z, r: 0.9, always: true });
    return { x, z, pattern, shown: 0 };
  });

  const show = (m, amount) => {
    m.shown = amount;
    m.pattern.material.opacity = amount * 0.9;
  };
  return {
    seen: false, // whether any mark has shown yet
    get shown() { return marks.map(m => m.shown); },
    restore(amounts) {
      marks.forEach((m, i) => show(m, amounts[i]));
      this.seen = amounts.some(Boolean);
    },
    update(dt, player) {
      for (const m of marks) {
        if (m.shown < 1 && Math.hypot(player.x - m.x, player.z - m.z) < MARK_SIGHT) {
          show(m, Math.min(1, m.shown + dt)); // once seen, a mark stays
          this.seen = true;
        }
      }
    },
  };
}
