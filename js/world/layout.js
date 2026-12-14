// Decides which tile goes where, and draws the small map of it.

// Walk each route tile by tile: one list of [x, z] tiles per route.
const routeSteps = () => ROUTES.map(([a, b]) => {
  let { x, z } = ANCHORS[a];
  const to = ANCHORS[b], steps = [[x, z]];
  while (x !== to.x || z !== to.z) {
    const dx = to.x - x, dz = to.z - z;
    if (Math.abs(dx) > Math.abs(dz)) x += Math.sign(dx); else z += Math.sign(dz);
    steps.push([x, z]);
  }
  return steps;
});

// Which cells are path.
const routeCells = () => new Map(routeSteps().flat().map(([x, z]) => [z * SIZE + x, true]));

const GROUND = compatible(TILES, groundFits);

function collapseWorld(rand, noise, routes) {
  const pathTile = TILES.findIndex(t => t.name === 'path');
  const start = new Array(SIZE * SIZE).fill(((1 << TILES.length) - 1) & ~(1 << pathTile));
  for (const i of routes.keys()) start[i] = 1 << pathTile;
  // Dry ground under the old beacons, so none stands in a pond.
  const meadow = TILES.findIndex(t => t.name === 'meadow');
  for (const f of FORGOTTEN) {
    const i = Math.floor((f.z + HALF) / TILE) * SIZE + Math.floor((f.x + HALF) / TILE);
    if (!routes.has(i)) start[i] = 1 << meadow;
  }
  const nearSettlement = (x, z) => Math.min(...SETTLEMENTS
    .map(k => Math.hypot(x - ANCHORS[k].x, z - ANCHORS[k].z)));
  const byRoad = (x, z) => [-1, 0, 1].some(dz => [-1, 0, 1].some(dx => routes.has((z + dz) * SIZE + x + dx)));
  return solveWFC(rand, { size: SIZE, compat: GROUND, start, weightAt: (x, z, t) => {
    const tile = TILES[t];
    let w = tile.weight;
    const near = nearSettlement(x, z) < 4.5;
    // Homes gather along the roads; giant stems keep back from them.
    if (tile.name === 'pod') w *= (near ? 40 : 1) * (byRoad(x, z) ? 6 : 0.1);
    if (tile.name === 'cluster') w *= (near ? 120 : 1) * (byRoad(x, z) ? 6 : 0.05);
    if (tile.name === 'stem' && byRoad(x, z)) w *= 0.2;
    if (tile.water) w *= near ? 0.02 : noise(x / 6 + 20, z / 6) > 0.6 ? 14 : 0.3; // ponds in hollows
    return w;
  } });
}

let mapCount = 0;
function drawTileMap(cells) {
  const map = document.createElement('canvas');
  map.width = map.height = SIZE * 4;
  const g = map.getContext('2d');
  cells.forEach((t, i) => {
    const tile = TILES[t];
    g.fillStyle = tile.name === 'path' ? '#8d7a66' : tile.water === 15 ? '#3d5c9e' :
      tile.water ? '#34487a' : tile.name === 'stem' ? '#b8a6d9' :
      tile.name === 'pod' || tile.name === 'cluster' ? '#e8c46a' : '#2b2946';
    g.fillRect((i % SIZE) * 4, ((i / SIZE) | 0) * 4, 4, 4);
  });
  map.id = String(++mapCount);
  return map;
}
