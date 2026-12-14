// Hair, ears and the other things that differ between heads. Positions are round the head's middle.

function hairShape(long, crest) {
  const sides = [-1, 1];
  const parts = [
    ball([0, 0.045, -0.02], [0.245, 0.235, 0.25]),
    // A sweep across the brow.
    bar([-0.19, 0.09, 0.11], [-0.05, 0.2, 0.19], 0.05, 0.072),
    bar([-0.05, 0.2, 0.19], [0.18, 0.11, 0.13], 0.072, 0.035),
    ...(long ? [
      bar([0, 0, -0.14], [0, -0.42, -0.14], 0.16, 0.085, 0.7),
      ...sides.map(s => bar([s * 0.1, 0.02, -0.13], [s * 0.17, -0.4, -0.08], 0.125, 0.045)),
      ...sides.map(s => bar([s * 0.205, 0.06, 0.03], [s * 0.185, -0.27, 0.09], 0.055, 0.018)),
    ] : [
      ball([0, -0.035, -0.085], [0.2, 0.16, 0.16]),
      bar([0.02, 0.24, 0.08], [0.12, 0.27, -0.04], 0.07, 0.03),
    ]),
    ...(crest ? [0, 1, 2, 3].map(i => bar([0, 0.24 - i * 0.035, 0.08 - i * 0.09], [0, 0.36 - i * 0.04, 0.03 - i * 0.11], 0.045, 0.012)) : []),
    carve(ball([0, -0.075, 0.21], [0.19, 0.21, 0.17])), // keep the face clear
  ];
  return sculpt(parts, { cell: 0.01, blend: 0.045 });
}

function earShape(side, pointed) {
  return sculpt(pointed
    ? [bar([side * 0.19, -0.02, 0], [side * 0.36, 0.11, -0.04], 0.05, 0.006, 0.55), ball([side * 0.2, -0.02, 0], [0.04, 0.055, 0.035])]
    : [ball([side * 0.215, -0.02, 0], [0.038, 0.058, 0.04])], { cell: 0.008, blend: 0.025 });
}

const finShape = (from, to, size) => sculpt([bar(from, to, size, 0.008, 0.35)], { cell: 0.009, blend: 0.02 });
