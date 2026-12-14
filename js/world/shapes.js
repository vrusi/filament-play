// Undergold's shapes: petal buds, blooms, leaves and bells.

const POD_PROFILE = [[0.02, 0], [0.62, 0.18], [0.98, 0.75], [1, 1.35], [0.74, 2.05], [0.36, 2.55], [0.04, 2.95]];

// A closed bud: a body wrapped in pointed petals, capped with leaves where it hangs.
// The front, towards +z, falls between two petals, for a window or a doorway.
function budShape() {
  const body = new THREE.LatheGeometry(POD_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 12);
  const around = (count, make) => Array.from({ length: count }, (_, i) => make((i + 0.5) / count * Math.PI * 2));
  return mergeParts([
    [tinted(body, 0x4a3b7e, 0x8d78c0)],
    ...around(5, a => [tinted(wrapShape(POD_PROFILE, 1.25, 0.8), 0x7359b0, 0xb4a0dc), placed(0, 0, 0, 0, a)]),
    ...around(5, a => [tinted(petalShape(0.5, 0.35, 0.5), 0x2f6470, 0x6fb8a8), placed(0, 2.85, 0, 2.15, a, 0, 0.9)]),
  ]);
}

// One of each shape, joined so that every kind is drawn in a single go.
function undergoldShapes() {
  const petals = (count, shape, low, high, lay) => Array.from({ length: count }, (_, i) =>
    [tinted(shape(), low, high), lay(i, i / count * Math.PI * 2)]);
  return {
    bud: budShape(),
    collar: mergeParts(petals(9, () => petalShape(0.6, 0.4, -0.3), 0x2f5f6e, 0x8fd0c0,
      (i, a) => placed(Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05, 0.75, a, 0, 1.25))),
    opening: new THREE.SphereGeometry(1, 10, 8),
    crown: mergeParts([
      ...petals(8, () => petalShape(0.62, 0.45, -0.28), 0xd89a48, 0xf3dcc0, (i, a) => placed(0, 0, 0, 1.12, a, 0, 1)),
      ...petals(6, () => petalShape(0.5, 0.5, 0.18), 0x8c6fc4, 0xf6efff, (i, a) => placed(0, 0.02, 0, 0.55, a + 0.4, 0, 0.66)),
    ]),
    leaf: tinted(petalShape(0.55, 0.35, -0.42), 0x24485e, 0x6fc0ae),
    bell: tinted(new THREE.LatheGeometry([[0.5, 0], [0.34, 0.2], [0.3, 0.6], [0.04, 0.85]].map(([r, y]) => new THREE.Vector2(r, y)), 6), 0xffe6b0, 0xb79ae0),
    stalk: new THREE.CylinderGeometry(0.012, 0.03, 1, 4).translate(0, 0.5, 0),
    bead: new THREE.IcosahedronGeometry(1, 1),
    pad: mergeParts([[tinted(new THREE.CircleGeometry(0.55, 9, 0.4, 5.7), 0x2c6a6a, 0x4f9a8a), placed(0, 0, 0, -Math.PI / 2)]]),
  };
}
