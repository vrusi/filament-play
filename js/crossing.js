// Getting across: the Cold Ring, the dead Zirevi gate at the highest flower.
// You touch it awake, it fills with light, and you walk through to its twin on the planet.
// Phases: cold, ready (you may touch it), waking, open, through (the flash), arrived.

const arriveEl = document.getElementById('arrive');
const DAY = { top: new THREE.Color(0x4f62a8), low: new THREE.Color(0xb4abd0) };

function createCrossing(scene, sky, renderer) {
  const gate = makeGate(pictureOfOtherSide(renderer, DAY.low)), terrace = makeTerrace(), surface = makeSurface();
  const twin = terrace.userData.twin;
  scene.add(gate, terrace, surface);
  const { planet, moon, peaks } = sky.userData, dome = sky.children[0].material.uniforms;
  const normal = new THREE.Vector3(), side = new THREE.Vector3(), offset = new THREE.Vector3();
  let world, network, phase, light, flash, before;

  // Where the player is against the doorway: how far in front, and how far to the side.
  // The gate as something a thread can grow from.
  const spot = () => ({ key: 'gate', x: gate.position.x, z: gate.position.z, light() {} });

  const inFront = player => offset.set(player.x - gate.position.x, 0, player.z - gate.position.z).dot(normal);
  const across = player => offset.set(player.x - gate.position.x, 0, player.z - gate.position.z).dot(side);

  function reset(nextWorld, nextNetwork) {
    world = nextWorld;
    network = nextNetwork;
    const top = tileCenter(ANCHORS.flower.x, ANCHORS.flower.z);
    const x = top.x - 2, z = top.z + 2;
    gate.position.set(x, world.heightAt(x, z), z);
    // The doorway faces the way you come in, from Brightfall.
    const from = tileCenter(ANCHORS.brightfall.x, ANCHORS.brightfall.z);
    normal.set(from.x - x, 0, from.z - z).normalize();
    side.set(-normal.z, 0, normal.x);
    gate.rotation.y = Math.atan2(normal.x, normal.z);
    for (const s of [-1, 1]) {
      world.colliders.push({ x: x + side.x * (GATE.radius + 0.1) * s, z: z + side.z * (GATE.radius + 0.1) * s, r: 0.45, always: true });
    }
    phase = 'cold';
    light = flash = 0;
    before = 0;
    gate.userData.setLight(0);
    gate.visible = true;
    terrace.visible = surface.visible = moon.visible = false;
    planet.visible = peaks.visible = true;
    arriveEl.style.opacity = 0;
    document.body.classList.remove('across');
  }

  // Under a wash of light, the moon gives way to the terrace round the twin gate.
  function arrive(player) {
    phase = 'arrived';
    document.body.classList.add('across');
    const ahead = normal.clone().negate(); // the way you walked through
    terrace.position.copy(gate.position);
    terrace.rotation.y = Math.atan2(ahead.x, ahead.z);
    terrace.position.addScaledVector(ahead, 5); // the twin stands 5 m back from the terrace centre
    surface.position.copy(terrace.position);
    surface.position.y -= 1.6;
    terrace.visible = surface.visible = moon.visible = true;
    world.group.visible = planet.visible = peaks.visible = gate.visible = false;
    network.hide();
    dome.top.value.copy(DAY.top);
    dome.low.value.copy(DAY.low);
    scene.fog.color.copy(DAY.low);
    scene.fog.far = 400;
    Object.assign(player, { x: terrace.position.x - ahead.x * 3, y: terrace.position.y, z: terrace.position.z - ahead.z * 3, vy: 0 });
  }

  return {
    reset, spot,
    // Back to a saved phase. A gate that was still waking is simply open.
    restore(saved, player) {
      phase = saved === 'waking' ? 'open' : saved;
      light = phase === 'open' || phase === 'arrived' ? 1 : 0;
      gate.userData.setLight(light);
      if (phase !== 'arrived') return;
      const where = { ...player };
      arrive(player);
      Object.assign(player, where);
    },
    get phase() { return phase; },
    get carrying() { return phase === 'through' || phase === 'arrived'; },
    open() { if (phase === 'cold') phase = 'ready'; },

    offer(player) {
      if (phase !== 'ready' || Math.hypot(player.x - gate.position.x, player.z - gate.position.z) > GATE.radius + 2.5) return null;
      return {
        kind: 'gate', prompt: '<b>E</b> · Touch the ring',
        run: () => {
          phase = 'waking';
          network.lightBeacon(spot());
        },
      };
    },

    update(dt, player, camera) {
      // The twin gate is left out whenever it would stand between the camera and you.
      if (phase === 'arrived') {
        offset.copy(camera.position).sub(terrace.position);
        twin.visible = offset.x * Math.sin(terrace.rotation.y) + offset.z * Math.cos(terrace.rotation.y) > twin.position.z;
      }
      if (phase === 'waking') {
        light = Math.min(1, light + dt / GATE.wake);
        gate.userData.setLight(light);
        if (light === 1) phase = 'open';
      }
      // Walking through the open doorway, from the side you came in on.
      const now = inFront(player);
      if (phase === 'open' && before > 0 && now <= 0 && Math.abs(across(player)) < GATE.radius * 0.8) {
        phase = 'through';
        arriveEl.style.opacity = 1;
      }
      before = now;
      if (phase === 'through' && (flash += dt) > 1.4) {
        arrive(player);
        arriveEl.style.opacity = 0;
      }
    },

    // Where Ysvi and Oss stand on the terrace, a few steps in front of you.
    terraceSpots() {
      const spot = (x, z) => new THREE.Vector3(x, 0, z).applyAxisAngle(THREE.Object3D.DEFAULT_UP, terrace.rotation.y).add(terrace.position);
      return { ysvi: spot(0, 2), oss: spot(1.6, 4) };
    },
  };
}
