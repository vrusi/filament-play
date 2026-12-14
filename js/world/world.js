// Puts one world together from the parts in this folder.

function buildWorld(seed) {
  const rand = mulberry32(seed);
  const noise = makeNoise(rand);
  const group = new THREE.Group();
  const colliders = []; // circles the player cannot walk through
  const life = [];      // things Filament is drawn towards

  const routes = routeCells();
  const cells = collapseWorld(rand, noise, routes);
  const heightAt = buildTerrain(group, cells, noise);

  const shapes = worldShapes(), looks = worldLooks();
  const decor = createDecorations(group, rand, heightAt, life, colliders, shapes, looks);
  decor.plant(cells);
  const { beacons, marks, start, skiff } = buildLandmarks(group, heightAt, life, colliders, decor);
  const grow = decor.finish();
  const drift = createUndergold(group, rand, heightAt, life, colliders, shapes, looks);
  const update = dt => { grow(dt); drift(dt); };
  group.add(createHushBanks(rand, heightAt));

  return { group, colliders, heightAt, map: drawTileMap(cells), update, life, beacons, marks, start, skiff };
}
