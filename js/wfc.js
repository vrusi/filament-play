// Wave function collapse. Every cell starts able to be any of its tiles. We
// repeatedly pick the cell with the fewest options, choose one tile for it, and
// remove options from neighbours that may no longer sit beside it. The ground of
// the moon and the Vell villages are both built this way, with their own tiles.

// Which corners of a tile are water: NW=1, NE=2, SE=4, SW=8.
const TILES = [];
for (let m = 0; m < 16; m++) {
  // weight: how often the tile is chosen. Change these to reshape the world.
  let weight = m === 0 ? 40 : m === 15 ? 4 : (m === 5 || m === 10) ? 0.02 : 0.5;
  TILES.push({ name: m === 0 ? 'meadow' : 'water', water: m, weight });
}
TILES.push({ name: 'bloom', water: 0, weight: 9 });
// `apart` lists what may never be next door: giant stems stand alone.
TILES.push({ name: 'stem', water: 0, weight: 3, apart: ['stem', 'pod', 'cluster'] });
TILES.push({ name: 'pod', water: 0, weight: 0.15 });
TILES.push({ name: 'cluster', water: 0, weight: 0.02, apart: ['cluster'] });
TILES.push({ name: 'stones', water: 15, weight: 0.7 });
TILES.push({ name: 'path', water: 0, weight: 0 }); // only placed by routes

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N E S W

// The ground: two tiles may touch only if the corners they share agree and
// neither wants to be apart from the other.
function groundFits(a, b, dir) {
  if (a.apart?.includes(b.name) || b.apart?.includes(a.name)) return false;
  const bit = (t, c) => (t.water >> c) & 1; // 0 NW, 1 NE, 2 SE, 3 SW
  const pairs = [[[0, 3], [1, 2]], [[1, 0], [2, 3]], [[3, 0], [2, 1]], [[0, 1], [3, 2]]][dir];
  return pairs.every(([ca, cb]) => bit(a, ca) === bit(b, cb));
}

// For each direction and tile, which tiles may be its neighbour there, as bits.
const compatible = (tiles, fits) => DIRS.map((_, d) =>
  tiles.map(a => tiles.reduce((mask, b, j) => (fits(a, b, d) ? mask | (1 << j) : mask), 0)));

// `start` gives each cell of a `size` by `size` grid its possible tiles, as bits.
// `weightAt(x, z, tile)` says how likely a tile is there. Returns a tile per cell.
function solveWFC(rand, { size, compat, start, weightAt }) {
  const count = compat[0].length;
  for (let attempt = 0; attempt < 20; attempt++) {
    const cells = [...start];
    let failed = false;

    const propagate = from => {
      const stack = [from];
      while (stack.length && !failed) {
        const i = stack.pop();
        const x = i % size, z = (i / size) | 0;
        DIRS.forEach(([dx, dz], d) => {
          const nx = x + dx, nz = z + dz;
          if (nx < 0 || nz < 0 || nx >= size || nz >= size) return;
          let allowed = 0;
          for (let t = 0; t < count; t++) if (cells[i] & (1 << t)) allowed |= compat[d][t];
          const n = nz * size + nx;
          const next = cells[n] & allowed;
          if (next === cells[n]) return;
          cells[n] = next;
          if (!next) failed = true;
          stack.push(n);
        });
      }
    };

    // Cells already narrowed down make their neighbours narrow too.
    const all = count === 32 ? -1 : (1 << count) - 1;
    cells.forEach((v, i) => { if (v !== all) propagate(i); });

    while (!failed) {
      let best = -1, bestScore = Infinity;
      for (let i = 0; i < cells.length; i++) {
        let n = 0;
        for (let v = cells[i]; v; v &= v - 1) n++;
        if (n > 1 && n + rand() * 0.5 < bestScore) { best = i; bestScore = n + rand() * 0.5; }
      }
      if (best < 0) return cells.map(v => Math.log2(v >>> 0)); // every cell decided

      const x = best % size, z = (best / size) | 0;
      const options = [];
      let total = 0;
      for (let t = 0; t < count; t++) {
        if (!(cells[best] & (1 << t))) continue;
        const w = weightAt(x, z, t);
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
