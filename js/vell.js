// Vell: small, fluffy, moth-like people who speak in light. All share shapes.

const VELL_PARTS = (() => {
  const wing = new THREE.Shape();
  wing.moveTo(0, 0);
  wing.bezierCurveTo(0.3, 0.75, 1.0, 0.7, 0.95, 0.25);
  wing.bezierCurveTo(0.9, -0.05, 0.6, -0.05, 0.45, -0.1);
  wing.bezierCurveTo(0.75, -0.5, 0.25, -0.65, 0, -0.1);
  return {
    body: new THREE.IcosahedronGeometry(0.3, 1).scale(1, 1.25, 0.9),
    head: new THREE.IcosahedronGeometry(0.24, 1),
    eye: new THREE.SphereGeometry(0.07, 8, 6),
    feeler: new THREE.ConeGeometry(0.025, 0.34, 4),
    wing: new THREE.ShapeGeometry(wing),
  };
})();
const VELL_FUR = solid(0xe4ddf0, { emissive: 0x2e2a48 });
const VELL_EYE = bright(0x151428);
const WING_LOOK = { transparent: true, side: THREE.DoubleSide, emissive: 0x3a3a66 };
const WINGS = { young: solid(0xbcd4ff, { ...WING_LOOK, opacity: 0.8 }), worn: solid(0xb5adc0, { ...WING_LOOK, opacity: 0.55 }) };

// `rest` is the colour of their light when nothing in particular is being said.
function makeVell({ size = 1, rest = MOODS.calm, strength = 0.6, wings = 'young', spread = 1 } = {}) {
  const group = new THREE.Group();
  const add = (geometry, material, x, y, z, parent = group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  add(VELL_PARTS.body, VELL_FUR, 0, 0, 0);
  add(VELL_PARTS.head, VELL_FUR, 0, 0.5, 0.05);
  const flaps = [-1, 1].map(side => {
    add(VELL_PARTS.eye, VELL_EYE, side * 0.11, 0.52, 0.25);
    add(VELL_PARTS.feeler, VELL_FUR, side * 0.1, 0.83, 0.05).rotation.z = -side * 0.45;
    const hinge = new THREE.Group();
    hinge.position.set(side * 0.12, 0.1, -0.18);
    group.add(hinge);
    add(VELL_PARTS.wing, WINGS[wings], 0, 0, 0, hinge).scale.x = side;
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
