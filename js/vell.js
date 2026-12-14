// Vell: small, fluffy, moth-like people who speak in light. All share shapes.

const VELL_PARTS = (() => {
  const outline = points => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    for (const p of points) shape.bezierCurveTo(...p);
    return new THREE.ShapeGeometry(shape, 14);
  };
  // One fluffy body: head, cheeks, a collar of soft tufts, little arms and feet.
  const tufts = Array.from({ length: 14 }, (_, i) => {
    const a = i / 14 * Math.PI * 2;
    return bar([Math.sin(a) * 0.14, 0.28, Math.cos(a) * 0.12], [Math.sin(a) * 0.27, 0.22 + (i % 2) * 0.035, Math.cos(a) * 0.23 + 0.01], 0.07, 0.018);
  });
  const body = sculpt([
    ball([0, -0.02, 0], [0.24, 0.31, 0.21]),
    ball([0, 0.52, 0.04], [0.27, 0.245, 0.24]),
    ball([-0.1, 0.45, 0.17], [0.12, 0.09, 0.1]),
    ball([0.1, 0.45, 0.17], [0.12, 0.09, 0.1]),
    ...tufts,
    ...[-1, 1].flatMap(s => [
      bar([s * 0.17, 0.14, 0.08], [s * 0.07, 0.0, 0.24], 0.055, 0.038),
      bar([s * 0.1, -0.24, 0.02], [s * 0.12, -0.38, 0.08], 0.075, 0.055),
    ]),
  ], { cell: 0.015, blend: 0.06 });
  // A feathered feeler curving up and out, for the right side.
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(0, 0.34, 0), new THREE.Vector3(0.24, 0.38, 0));
  const spine = Array.from({ length: 8 }, (_, i) => curve.getPoint((i + 1) / 8).toArray());
  const feeler = sculpt(spine.slice(1).flatMap((p, i) => [
    bar(spine[i], p, 0.016),
    ...[-1, 1].map(s => bar(p, [p[0] + s * 0.02 - 0.03, p[1] + s * (0.075 - i * 0.007), p[2]], 0.014, 0.006)),
  ]).concat(bar([0, 0, 0], spine[0], 0.022, 0.016)), { cell: 0.008, blend: 0.012 });
  return {
    body, feeler,
    eye: new THREE.SphereGeometry(0.092, 24, 18),
    spark: new THREE.SphereGeometry(0.027, 10, 8),
    fore: outline([[0.2, 0.55, 0.75, 0.95, 1.1, 0.7], [1.25, 0.45, 0.85, 0.05, 0.55, -0.02], [0.35, -0.06, 0.1, -0.02, 0, 0]]),
    hind: outline([[0.35, -0.02, 0.75, -0.2, 0.68, -0.5], [0.6, -0.8, 0.2, -0.7, 0.12, -0.42], [0.06, -0.25, 0, -0.1, 0, 0]]),
  };
})();
const softFur = (color, emissive) => rimmed(solid(color, { emissive, flatShading: false }), 0.9);
const VELL_FURS = { pearl: softFur(0xe4ddf0, 0x282446), warm: softFur(0xeadcc4, 0x332a22), grey: softFur(0xb9b4c4, 0x222030) };
const VELL_EYE = bright(0x17132e);
const VELL_SPARK = bright(0xffffff);
const vellWing = (root, tip, mark, opacity) => solid(0xffffff, {
  map: paintWing(root, tip, mark), transparent: true, depthWrite: false, side: THREE.DoubleSide,
  emissive: 0x1c2040, opacity, flatShading: false,
});
// Pale blue at the root, turning to gold at the tips. An elder's have faded.
const WINGS = { young: vellWing(0x6f9bff, 0xffc96a, 0x7a4fc0, 0.86), worn: vellWing(0x8f8cb0, 0xbda684, 0x5c5478, 0.66) };

// `rest` is the colour of their light when nothing in particular is being said.
function makeVell({ size = 1, rest = MOODS.calm, strength = 0.6, wings = 'young', spread = 1, fur = 'pearl' } = {}) {
  const group = new THREE.Group();
  const add = (geometry, material, x, y, z, parent = group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  add(VELL_PARTS.body, VELL_FURS[fur], 0, 0, 0);
  const flaps = [-1, 1].map(side => {
    add(VELL_PARTS.eye, VELL_EYE, side * 0.125, 0.535, 0.215);
    add(VELL_PARTS.spark, VELL_SPARK, side * 0.1, 0.572, 0.297);
    add(VELL_PARTS.spark, VELL_SPARK, side * 0.15, 0.505, 0.3).scale.setScalar(0.45);
    add(VELL_PARTS.feeler, VELL_FURS[fur], side * 0.09, 0.73, 0.05).scale.x = side;
    const hinge = new THREE.Group();
    hinge.position.set(side * 0.1, 0.16, -0.18);
    group.add(hinge);
    for (const part of [VELL_PARTS.fore, VELL_PARTS.hind]) add(part, WINGS[wings], 0, 0, 0, hinge).scale.x = side;
    return { hinge, side };
  });
  const shine = glow(rest, 2.4, strength);
  group.add(shine);
  group.scale.setScalar(size);

  return {
    group,
    setMood(mood) {
      shine.material.color.setHex(mood ? MOODS[mood] : rest);
      shine.material.opacity = mood === 'none' ? 0 : strength;
    },
    // Folded wings barely move; open ones beat slowly.
    animate(time) {
      const angle = (1 - spread) * 1.2 + Math.sin(time * 5) * 0.3 * spread;
      for (const { hinge, side } of flaps) hinge.rotation.y = side * angle;
    },
  };
}
