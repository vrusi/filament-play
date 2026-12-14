// Sets up the scene and runs the game loop.

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(COLORS.skyLow, 25, 115);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 900);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const moveShadows = shadowsRound(addDaylight(scene));

const bloom = createBloom(renderer);
const sky = createSky();
scene.add(sky);
let hero;
const storm = createStorm(scene, sky);
const crossing = createCrossing(scene, sky, renderer);
const cast = createCast(scene, storm, crossing);
const waking = createWaking();

const FIRST_SEED = Number(location.hash.slice(1)) || 12; // the world a new game starts in
const START_VIEW = { yaw: -0.75, pitch: 0.38, dist: 9 };
let world, seed = FIRST_SEED;
const view = { ...START_VIEW };
const player = { x: 0, z: 0, y: 0, vy: 0, grounded: true };

let network;

function buildHero() {
  if (hero) {
    scene.remove(hero);
    disposeTree(hero);
  }
  hero = makeHero(character);
  scene.add(hero);
}

// Builds world number `seed`, with the given beacons already woken, in that order.
// Undergold is inhabited, so it is already lit when you arrive.
function loadWorld(lit = ['undergold']) {
  if (world) {
    scene.remove(world.group);
    disposeTree(world.group);
  }
  network?.dispose();
  resetReveal();
  waking.stop();
  world = buildWorld(seed);
  scene.add(world.group);
  network = createNetwork(scene, world, mulberry32(seed + 1));
  Object.assign(player, { x: world.start.x, z: world.start.z, y: world.heightAt(world.start.x, world.start.z), vy: 0 });
  Object.assign(view, START_VIEW);
  hero.rotation.y = view.yaw + Math.PI;
  storm.reset();
  crossing.reset(world, network);
  cast.reset(world);
  for (const key of lit) {
    network.lightBeacon(key === 'gate' ? crossing.spot() : world.beacons.find(b => b.key === key), true);
  }
  updateReveal(10);
  learned.clear();
  played = 0;
  autosaveDue = false;
  savedBeacons = network.order.length;
}

function newGame(chosen) {
  character = chosen;
  buildHero();
  seed = FIRST_SEED;
  loadWorld();
  waking.begin(world, player, hero, () => network.lightBeacon(world.beacons.find(b => b.key === 'paleward')));
}
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  bloom.resize();
}

// The day on the terrace is already bright, so it glows far less than the night.
const draw = () => bloom.render(scene, camera, crossing.phase === 'arrived' ? 0.06 : 0.2);

function onPress(code) {
  if (intro.active) return intro.press(code);
  if (code === 'Escape') {
    keys.clear();
    return menu.escape();
  }
  if (menu.open) return;
  if (waking.active) {
    if (/^(Key[WASDE]|Arrow|Space|Enter)/.test(code)) waking.rise();
    return;
  }
  if (cast.talking) {
    if (code === 'KeyE' || code === 'Enter' || code === 'Space') { keys.delete(code); cast.advance(); }
    if (code === 'KeyH') toggleHistory();
    const digit = /^(?:Digit|Numpad)([1-9])$/.exec(code);
    if (digit) cast.choose(digit[1] - 1);
    return;
  }
  if (code === 'KeyE' && action) {
    learned.add(action.kind);
    action.run();
  }
}

function update(dt) {
  if (cast.talking) keys.clear(); // you stand still while talking
  if (waking.active) keys.clear(); // getting up takes all of you
  const walking = !crossing.carrying && !waking.active && movePlayer(dt, player, world, view, hero);
  hero.userData.animate(dt, walking && player.grounded);
  waking.update(dt, world, player, hero);
  hero.position.set(player.x, player.y, player.z);
  moveShadows(hero.position);
  world.marks.update(dt, player);

  const other = cast.speaker;
  if (other) hero.rotation.y = Math.atan2(other.x - player.x, other.z - player.z);
  updateCamera(dt, camera, world, view, player, other);
  waking.film(camera, player);
  sky.position.copy(camera.position);
}

addEventListener('resize', resize);
setupControls(renderer.domElement, view, {
  onPress,
  onClick: () => (cast.talking ? cast.advance() : waking.rise()),
});
setupPanel({ onContinue: () => cast.advance(), onChoose: i => cast.choose(i) });
const intro = createIntro(renderer);
const menu = createMenu({
  blocked: saveBlocked,
  save: slot => !saveBlocked() && writeSlot(slot, snapshot()),
  load: restore,
  newGame: () => intro.open(newGame),
});
resize();
buildHero();
loadWorld();
// Someone who has played before chooses what to do; a newcomer begins in the dark.
if ([AUTO_SLOT, ...SAVE_SLOTS].some(readSlot)) menu.title();
else intro.open(newGame);
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  document.body.classList.toggle('away', intro.active || menu.open);
  if (intro.active) return intro.render(dt);
  if (menu.open) return draw(); // the world waits
  played += dt;
  updateHelp(played);
  update(dt);
  hushUniforms.uHero.value.set(player.x, player.z);
  network.update(dt);
  updateReveal(dt);
  world.update(dt);
  crossing.update(dt, player, camera);
  cast.update(dt, now / 1000, player, hero.rotation.y);
  storm.update(dt, { world, player, paused: cast.talking });
  updatePrompt();
  autosave();
  updatePlace(dt, waking.active || crossing.phase === 'arrived' ? null : player);
  updateNotice(dt);
  drawMap(world, player, hero.rotation.y);
  draw();
});
