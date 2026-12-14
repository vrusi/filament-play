// Vell: slight, pale people with large dark eyes, feathered antennae, a ruff of
// down and wings on their backs. They wear close suits threaded with Filament,
// which is their technology, and speak in light.

// suit, harness, the light in the threads, and the wings' root and tip.
const VELL_LOOKS = {
  pell:  { skin: 0xd9d2ee, down: 0xfbf7ff, suit: 0x3b3570, harness: 0xaeb2cc, thread: 0x9fe8ff, wing: [0x5f7fd8, 0xc9d8f4] },
  ember: { skin: 0xd8c3b6, down: 0xf4e6cf, suit: 0x553845, harness: 0xc0a47c, thread: 0xffcf7a, wing: [0x77698f, 0xd6c4a8] },
  grey:  { skin: 0xbcb8cc, down: 0xd8d4e0, suit: 0x3a3a52, harness: 0x8f93a8, thread: 0xb9c2d8, wing: [0x66647f, 0xb4b2c4] },
};

// The parts only a Vell has, in the same measures as a person.
function vellParts(look) {
  const parts = [], add = (geometry, low, high, matrix) => parts.push([tinted(geometry, low, high), matrix]);
  // Antennae: a fine stem carrying a broad feather.
  for (const side of [-1, 1]) {
    add(sweep(mirror(side, [[0.035, 1.9, 0.06], [0.075, 2.01, 0.07], [0.13, 2.07, 0.05]]), [0.009, 0.007, 0.006], 4), look.down);
    add(petalShape(0.34, 0.25, -0.35), look.thread, look.down, placed(side * 0.12, 2.06, 0.05, -0.25, 0, -side * 1.05, 0.24));
  }
  // Down at the throat: two rings of soft points.
  for (const [count, height, out, long] of [[11, 1.53, 0.07, 0.11], [9, 1.57, 0.05, 0.08]]) {
    for (let i = 0; i < count; i++) {
      const a = (i + (count > 9 ? 0 : 0.5)) / count * Math.PI * 2, x = Math.sin(a), z = Math.cos(a);
      add(sweep([[x * out * 0.6, height + 0.02, z * out * 0.5], [x * (out + long * 0.45), height - 0.015, z * (out * 0.8 + long * 0.3)],
        [x * (out + long), height - 0.07, z * (out * 0.7 + long * 0.55)]], [0.028, 0.038, 0.002], 4), look.down);
    }
  }
  // The harness: straps to a node on the chest, a belt, cuffs at the throat and
  // the mount the wings grow their threads from.
  for (const side of [-1, 1]) add(sweep([[side * 0.13, 1.47, 0.07], [side * 0.05, 1.37, 0.115], [0, 1.31, 0.12]], [0.012, 0.012, 0.01], 4), look.harness);
  add(loft([[1.09, 0.112, 0.102], [1.135, 0.104, 0.098]], 8), look.harness);
  add(loft([[-0.03, 0.035], [0, 0.085], [0.03, 0.035]], 6).rotateX(Math.PI / 2), look.harness, undefined, placed(0, 1.36, -0.12));
  return parts;
}

// The lines of light threaded through the suit.
function vellThreads() {
  const threads = [], line = (points, radius = 0.0055) => threads.push([sweep(points, points.map(() => radius), 4)]);
  for (const side of [-1, 1]) {
    line([[side * 0.1, 1.46, 0.092], [side * 0.03, 1.33, 0.128], [side * 0.055, 1.14, 0.104], [side * 0.085, 0.98, 0.112]]);
    line([[side * 0.02, 1.36, -0.135], [side * 0.05, 1.2, -0.1], [side * 0.07, 1.0, -0.108]]);
  }
  threads.push([new THREE.OctahedronGeometry(1, 0), placed(0, 1.31, 0.135, 0, 0, 0, 0.022, 0.032, 0.012)]);
  return mergeParts(threads);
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
const VELL_WING = solid(0xffffff, { vertexColors: true, side: THREE.DoubleSide, emissive: 0x1c1c38, transparent: true, opacity: 0.62, depthWrite: false });
const vellBuilt = new Map(); // one body and wing per look, shared

// Threads of light running out across a wing from its root.
const WING_VEINS = mergeParts([[[0.45, 0.45], [0.92, 0.72]], [[0.5, 0.2], [0.82, 0.32]], [[0.28, 0.4], [0.5, 0.64]],
  [[0.3, -0.24], [0.52, -0.46]], [[0.16, -0.3], [0.26, -0.58]]].map(([mid, end]) =>
  [sweep([[0, 0, 0.012], [...mid, 0.03], [...end, 0.03]], [0.009, 0.006, 0.002], 4)]));

function buildVell(name) {
  if (!vellBuilt.has(name)) {
    const look = VELL_LOOKS[name];
    const body = makeFigure({
      skin: look.skin, hair: look.down, brow: 0x8a7fb0, cloth: look.suit, sleeve: look.suit,
      legs: look.suit, boots: look.harness, eyes: [1.3, 2], ears: null, plain: true,
      figure: { shoulders: 0.155, waist: 0.092, hips: 0.11, longHair: false },
    }, VELL_SKIN, vellParts(look));
    const light = bright(look.thread);
    body.add(new THREE.Mesh(vellThreads(), light));
    vellBuilt.set(name, { body, wing: wingShape(look.wing), light });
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
    const veins = new THREE.Mesh(WING_VEINS, built.light);
    veins.scale.x = side;
    hinge.add(wing, veins);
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
