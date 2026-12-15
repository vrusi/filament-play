// The kinds of ground tile, and the four directions a cell can look in.

// Which corners of a tile are water: NW=1, NE=2, SE=4, SW=8.
const TILES = [];
for (let m = 0; m < 16; m++) TILES.push({ name: m === 0 ? 'meadow' : 'water', water: m });
TILES.push({ name: 'bloom', water: 0 });
TILES.push({ name: 'stem', water: 0 });
TILES.push({ name: 'pod', water: 0 });
TILES.push({ name: 'cluster', water: 0 });
TILES.push({ name: 'stones', water: 15 });
TILES.push({ name: 'path', water: 0 }); // only placed along the routes

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N E S W
