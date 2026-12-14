// Shapes for grown things: cupped petals, shells made of them, and a way to join
// many parts into one shape so it is drawn in one go.

const placed = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

// Colours a shape from `low` at its bottom to `high` at its top.
function tinted(geometry, low, high) {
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

// A petal one unit long: base at the origin, tip towards +y. `cup` hollows it
// towards +z, and `curl` bends the tip the same way (or back, when negative).
function petalShape(width, cup, curl) {
  const geometry = new THREE.PlaneGeometry(1, 1, 4, 7), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i) * 2, along = position.getY(i) + 0.5;
    const half = width / 2 * Math.sin(Math.PI * (0.08 + along * 0.9));
    position.setXYZ(i, across * half, along, cup * across * across * half + curl * along * along);
  }
  return geometry;
}

// A pointed petal wrapped round a body of [radius, height] points, from its base up to
// `reach` (0 to 1) of the way, `spread` radians wide, with the tip standing away.
function wrapShape(profile, spread, reach) {
  const outline = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  const geometry = new THREE.PlaneGeometry(1, 1, 4, 9), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i), along = position.getY(i) + 0.5;
    const { x: radius, y } = outline.getPoint(along * reach);
    const angle = across * spread * Math.sin(Math.PI * (0.15 + 0.85 * along));
    const out = radius * 1.06 + 0.04 + 0.3 * along ** 5;
    position.setXYZ(i, Math.sin(angle) * out, y, Math.cos(angle) * out);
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
