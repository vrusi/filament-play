// The camera: behind and above the player, or closer in during a conversation.

const speakerAt = new THREE.Vector3(); // eases over when the speaker changes
const focus = new THREE.Vector3(), framed = new THREE.Vector3(), look = new THREE.Vector3();
let closeness = 0; // 0 is the normal view, 1 is fully framed on the speakers
let shot = null;   // which side and how far out the camera stands, chosen once per conversation

// Whether something solid stands between two points, seen from above.
function blocked(colliders, from, to) {
  const dx = to.x - from.x, dz = to.z - from.z, length = dx * dx + dz * dz || 1;
  return colliders.some(c => {
    if (Math.hypot(c.x - to.x, c.z - to.z) < c.r + 1) return false; // the speaker is right beside it
    const t = clamp(((c.x - from.x) * dx + (c.z - from.z) * dz) / length, 0, 1);
    return Math.hypot(c.x - from.x - dx * t, c.z - from.z - dz * t) < c.r + 0.4;
  });
}

// The first side and distance with a clear sight of both speakers, the preferred side first.
function chooseShot(colliders, mid, across, preferred, speakers) {
  for (const out of [5.5, 3.8, 7.5]) {
    for (const side of [preferred, -preferred]) {
      const from = { x: mid.x + across.x * side * out, z: mid.z + across.z * side * out };
      if (speakers.every(s => !blocked(colliders, from, s))) return { side, out };
    }
  }
  return { side: preferred, out: 5.5 };
}

function updateCamera(dt, camera, world, view, player, other) {
  closeness = clamp(closeness + (other ? dt : -dt) * 1.8, 0, 1);
  const k = smoothstep(0, 1, closeness);
  if (!other) shot = null;

  const flat = Math.cos(view.pitch) * view.dist;
  const cx = player.x + Math.sin(view.yaw) * flat, cz = player.z + Math.cos(view.yaw) * flat;
  camera.position.set(cx, Math.max(player.y + 1.5 + Math.sin(view.pitch) * view.dist, world.heightAt(cx, cz) + 1), cz);
  look.set(player.x, player.y + 2, player.z);

  if (other?.behind) {
    // Look over the player's shoulder at a thing.
    const length = Math.hypot(player.x - other.x, player.z - other.z) || 1;
    focus.set(other.x, player.y + 1, other.z);
    framed.set(player.x + (player.x - other.x) / length * 3, player.y + 3, player.z + (player.z - other.z) / length * 3);
  } else if (other) {
    if (closeness < 0.1) speakerAt.copy(other);
    else speakerAt.lerp(other, Math.min(1, dt * 4));
    other = speakerAt;
    // Stand to the side of the two speakers: the side the camera is already on, if nothing is in the way.
    const length = Math.hypot(other.x - player.x, other.z - player.z) || 1;
    const across = { x: -(other.z - player.z) / length, z: (other.x - player.x) / length };
    focus.set((player.x + other.x) / 2, player.y + 0.7, (player.z + other.z) / 2);
    const preferred = across.x * (cx - player.x) + across.z * (cz - player.z) < 0 ? -1 : 1;
    shot ||= chooseShot(world.colliders, focus, across, preferred, [player, other]);
    framed.set(focus.x + across.x * shot.side * shot.out, 0, focus.z + across.z * shot.side * shot.out);
    framed.y = Math.max(focus.y + 1.8, world.heightAt(framed.x, framed.z) + 1);
  }
  if (k) {
    camera.position.lerp(framed, k);
    look.lerp(focus, k);
  }
  camera.lookAt(look);
}
