// Puts the world together from the baked map and the parts in this folder.

// A random stream of its own for each part, so changing one part never moves another.
const stream = salt => mulberry32(MAP.seed * 1000 + salt);

function buildWorld() {
  const noise = makeNoise(mulberry32(MAP.seed));
  const group = new THREE.Group();
  const colliders = []; // circles the player cannot walk through
  const life = [];      // things Filament is drawn towards

  const routes = routeCells();
  const cells = MAP.ground.flat();
  const heightAt = heightField(cells, noise);
  buildTerrain(group, noise, heightAt);

  const shapes = worldShapes(), looks = worldLooks();
  const decor = createDecorations(group, stream(1), heightAt, life, colliders, shapes, looks);
  decor.plant(cells);
  const { beacons, marks, start, skiff } = buildLandmarks(group, heightAt, life, colliders, decor);
  const village = { heightAt, life, colliders, decor, looks, routes };
  const windows = VILLAGES.map((key, i) => createVillage(key, stream(10 + i), MAP.villages[key].flat(), village));
  const lanterns = createLanterns(group, heightAt, colliders, shapes, looks);
  const grow = decor.finish();
  const drift = createUndergold(group, stream(20), heightAt, life, colliders, shapes, looks);
  const update = dt => {
    grow(dt);
    drift(dt);
    for (const wake of windows) wake(beacons);
    for (const beacon of beacons) beacon.spin(dt);
  };
  group.add(createHushBanks(stream(21), heightAt));

  return { group, colliders, heightAt, map: drawTileMap(cells), update, life, beacons, lanterns, marks, start, skiff };
}
