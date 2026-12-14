// The moon's shapes and looks: everything that grows is made from this one set.

const POD_PROFILE = [[0.02, 0], [0.62, 0.18], [0.98, 0.75], [1, 1.35], [0.74, 2.05], [0.36, 2.55], [0.04, 2.95]];

// A pointed petal wrapped round a body of [radius, height] points, from its base up to
// `reach` (0 to 1) of the way, `spread` radians wide, with the tip standing away.
function wrapShape(profile, spread, reach) {
  const outline = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  const geometry = new THREE.PlaneGeometry(1, 1, 2, 6), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i), along = position.getY(i) + 0.5;
    const { x: radius, y } = outline.getPoint(along * reach);
    const angle = across * spread * Math.sin(Math.PI * (0.15 + 0.85 * along));
    const out = radius * 1.08 + 0.04 + 0.3 * along ** 5;
    position.setXYZ(i, Math.sin(angle) * out, y, Math.cos(angle) * out);
  }
  return geometry;
}

// A closed bud: a body wrapped in pointed petals, capped with leaves where it hangs.
// The front, towards +z, falls between two petals, for a window or a doorway.
function budShape() {
  const body = loft(POD_PROFILE.map(([r, y]) => [y, r]), 9);
  const around = (count, make) => Array.from({ length: count }, (_, i) => make((i + 0.5) / count * Math.PI * 2));
  return mergeParts([
    [tinted(body, 0x41336e, 0x8a74bc)],
    ...around(5, a => [tinted(wrapShape(POD_PROFILE, 1.2, 0.8), 0x66509e, 0xbba6e2), placed(0, 0, 0, 0, a)]),
    ...around(5, a => [tinted(petalShape(0.5, 0.35, 0.5), 0x2f6470, 0x6fb8a8), placed(0, 2.85, 0, 2.15, a, 0, 0.9)]),
  ]);
}

// One of each shape, so that every kind is drawn in a single go. Made anew for each world.
function worldShapes() {
  const petals = (count, shape, low, high, lay) => Array.from({ length: count }, (_, i) =>
    [tinted(shape(), low, high), lay(i, i / count * Math.PI * 2)]);
  const rock = loft([[-0.1, 0.8, 0.7], [0.25, 1, 0.85, 0.05], [0.6, 0.66, 0.6, -0.1, 0.05], [0.82, 0.24, 0.26, -0.16, 0.08]], 6);
  return {
    bud: budShape(),
    collar: mergeParts(petals(9, () => petalShape(0.6, 0.4, -0.3), 0x2a5565, 0x84c4b6,
      (i, a) => placed(Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05, 0.75, a, 0, 1.25))),
    opening: loft([[-1, 0.15], [-0.6, 0.85], [0.1, 1], [0.7, 0.66], [1, 0.05]], 8),
    crown: mergeParts([
      ...petals(8, () => petalShape(0.62, 0.45, -0.28), 0x8a6ab8, 0xe9dcf6, (i, a) => placed(0, 0, 0, 1.12, a, 0, 1)),
      ...petals(6, () => petalShape(0.5, 0.5, 0.18), 0x6a4ea6, 0xd6c2f2, (i, a) => placed(0, 0.02, 0, 0.55, a + 0.4, 0, 0.66)),
    ]),
    // A living stem one unit long towards +z: thick at each end, sagging and winding between.
    beam: tinted(sweep([[0, 0, 0], [0.11, -0.2, 0.25], [0, -0.34, 0.5], [-0.11, -0.2, 0.75], [0, 0, 1]],
      [0.14, 0.085, 0.06, 0.085, 0.14], 5), 0x2a5a66, 0x6aa79c),
    // One unit tall, leaning out and back.
    stem: tinted(sweep([[0, 0, 0], [0.09, 0.3, 0.02], [0.11, 0.65, 0.01], [0, 1, 0]], [0.042, 0.03, 0.023, 0.018], 6), 0x2e3766, 0x55699a),
    leaf: tinted(petalShape(0.5, 0.45, -0.42), 0x1f3d55, 0x5fb0a2),
    bell: tinted(loft([[0, 0.5], [0.2, 0.34], [0.6, 0.3], [0.86, 0.04]], 5), 0xffe6b0, 0xb79ae0),
    stalk: tinted(sweep([[0, 0, 0], [0.05, 0.55, 0], [0, 1, 0]], [0.03, 0.018, 0.012], 4), 0x2e3766, 0x55699a),
    bead: tinted(new THREE.OctahedronGeometry(1, 0), 0xffffff),
    pad: mergeParts([[tinted(new THREE.CircleGeometry(0.55, 7, 0.4, 5.7), 0x2c6a6a), placed(0, 0, 0, -Math.PI / 2)]]),
    rock: tinted(rock, 0x2c2a4c, 0x6f6a9a),
  };
}

function worldLooks() {
  const grown = emissive => solid(0xffffff, { vertexColors: true, side: THREE.DoubleSide, emissive });
  return {
    shell: grown(0x1c1638), crown: grown(0x2a1e3e), leaf: grown(0x08181e), stem: grown(0x0c1022), rock: grown(0x08081a),
    warm: bright(0xe2a95a), spark: bright(COLORS.filament),
  };
}
