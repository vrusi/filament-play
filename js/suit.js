// What people wear: a surveyor's pressure suit, or for the Zirevi a long coat
// over one. The Vell wear neither. Measures match figure.js.

const PLATE = 0xaeb2cc, PLATE_SHADE = 0x6f749a, SEAL = 0x2a2e48, STRAP = 0x454a6e;
const piece = (geometry, color, matrix) => [tinted(geometry, color), matrix];
const block = (w, h, d, color, matrix) => piece(new THREE.BoxGeometry(w, h, d), color, matrix);

// The body of the suit, and everything that sits on the trunk.
function suitParts(look) {
  const { shoulders, waist, hips } = look.figure;
  const cloth = look.cloth, shade = new THREE.Color(cloth).multiplyScalar(0.72).getHex();
  const torso = [[1.13, waist, 0.088], [1.3, shoulders * 0.8, 0.118], [1.43, shoulders, 0.1], [1.51, shoulders * 0.7, 0.08], [1.55, 0.06, 0.06]];
  const bottom = look.robe ? [0.56, hips * 1.22, 0.13, 0, -0.008, 0.08]
    : look.plain ? [0.82, hips * 1.14, 0.125, 0, -0.008, 0.09] : [0.9, hips * 0.82, 0.088];
  const parts = [[tinted(loft([bottom, [0.99, hips, 0.108], ...torso]), shade, cloth)]];
  if (look.plain) return parts;

  // The seal a helmet would lock on to.
  parts.push(piece(loft([[1.5, 0.108, 0.1], [1.545, 0.118, 0.11], [1.58, 0.082, 0.078]], 10), PLATE));
  parts.push(piece(loft([[1.575, 0.072, 0.068], [1.6, 0.066, 0.062]], 10), SEAL));
  // Belt, buckle and two hard pouches.
  parts.push(piece(loft([[1.06, waist * 1.16, 0.11], [1.13, waist * 1.12, 0.104]]), SEAL));
  parts.push(block(0.06, 0.05, 0.02, PLATE, placed(0, 1.095, 0.112)));
  for (const side of [-1, 1]) parts.push(piece(loft([[0.97, 0.036, 0.028], [1.07, 0.044, 0.034]], 6), STRAP, placed(side * waist * 1.08, 0, 0.055)));
  if (look.robe) {
    // A grown crystal at the breast, and two more standing off the shoulders.
    parts.push(piece(new THREE.OctahedronGeometry(1, 0), 0xffd98a, placed(0, 1.34, 0.13, 0, 0, 0, 0.038, 0.055, 0.02)));
    for (const side of [-1, 1]) parts.push(piece(new THREE.OctahedronGeometry(1, 0), PLATE, placed(side * shoulders, 1.58, -0.05, 0, 0, -side * 0.45, 0.035, 0.12, 0.035)));
    return parts;
  }

  // Chest plate with a control box, and the straps of the pack.
  parts.push(piece(loft([[1.24, waist * 0.95, 0.035], [1.34, shoulders * 0.68, 0.045], [1.45, shoulders * 0.5, 0.025]], 6), PLATE, placed(0, 0, 0.09)));
  parts.push(block(0.085, 0.055, 0.03, SEAL, placed(0, 1.3, 0.138)));
  for (const side of [-1, 1]) parts.push(piece(sweep([[side * 0.075, 1.24, 0.11], [side * 0.11, 1.45, 0.095], [side * 0.11, 1.5, -0.04], [side * 0.08, 1.4, -0.12]], [0.016, 0.018, 0.018, 0.016], 4), STRAP));
  // The life pack, two tanks and an aerial.
  parts.push([tinted(loft([[1.08, 0.095, 0.045], [1.14, 0.13, 0.07], [1.4, 0.13, 0.07], [1.47, 0.085, 0.045]], 8), PLATE_SHADE, PLATE), placed(0, 0, -0.165)]);
  for (const side of [-1, 1]) parts.push(piece(sweep([[side * 0.058, 1.11, -0.245], [side * 0.058, 1.15, -0.25], [side * 0.058, 1.38, -0.25], [side * 0.058, 1.43, -0.245]], [0.02, 0.042, 0.042, 0.015], 7), STRAP));
  parts.push(piece(sweep([[0.1, 1.44, -0.17], [0.105, 1.68, -0.18]], [0.007, 0.003], 4), PLATE));
  return parts;
}

// Plates and gloves for one arm, split at the elbow. `side` is -1 for the right.
function armour(look, side, elbow, wrist) {
  if (look.plain) return { upper: [], lower: [] };
  const upper = [piece(loft([[-0.075, 0.052, 0.058], [-0.01, 0.074, 0.08], [0.045, 0.055, 0.062], [0.07, 0.015, 0.02]], 6), PLATE, placed(side * 0.015, 0, 0))];
  const near = [(elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2, (elbow[2] + wrist[2]) / 2];
  const lower = [piece(sweep([near, wrist], [0.047, 0.05], 8), PLATE), piece(sweep([wrist, [wrist[0], wrist[1] - 0.025, wrist[2]]], [0.053, 0.048], 8), SEAL)];
  // A survey screen on the left wrist.
  if (side > 0) lower.push(block(0.02, 0.085, 0.06, SEAL, placed(near[0] + 0.043, near[1] - 0.04, near[2])));
  return { upper, lower };
}

// A knee plate and a band round the top of the boot.
function kneeArmour(look) {
  if (look.plain) return [];
  return [piece(loft([[-0.53, 0.035, 0.02], [-0.45, 0.052, 0.035], [-0.375, 0.028, 0.018]], 6), PLATE, placed(0, 0, 0.055)),
    piece(loft([[-0.6, 0.072, 0.075, 0, -0.004], [-0.555, 0.084, 0.088, 0, -0.004]], 7), PLATE_SHADE)];
}

// The small lights on a suit, to be drawn glowing.
function suitLights(look) {
  if (look.plain) return [];
  if (look.robe) return [[new THREE.OctahedronGeometry(1, 0), placed(0, 1.34, 0.145, 0, 0, 0, 0.016, 0.026, 0.01)]];
  return [-0.025, 0, 0.025].map(x => [new THREE.BoxGeometry(0.014, 0.014, 0.006), placed(x, 1.3, 0.156)]);
}
