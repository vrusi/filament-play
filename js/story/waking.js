// The start of a new game: you wake on the ground beside a dead beacon, pull
// yourself up by it, and it wakes under your hand.

// Seconds: when the dark has lifted, and then, from pressing to get up, when each
// thing is done.
const WAKE = { dark: 3, ready: 3.5, sat: 1.6, reached: 3, stood: 4.6, over: 7 };
const WAKE_HIP = 0.98; // hip height of a figure standing, before its people's size
const LYING = { recline: -Math.PI / 2, seated: 1, tuck: 0.15 };

function createWaking() {
  const darkEl = document.getElementById('dark');
  const eye = new THREE.Vector3(), aim = new THREE.Vector3(), normalEye = new THREE.Vector3();
  const lowEye = new THREE.Vector3(), lowAim = new THREE.Vector3(), highEye = new THREE.Vector3(), crystal = new THREE.Vector3();
  let active = false, slept, risen, beacon, forward, side, wake;

  // A spot `back` metres from the beacon, on your side of it.
  const spot = back => ({ x: beacon.x - forward.x * back, z: beacon.z - forward.z * back });
  const phase = (from, to) => smoothstep(from, to, risen);

  // Lean the whole body back by `recline` and lower the hips by `seated`, with the
  // legs out in front. `tuck` draws the knees up, and `reach` and `pull` work the arm
  // that goes to the beacon.
  function pose(hero, { recline = 0, seated = 0, tuck = 0, reach = 0, pull = 0 }) {
    const { body, limbs } = hero.userData;
    const hip = WAKE_HIP * body.scale.y, height = hip + (0.16 - hip) * seated;
    body.rotation.x = recline;
    body.position.set(0, height - hip * Math.cos(recline), -hip * Math.sin(recline));
    const [rightArm, rightLeg, leftArm, leftLeg] = limbs;
    for (const [leg, share] of [[rightLeg, 1], [leftLeg, 0.75]]) { // not quite side by side
      leg.limb.rotation.x = -Math.PI / 2 * seated - 0.35 * tuck * share - recline * seated;
      leg.joint.rotation.x = 1.15 * tuck * share;
    }
    rightArm.limb.rotation.x = -1.35 * reach + 0.4 * seated * (1 - reach);
    rightArm.joint.rotation.x = -0.2 * seated - 1.1 * pull;
    leftArm.limb.rotation.x = 0.5 * seated;
    leftArm.joint.rotation.x = -0.45 * seated;
  }

  function stop() {
    active = false;
    darkEl.style.opacity = 0;
    document.body.classList.remove('waking');
  }

  return {
    get active() { return active; },
    // What you can do right now, or null.
    get prompt() { return active && risen === null && slept > WAKE.ready ? '<b>W</b> · Get up' : null; },
    stop,

    // `light` wakes the beacon.
    begin(world, player, hero, light) {
      beacon = world.beacons.find(b => b.key === 'paleward');
      const away = Math.hypot(beacon.x - player.x, beacon.z - player.z);
      forward = { x: (beacon.x - player.x) / away, z: (beacon.z - player.z) / away };
      side = { x: -forward.z, z: forward.x };
      wake = light;
      active = true;
      slept = 0;
      risen = null;
      Object.assign(player, spot(2), { vy: 0, grounded: true });
      player.y = world.heightAt(player.x, player.z);
      hero.rotation.y = Math.atan2(forward.x, forward.z);
      pose(hero, LYING);
      document.body.classList.add('waking');
    },

    rise() {
      if (this.prompt) risen = 0;
    },

    update(dt, world, player, hero) {
      if (!active) return;
      slept += dt;
      darkEl.style.opacity = 1 - smoothstep(0.4, WAKE.dark, slept);
      if (risen === null) return;
      const before = risen;
      risen += dt;
      const sitting = phase(0, WAKE.sat), reaching = phase(WAKE.sat + 0.4, WAKE.reached);
      const standing = phase(WAKE.reached, WAKE.stood), after = phase(WAKE.stood + 0.6, WAKE.over);
      // Hauled in towards the beacon as you stand, then a step back once it is awake.
      Object.assign(player, spot(2 - 1.05 * standing + 0.4 * after));
      player.y = world.heightAt(player.x, player.z);
      // A sway as your legs take the weight, and a crouch on the way up.
      const sway = Math.sin((risen - WAKE.stood) * 5) * 0.06 * standing * (1 - after);
      const crouch = Math.sin(Math.PI * standing);
      pose(hero, {
        recline: LYING.recline * (1 - sitting) + 0.22 * standing * (1 - after) + 0.25 * crouch + sway,
        seated: 1 - standing,
        tuck: LYING.tuck + (1 - LYING.tuck) * sitting * (1 - standing) + 0.45 * crouch - LYING.tuck * standing,
        reach: reaching * (1 - after),
        pull: Math.sin(Math.PI * phase(WAKE.reached - 0.3, WAKE.stood + 0.6)) * (1 - after),
      });
      if (before < WAKE.stood && risen >= WAKE.stood) wake();
      if (risen < WAKE.over) return;
      pose(hero, {});
      stop();
    },

    // Takes over the camera: low beside you, then over your shoulder at the beacon,
    // then back to where it normally sits.
    film(camera, player) {
      if (!active) return;
      const drift = Math.min(1, slept / 8);
      lowEye.set(player.x + side.x * (3.4 - drift) - forward.x, player.y + 1 + drift * 0.3, player.z + side.z * (3.4 - drift) - forward.z);
      lowAim.set(player.x - forward.x * 0.3, player.y + 0.35, player.z - forward.z * 0.3);
      eye.copy(lowEye);
      aim.copy(lowAim);
      if (risen !== null) {
        normalEye.copy(camera.position);
        const turned = phase(0.5, WAKE.sat + 0.6), leaving = phase(WAKE.stood + 0.3, WAKE.over);
        highEye.set(player.x - forward.x * 3.4 + side.x * 2, player.y + 2.2, player.z - forward.z * 3.4 + side.z * 2);
        crystal.set(beacon.x, player.y + 2.2, beacon.z);
        eye.lerp(highEye, turned).lerp(normalEye, leaving);
        aim.lerp(crystal, turned);
        crystal.set(player.x, player.y + 2, player.z); // where the normal camera looks
        aim.lerp(crystal, leaving);
      }
      camera.position.copy(eye);
      camera.lookAt(aim);
    },
  };
}
