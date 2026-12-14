// A low-poly person, about six and a half heads tall, facing +z with feet at 0.
// Everyone is built here: you, the Zirevi and the Vell.

const LIP = 0x8f4f62, EYE = 0x1d1730, LEATHER = 0x4d382f;
const mirror = (side, points) => points.map(([x, y, z]) => [side * x, y, z]);

// Eyes, brows, nose, mouth and ears, as a few deliberate shapes.
function faceParts(look) {
  const parts = [], add = (geometry, color, matrix) => parts.push([tinted(geometry, color), matrix]);
  const [wide, tall] = look.eyes, shade = new THREE.Color(look.skin).multiplyScalar(0.88).getHex();
  for (const side of [-1, 1]) {
    add(new THREE.OctahedronGeometry(1, 0), EYE, placed(side * 0.043, 1.766, 0.108, 0, side * 0.3, side * 0.12, 0.026 * wide, 0.0125 * tall, 0.01));
    add(new THREE.OctahedronGeometry(1, 0), 0xffffff, placed(side * 0.036, 1.771, 0.118, 0, 0, 0, 0.004));
    add(new THREE.BoxGeometry(0.052, 0.009, 0.012), look.brow, placed(side * 0.047, 1.804, 0.112, 0, side * 0.3, -side * 0.03));
    if (look.ears === 'pointed') add(sweep(mirror(side, [[0.1, 1.745, 0], [0.14, 1.79, -0.02], [0.185, 1.855, -0.055]]), [0.024, 0.018, 0.001], 4), look.skin);
    else if (look.ears) add(sweep(mirror(side, [[0.1, 1.735, -0.005], [0.122, 1.75, -0.008], [0.12, 1.785, -0.01]]), [0.02, 0.022, 0.01], 5), look.skin);
  }
  add(sweep([[0, 1.772, 0.106], [0, 1.728, 0.128], [0, 1.718, 0.106]], [0.006, 0.014, 0.006], 4), shade);
  add(new THREE.BoxGeometry(0.036, 0.008, 0.008), LIP, placed(0, 1.69, 0.103));
  return parts;
}

// A crown of faceted locks: swept from a parting, then long down the back or cropped.
function hairParts(color, long, crest) {
  const dark = new THREE.Color(color).multiplyScalar(0.78).getHex();
  const parts = [[tinted(loft([[1.81, 0.119, 0.094, 0, -0.035], [1.86, 0.122, 0.127, 0, -0.012], [1.915, 0.085, 0.096, 0, -0.012], [1.945, 0.025, 0.03, 0, -0.01]], 9), color)]];
  const lock = (points, radii, tone = color) => parts.push([tinted(sweep(points, radii, 5), tone)]);
  lock([[-0.04, 1.93, 0.03], [0.04, 1.89, 0.102], [0.102, 1.83, 0.09], [0.118, 1.77, 0.05]], [0.035, 0.04, 0.026, 0.004]);
  lock([[-0.04, 1.93, 0.03], [-0.09, 1.875, 0.085], [-0.115, 1.8, 0.055]], [0.035, 0.03, 0.004], dark);
  if (long) {
    parts.push([tinted(loft([[1.47, 0.11, 0.02, 0, -0.125], [1.56, 0.16, 0.042, 0, -0.125], [1.72, 0.142, 0.066, 0, -0.08], [1.85, 0.122, 0.085, 0, -0.05]], 9), dark, color)]);
    for (const [x, end] of [[-0.09, 1.34], [0.01, 1.3], [0.1, 1.36]]) lock([[x * 0.6, 1.66, -0.12], [x, 1.5, -0.135], [x * 1.15, end, -0.12]], [0.05, 0.045, 0.003], dark);
    for (const side of [-1, 1]) lock(mirror(side, [[0.105, 1.83, 0.03], [0.128, 1.72, 0.02], [0.125, 1.6, 0.035], [0.1, 1.5, 0.05]]), [0.028, 0.034, 0.024, 0.003]);
  } else {
    parts.push([tinted(loft([[1.72, 0.07, 0.03, 0, -0.085], [1.82, 0.116, 0.065, 0, -0.055]], 9), dark)]);
  }
  if (crest) for (let i = 0; i < 3; i++) lock([[0, 1.91 - i * 0.02, 0.05 - i * 0.065], [0, 2.0 - i * 0.025, 0.02 - i * 0.08]], [0.03, 0.002]);
  return parts;
}

// The coat: fitted, longer at the back, closed on a slant, with a belt and a standing collar.
function coatParts(look) {
  const { shoulders, waist, hips } = look.figure;
  const coat = look.cloth, shade = new THREE.Color(coat).multiplyScalar(0.72).getHex();
  const torso = [[1.13, waist, 0.088], [1.3, shoulders * 0.8, 0.118], [1.43, shoulders, 0.1], [1.51, shoulders * 0.7, 0.08], [1.55, 0.06, 0.06]];
  const parts = [[tinted(loft([
    look.robe ? [0.04, hips * 1.7, 0.2, 0, -0.01] : [0.82, hips * 1.14, 0.125, 0, -0.008, 0.09],
    [0.99, hips, 0.108], ...torso]), shade, coat)]];
  const add = (geometry, color, matrix) => parts.push([tinted(geometry, color), matrix]);
  if (look.plain) return parts;
  add(loft([[1.075, waist * 1.14, 0.106], [1.13, waist * 1.1, 0.1]]), LEATHER);
  add(new THREE.OctahedronGeometry(1, 0), look.trim, placed(0, 1.103, 0.112, 0, 0, 0, 0.028, 0.032, 0.012));
  add(loft([[0.985, 0.033, 0.022, waist * 1.05, 0.06], [1.072, 0.044, 0.03, waist * 1.05, 0.06]], 6), LEATHER);
  add(sweep([[-shoulders * 0.55, 1.49, 0.062], [-0.02, 1.36, 0.118], [waist * 0.55, 1.14, 0.092]], [0.011, 0.012, 0.01], 4), look.trim);
  add(loft([[1.5, 0.082, 0.078], [1.59, 0.067, 0.064, 0, -0.01]]), look.trim);
  return parts;
}

// One limb at `step` of a walk. A knee bends while its leg swings forward, and an
// elbow stays a little crooked.
function stepLimb({ limb, joint, swing }, isLeg, step, stride) {
  limb.rotation.x = Math.sin(step) * 0.5 * stride * swing;
  joint.rotation.x = isLeg
    ? Math.max(0, -Math.cos(step) * swing) * 1.1 * stride
    : -(0.3 + Math.max(0, -Math.sin(step) * swing) * 0.5) * stride;
}

// Returns a group with swinging arms and legs. `look` says what colour and shape.
// `plain` leaves out the coat's details, and `extras` are parts added by the caller.
function makeFigure(look, material, extras = []) {
  const group = new THREE.Group();
  const limbs = [];
  const add = (parts, x = 0, y = 0, parent = group) => {
    const mesh = new THREE.Mesh(mergeParts(parts), material);
    mesh.position.set(x, y, 0);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const neck = tinted(sweep([[0, 1.5, -0.005], [0, 1.68, 0.005]], [0.05, 0.044], 7), look.skin);
  const head = tinted(loft([[1.638, 0.03, 0.028, 0, 0.066], [1.67, 0.078, 0.078, 0, 0.026], [1.735, 0.108, 0.108, 0, 0.004],
    [1.805, 0.114, 0.118], [1.875, 0.096, 0.108, 0, -0.01], [1.925, 0.044, 0.05, 0, -0.012]], 10), look.skin);
  add([...coatParts(look), [neck], [head], ...faceParts(look), ...(look.hair === null ? [] : hairParts(look.hair, look.figure.longHair, look.crest)), ...extras]);

  // Each limb is two pieces: the lower one hangs from an elbow or a knee.
  const jointed = (upper, lower, [jx, jy, jz], x, y, swing) => {
    const limb = add(upper, x, y);
    const joint = add(lower, 0, 0, limb);
    joint.geometry.translate(-jx, -jy, -jz);
    joint.position.set(jx, jy, jz);
    limbs.push({ limb, joint, swing });
  };
  const { shoulders } = look.figure;
  for (const side of [-1, 1]) {
    const x = side * (shoulders - 0.03), elbow = [side * 0.045, -0.29, -0.012], wrist = [side * 0.07, -0.55, 0.018];
    const cuff = [side * 0.066, -0.5, 0.012];
    const upper = [[tinted(sweep([[0, 0.035, 0], [side * 0.012, -0.03, 0], elbow], [0.03, 0.058, 0.043], 6), look.sleeve)]];
    const lower = [
      [tinted(sweep([elbow, wrist], [0.042, 0.036], 6), look.sleeve)],
      [tinted(sweep([cuff, wrist], [0.043, 0.042], 6), look.trim)],
      [tinted(sweep([wrist, mirror(side, [[0.078, -0.61, 0.026]])[0], mirror(side, [[0.076, -0.665, 0.032]])[0]], [0.026, 0.033, 0.012], 5), look.skin)],
      [tinted(sweep([mirror(side, [[0.066, -0.575, 0.03]])[0], mirror(side, [[0.05, -0.625, 0.062]])[0]], [0.015, 0.006], 4), look.skin)],
    ];
    if (look.line) lower.push([tinted(new THREE.BoxGeometry(0.008, 0.07, 0.014), look.line), placed(side * 0.099, -0.61, 0.028)]);
    jointed(upper, lower, elbow, x, 1.44, -side * 0.7);

    const knee = [0, -0.44, 0.012];
    const thigh = [[tinted(sweep([[0, 0, 0], knee], [0.088, 0.056], 6), look.legs)]];
    const shin = [
      [tinted(sweep([knee, [0, -0.82, -0.006]], [0.058, 0.04], 6), look.legs)],
      [tinted(loft(look.plain
        ? [[-0.98, 0.036, 0.085, 0, 0.03], [-0.94, 0.036, 0.07, 0, 0.022], [-0.88, 0.028, 0.032], [-0.78, 0.041, 0.043]]
        : [[-0.98, 0.066, 0.125, 0, 0.038], [-0.925, 0.064, 0.115, 0, 0.032], [-0.88, 0.05, 0.062, 0, 0],
          [-0.72, 0.062, 0.066, 0, -0.008], [-0.6, 0.066, 0.068, 0, -0.004], [-0.56, 0.078, 0.08, 0, -0.004]], 7), look.boots)],
    ];
    jointed(thigh, shin, knee, side * 0.082, 0.98, side);
  }

  let stride = 0, step = 0; // how much the limbs swing (0 to 1), and where in the step they are
  group.userData.animate = (dt, walking) => {
    if (!walking && !stride) return;
    stride = clamp(stride + (walking ? dt : -dt) * 6, 0, 1);
    step += dt * 9;
    limbs.forEach((part, i) => stepLimb(part, i % 2, step, stride));
  };
  group.userData.limbs = limbs; // right arm and leg, then left
  return group;
}
