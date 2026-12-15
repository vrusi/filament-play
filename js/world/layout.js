// The roads between the settlements, and the small map of the ground.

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
