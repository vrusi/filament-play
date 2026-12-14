// Vell: slight, pale people with large dark eyes, feathered antennae, a ruff of
// down, a garment of petals and wings on their backs. They speak in light.

const VELL_LOOKS = {
  pell:  { skin: 0xd9d2ee, down: 0xfbf7ff, garment: [0x5a46a0, 0xb8a2e6], wing: [0x6f8fe8, 0xf0c874] },
  ember: { skin: 0xd8c3b6, down: 0xf4e6cf, garment: [0x7a4a52, 0xd8a870], wing: [0x8a7fa8, 0xc8ac7c] },
  grey:  { skin: 0xbcb8cc, down: 0xd8d4e0, garment: [0x4a4866, 0x8f8aab], wing: [0x77759a, 0xa8a4bc] },
};

// The parts only a Vell has, in the same measures as a person.
function vellParts(look) {
  const parts = [], add = (geometry, low, high, matrix) => parts.push([tinted(geometry, low, high), matrix]);
  // Antennae: a fine stem carrying a broad feather.
  for (const side of [-1, 1]) {
    add(sweep(mirror(side, [[0.035, 1.9, 0.06], [0.075, 2.01, 0.07], [0.13, 2.07, 0.05]]), [0.009, 0.007, 0.006], 4), look.down);
    add(petalShape(0.34, 0.25, -0.35), look.garment[1], look.down, placed(side * 0.12, 2.06, 0.05, -0.25, 0, -side * 1.05, 0.24));
  }
  // Down at the throat: two rings of soft points.
  for (const [count, height, out, long] of [[11, 1.53, 0.07, 0.11], [9, 1.57, 0.05, 0.08]]) {
    for (let i = 0; i < count; i++) {
      const a = (i + (count > 9 ? 0 : 0.5)) / count * Math.PI * 2, x = Math.sin(a), z = Math.cos(a);
      add(sweep([[x * out * 0.6, height + 0.02, z * out * 0.5], [x * (out + long * 0.45), height - 0.015, z * (out * 0.8 + long * 0.3)],
        [x * (out + long), height - 0.07, z * (out * 0.7 + long * 0.55)]], [0.028, 0.038, 0.002], 4), look.down);
    }
  }
  // Petals falling from the waist, in two layers.
  for (const [count, top, long, turn] of [[9, 1.14, 0.5, 0], [9, 1.12, 0.36, 0.5]]) {
    for (let i = 0; i < count; i++) {
      const a = (i + turn) / count * Math.PI * 2;
      const petal = petalShape(0.3, 0.3, turn ? -0.22 : -0.14);
      add(petal, look.garment[1], look.garment[0], placed(Math.sin(a) * 0.1, top, Math.cos(a) * 0.082, 0.22, a + Math.PI, Math.PI, 0.5, long, 0.5));
    }
  }
  return parts;
}

// One wing as flat facets fanned from its root, dark at the root and gold at the tip.
function wingShape([root, tip]) {
  const fan = (points, fold) => {
    const positions = [], colors = [], from = new THREE.Color(root), to = new THREE.Color(tip);
    for (let i = 1; i < points.length; i++) {
      for (const [x, y] of [[0, 0], points[i - 1], points[i]]) {
        positions.push(x, y, Math.abs(y) * fold * (i % 2 ? 1 : -1));
        const c = from.clone().lerp(to, smoothstep(0.2, 1, Math.hypot(x, y)));
        colors.push(c.r, c.g, c.b);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geometry;
  };
  const mark = (x, y, r) => [tinted(new THREE.CircleGeometry(r, 4), 0xfff0c8), placed(x, y, 0.02)];
  return mergeParts([
    [fan([[0.14, 0.34], [0.46, 0.68], [0.84, 0.86], [0.98, 0.64], [0.86, 0.3], [0.6, 0.06], [0.2, -0.02]], 0.05)],
    [fan([[0.22, -0.06], [0.52, -0.22], [0.6, -0.48], [0.44, -0.7], [0.22, -0.6], [0.08, -0.3], [0.02, -0.08]], 0.05)],
    mark(0.7, 0.58, 0.075), mark(0.38, -0.4, 0.05),
  ]);
}

const VELL_SKIN = solid(0xffffff, { vertexColors: true, side: THREE.DoubleSide, emissive: 0x1c1830 });
const VELL_WING = solid(0xffffff, { vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a2a4a, transparent: true, opacity: 0.86, depthWrite: false });
const vellBuilt = new Map(); // one body and wing per look, shared

function buildVell(name) {
  if (!vellBuilt.has(name)) {
    const look = VELL_LOOKS[name];
    const body = makeFigure({
      skin: look.skin, hair: look.down, brow: 0x8a7fb0, cloth: look.garment[0], sleeve: look.skin, trim: look.garment[1],
      legs: look.skin, boots: look.skin, eyes: [1.3, 2], ears: null, plain: true,
      figure: { shoulders: 0.155, waist: 0.092, hips: 0.11, longHair: false },
    }, VELL_SKIN, vellParts(look));
    vellBuilt.set(name, { body, wing: wingShape(look.wing) });
  }
  return vellBuilt.get(name);
}

// `rest` is the colour of their light when nothing in particular is being said.
function makeVell({ size = 1, rest = MOODS.calm, strength = 0.35, spread = 1, look = 'pell' } = {}) {
  const built = buildVell(look);
  const group = new THREE.Group();
  const body = built.body.clone(); // shares geometry
  group.add(body);
  const flaps = [-1, 1].map(side => {
    const hinge = new THREE.Group();
    hinge.position.set(side * 0.04, 1.36, -0.12);
    const wing = new THREE.Mesh(built.wing, VELL_WING);
    wing.scale.x = side;
    hinge.add(wing);
    body.add(hinge);
    return { hinge, side };
  });
  const shine = glow(rest, 1.5, strength);
  shine.position.set(0, 1.4, -0.25);
  body.add(shine);
  const full = 0.78 * size;
  group.scale.setScalar(full);
  let flying = false;

  const was = new THREE.Vector3();
  // The arms and legs, as makeFigure adds them: each with its elbow or knee inside.
  const limbs = body.children.slice(1, 5).map((limb, i) => ({ limb, joint: limb.children[0], swing: i === 1 || i === 2 ? -1 : 1 }));
  let stride = 0, last = 0;
  return {
    group,
    setMood(mood) {
      shine.material.color.setHex(mood ? MOODS[mood] : rest);
      shine.material.opacity = mood === 'none' ? 0 : strength;
    },
    // On the wing: `near` grows them from a spark to full size as they come closer.
    fly(near) {
      flying = true;
      group.scale.setScalar(full * (0.04 + 0.96 * near));
    },
    land() {
      flying = false;
      group.scale.setScalar(full);
    },
    // Wings breathe slowly, and legs swing when they are moving. In the air the
    // wings beat and the legs trail.
    animate(time) {
      const dt = Math.min(0.1, time - last);
      last = time;
      const moving = group.position.distanceTo(was) > dt * 0.6;
      was.copy(group.position);
      stride = clamp(stride + (moving ? dt : -dt) * 5, 0, 1);
      limbs.forEach((part, i) => {
        stepLimb(part, i % 2, time * 9, stride);
        if (!flying) return;
        part.limb.rotation.x = 0.25; // trailing
        part.joint.rotation.x = i % 2 ? 0.7 : -0.5;
      });
      const angle = flying ? 0.45 + Math.sin(time * 13) * 0.55
        : (1 - spread) * 1.15 + 0.25 + Math.sin(time * 1.6) * 0.12 * spread;
      for (const { hinge, side } of flaps) hinge.rotation.y = side * angle;
    },
  };
}
