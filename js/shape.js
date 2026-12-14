// The one way shapes are made (see docs/art-direction.md): rings of points joined
// into flat faces. `loft` stacks rings upward, `sweep` threads them along a path.

const placed = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

// Joins rings of equal length into a closed, flat-faced shape.
function skin(rings) {
  const positions = [];
  const face = (a, b, c) => positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  const sides = rings[0].length;
  const middle = ring => ring.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(sides);
  const first = rings[0], last = rings[rings.length - 1], low = middle(first), high = middle(last);
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides;
    face(low, first[next], first[i]);
    face(high, last[i], last[next]);
    for (let r = 1; r < rings.length; r++) {
      const below = rings[r - 1], above = rings[r];
      face(below[i], below[next], above[next]);
      face(below[i], above[next], above[i]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Rings from the bottom up: [height, radius across, radius deep, x, z, dip].
// A face points forward (+z). `dip` lets the back of a ring hang lower.
const loft = (rings, sides = 8) => skin(rings.map(([y, rx, rz = rx, x = 0, z = 0, dip = 0]) =>
  Array.from({ length: sides }, (_, i) => {
    const a = (i + 0.5) / sides * Math.PI * 2;
    return new THREE.Vector3(x + Math.sin(a) * rx, y - dip * Math.max(0, -Math.cos(a)), z + Math.cos(a) * rz);
  })));

// A rod along `points`, with a radius for each.
function sweep(points, radii, sides = 6) {
  const path = points.map(p => new THREE.Vector3(...p));
  const forward = new THREE.Vector3(0, 0, 1), up = new THREE.Vector3(0, 1, 0);
  return skin(path.map((at, k) => {
    const along = path[Math.min(k + 1, path.length - 1)].clone().sub(path[Math.max(k - 1, 0)]).normalize();
    const ref = Math.abs(along.z) > 0.9 ? up : forward;
    const deep = ref.clone().addScaledVector(along, -ref.dot(along)).normalize();
    const across = along.clone().cross(deep);
    return Array.from({ length: sides }, (_, i) => {
      const a = (i + 0.5) / sides * Math.PI * 2;
      return at.clone().addScaledVector(across, Math.sin(a) * radii[k]).addScaledVector(deep, Math.cos(a) * radii[k]);
    });
  }));
}

// Colours a shape from `low` at its bottom to `high` at its top, or all one colour.
function tinted(geometry, low, high = low) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox, position = geometry.attributes.position;
  const from = new THREE.Color(low), to = new THREE.Color(high), c = new THREE.Color(), colors = [];
  for (let i = 0; i < position.count; i++) {
    c.copy(from).lerp(to, (position.getY(i) - min.y) / (max.y - min.y || 1));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

// A petal or leaf one unit long: base at the origin, tip towards +y. `cup` hollows
// it towards +z, and `curl` bends the tip the same way (or back, when negative).
function petalShape(width, cup, curl) {
  const geometry = new THREE.PlaneGeometry(1, 1, 2, 4), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i) * 2, along = position.getY(i) + 0.5;
    const half = width / 2 * Math.sin(Math.PI * Math.min(0.999, 0.1 + along * 0.9));
    position.setXYZ(i, across * half, along, cup * across * across * half + curl * along * along);
  }
  return geometry;
}

// Joins [geometry, matrix] pairs into one flat-shaded shape, keeping any colours.
// The parts are used up.
function mergeParts(parts) {
  const positions = [], colors = [];
  for (const [geometry, matrix] of parts) {
    const part = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    if (matrix) part.applyMatrix4(matrix);
    for (const v of part.attributes.position.array) positions.push(v);
    if (part.attributes.color) for (const v of part.attributes.color.array) colors.push(v);
    part.dispose();
  }
  for (const [geometry] of parts) geometry.dispose();
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (colors.length) merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  merged.computeVertexNormals();
  return merged;
}
