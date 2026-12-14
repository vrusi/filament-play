// The camera: behind and above the player, or closer in during a conversation.

const speakerAt = new THREE.Vector3(); // eases over when the speaker changes
const focus = new THREE.Vector3(), framed = new THREE.Vector3(), look = new THREE.Vector3();
let closeness = 0; // 0 is the normal view, 1 is fully framed on the speakers

function updateCamera(dt, camera, world, view, player, other) {
  closeness = clamp(closeness + (other ? dt : -dt) * 1.8, 0, 1);
  const k = smoothstep(0, 1, closeness);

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
    // Stand to the side of the two speakers, on whichever side the camera already is.
    let sx = -(other.z - player.z), sz = other.x - player.x;
    const length = Math.hypot(sx, sz) || 1;
    const side = (sx * (cx - player.x) + sz * (cz - player.z) < 0 ? -1 : 1) / length;
    sx *= side;
    sz *= side;
    focus.set((player.x + other.x) / 2, player.y + 0.7, (player.z + other.z) / 2);
    framed.set(focus.x + sx * 5.5, 0, focus.z + sz * 5.5);
    framed.y = Math.max(focus.y + 1.8, world.heightAt(framed.x, framed.z) + 1);
  }
  if (k) {
    camera.position.lerp(framed, k);
    look.lerp(focus, k);
  }
  camera.lookAt(look);
}
