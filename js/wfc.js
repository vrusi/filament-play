// Wave function collapse for the Vell moon.
// Every cell starts able to be any tile. We repeatedly pick the cell with the
// fewest options, choose one tile for it, and remove options from neighbours
// whose edges no longer match.

// Which corners of a tile are water: NW=1, NE=2, SE=4, SW=8.
const TILES = [];
for (let m = 0; m < 16; m++) {
  // weight: how often the tile is chosen. Change these to reshape the world.
  let weight = m === 0 ? 40 : m === 15 ? 4 : (m === 5 || m === 10) ? 0.02 : 0.5;
  TILES.push({ name: m === 0 ? 'meadow' : 'water', water: m, weight });
}
TILES.push({ name: 'bloom', water: 0, weight: 9 });
TILES.push({ name: 'stem', water: 0, weight: 3 });
TILES.push({ name: 'pod', water: 0, weight: 0.15 });
TILES.push({ name: 'cluster', water: 0, weight: 0.02 });
TILES.push({ name: 'stones', water: 15, weight: 0.7 });
TILES.push({ name: 'path', water: 0, weight: 0 }); // only placed by routes

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N E S W

// Two tiles may touch only if the corners they share agree.
function fits(a, b, dir) {
  const bit = (t, c) => (t.water >> c) & 1; // 0 NW, 1 NE, 2 SE, 3 SW
  const pairs = [[[0, 3], [1, 2]], [[1, 0], [2, 3]], [[3, 0], [2, 1]], [[0, 1], [3, 2]]][dir];
  return pairs.every(([ca, cb]) => bit(a, ca) === bit(b, cb));
}

const COMPAT = DIRS.map((_, d) =>
  TILES.map(a => TILES.reduce((mask, b, j) => (fits(a, b, d) ? mask | (1 << j) : mask), 0)));

// fixed: Map of cell index to tile index. weightAt: (x, z, tile) => number.
function solveWFC(rand, fixed, weightAt) {
  const all = (1 << TILES.length) - 1;
  const path = TILES.findIndex(t => t.name === 'path');

  for (let attempt = 0; attempt < 20; attempt++) {
    const cells = new Array(SIZE * SIZE).fill(all & ~(1 << path));
    let failed = false;

    const propagate = start => {
      const stack = [start];
      while (stack.length && !failed) {
        const i = stack.pop();
        const x = i % SIZE, z = (i / SIZE) | 0;
        DIRS.forEach(([dx, dz], d) => {
          const nx = x + dx, nz = z + dz;
          if (nx < 0 || nz < 0 || nx >= SIZE || nz >= SIZE) return;
          let allowed = 0;
          for (let t = 0; t < TILES.length; t++) if (cells[i] & (1 << t)) allowed |= COMPAT[d][t];
          const n = nz * SIZE + nx;
          const next = cells[n] & allowed;
          if (next === cells[n]) return;
          cells[n] = next;
          if (!next) failed = true;
          stack.push(n);
        });
      }
    };

    for (const [i, t] of fixed) { cells[i] = 1 << t; }
    for (const [i] of fixed) propagate(i);

    while (!failed) {
      let best = -1, bestScore = Infinity;
      for (let i = 0; i < cells.length; i++) {
        let n = 0;
        for (let v = cells[i]; v; v &= v - 1) n++;
        if (n > 1 && n + rand() * 0.5 < bestScore) { best = i; bestScore = n + rand() * 0.5; }
      }
      if (best < 0) return cells.map(v => Math.log2(v)); // every cell decided

      const x = best % SIZE, z = (best / SIZE) | 0;
      const options = [];
      let total = 0;
      for (let t = 0; t < TILES.length; t++) {
        if (!(cells[best] & (1 << t))) continue;
        const w = weightAt(x, z, TILES[t]);
        options.push([t, w]);
        total += w;
      }
      let r = rand() * total, chosen = options[0][0];
      for (const [t, w] of options) { r -= w; if (r <= 0) { chosen = t; break; } }
      cells[best] = 1 << chosen;
      propagate(best);
    }
  }
  throw new Error('Could not generate the world');
}
