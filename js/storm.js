// The Hush storm: colour drains, fog closes in, and only the beacons are safe.

const CLEAR_FOG = { near: 25, far: 115, color: new THREE.Color(COLORS.skyLow) };
const STORM_FOG = { near: 6, far: 34, color: new THREE.Color(0x5d626f) };
const SKY_TOP = new THREE.Color(COLORS.skyTop), STORM_TOP = new THREE.Color(0x3a3e4a);
const THREAD_BRIGHT = THREAD.color.clone(), THREAD_DIM = new THREE.Color(0x8a826c);

const veilEl = document.getElementById('veil');

function createStorm(scene, sky) {
  const dome = sky.children[0].material.uniforms;
  const beyond = [sky.userData.stars, sky.userData.planet, sky.userData.peaks];
  let time, strength, exposure, parted, shelter, storm;

  // Draw everything as stormy as `strength` says (0 clear, 1 full).
  function paint() {
    hushUniforms.uStorm.value = strength;
    scene.fog.near = CLEAR_FOG.near + (STORM_FOG.near - CLEAR_FOG.near) * strength;
    scene.fog.far = CLEAR_FOG.far + (STORM_FOG.far - CLEAR_FOG.far) * strength;
    scene.fog.color.lerpColors(CLEAR_FOG.color, STORM_FOG.color, strength);
    dome.low.value.copy(scene.fog.color);
    dome.top.value.lerpColors(SKY_TOP, STORM_TOP, strength);
    for (const part of beyond) part.visible = strength < 0.5;
    THREAD.color.lerpColors(THREAD_BRIGHT, THREAD_DIM, strength);
    setWind(strength);
  }

  // Fill in the safe circles and say whether the player is inside one.
  function placeShelters(world, player) {
    const circles = hushUniforms.uShelters.value;
    let used = 0, safe = false;
    const add = (x, z, r) => {
      circles[used++].set(x, z, r);
      const inside = Math.hypot(player.x - x, player.z - z) < r * 0.85;
      safe ||= inside;
      return inside;
    };
    for (const b of world.beacons) if (b.lit && add(b.x, b.z, STORM.beacon)) shelter = b;
    for (const pod of world.lanterns) if (add(pod.x, pod.z, STORM.lantern)) shelter = pod;
    if (parted > 0) add(player.x, player.z, STORM.parting);
    while (used < circles.length) circles[used++].z = 0;
    return safe;
  }

  storm = {
    get active() { return time > 0; },
    happened: false,
    partingDue: false,

    reset() {
      time = strength = exposure = parted = 0;
      this.happened = this.partingDue = false;
      veilEl.style.opacity = 0;
      paint();
    },

    begin(world, player) {
      this.happened = true;
      time = STORM.seconds;
      // Where you wake if the fog takes you, until you pass a closer beacon.
      const from = b => Math.hypot(player.x - b.x, player.z - b.z);
      shelter = world.beacons.filter(b => b.lit).sort((a, b) => from(a) - from(b))[0];
    },

    // `paused` is true during conversations: the storm waits for you.
    update(dt, { world, player, paused }) {
      const goal = time > 0 ? 1 : 0;
      if (strength !== goal) {
        strength = clamp(strength + (goal ? dt : -dt) / 4, 0, 1);
        paint();
      }
      if (!strength) return;
      const safe = placeShelters(world, player);
      if (paused) exposure = 0;
      else if (time > 0) {
        const before = time;
        time -= dt;
        parted -= dt;
        if (before > STORM.seconds / 2 && time <= STORM.seconds / 2) {
          parted = STORM.parting;
          this.partingDue = true;
        }
        exposure = clamp(exposure + (safe || strength < 1 ? -dt * 2 : dt) / STORM.outside, 0, 1);
        if (exposure === 1) {
          Object.assign(player, { x: shelter.x - 2, z: shelter.z + 1, vy: 0, grounded: true });
          notice('The Quiet takes the colour. You find yourself back at the light.');
          exposure = 0;
        }
      } else exposure = 0;
      veilEl.style.opacity = exposure * exposure * 0.95;
    },
  };
  return storm;
}
