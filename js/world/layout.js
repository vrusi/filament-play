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

function collapseWorld(rand, noise, routes) {
  const pathTile = TILES.findIndex(t => t.name === 'path');
  const fixed = new Map([...routes.keys()].map(i => [i, pathTile]));
  // Dry ground under the old beacons, so none stands in a pond.
  const meadow = TILES.findIndex(t => t.name === 'meadow');
  for (const f of FORGOTTEN) {
    const i = Math.floor((f.z + HALF) / TILE) * SIZE + Math.floor((f.x + HALF) / TILE);
    if (!fixed.has(i)) fixed.set(i, meadow);
  }
  const nearSettlement = (x, z) => Math.min(...SETTLEMENTS
    .map(k => Math.hypot(x - ANCHORS[k].x, z - ANCHORS[k].z)));
  return solveWFC(rand, fixed, (x, z, tile) => {
    let w = tile.weight;
    const near = nearSettlement(x, z) < 4.5;
    if (tile.name === 'pod') w *= near ? 40 : 1;
    if (tile.name === 'cluster') w *= near ? 120 : 1;
    if (tile.water) w *= near ? 0.02 : noise(x / 6 + 20, z / 6) > 0.6 ? 14 : 0.3; // ponds in hollows
    return w;
  });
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
