// The empty pod in Lowhum, older than the rest, with a drawing inside.

// A spiral that doubles back before it branches, the same turn yours makes.
function spiralPaths() {
  const at = (turn, radius) => [Math.cos(turn) * radius, Math.sin(turn) * radius];
  const main = [];
  for (let i = 0; i <= 40; i++) main.push(at(i * 0.3, 0.08 + i * 0.022));
  main.push(at(11.7, 1.08), at(11.3, 1.16)); // the double back
  const end = main[main.length - 1];
  const branch = (dx, dy) => [end, [end[0] + dx * 0.5, end[1] + dy * 0.6], [end[0] + dx, end[1] + dy]];
  return [main, branch(0.45, 0.35), branch(0.5, -0.15)];
}

function createOldPod(group, heightAt, colliders) {
  const { x, z } = OLD_POD, radius = 2.4, y = heightAt(x, z);
  const pod = new THREE.Group();
  pod.position.set(x, y + 1.7, z);
  // A shell open towards the Lowhum beacon.
  const shell = new THREE.SphereGeometry(radius, 14, 10, Math.PI * 1.5 + 0.95, Math.PI * 2 - 1.9);
  pod.add(new THREE.Mesh(shell, solid(0x8f86b0, { side: THREE.DoubleSide, emissive: 0x1d1830 })));
  const ink = bright(0xc9a564);
  for (const path of spiralPaths()) {
    const curve = new THREE.CatmullRomCurve3(path.map(([px, py]) =>
      new THREE.Vector3(px, py, Math.sqrt(radius * radius - px * px - py * py) - 0.12)));
    pod.add(new THREE.Mesh(new THREE.TubeGeometry(curve, path.length * 3, 0.035, 4), ink));
  }
  group.add(pod);
  colliders.push({ x, z, r: radius - 0.2, always: true });
}
