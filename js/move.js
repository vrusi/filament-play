// Walking, jumping and bumping into things.

// Moves the player for one frame and returns whether they are walking.
function movePlayer(dt, player, world, view, hero) {
  const forward = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const side = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const sin = Math.sin(view.yaw), cos = Math.cos(view.yaw);
  let dx = -sin * forward + cos * side, dz = -cos * forward - sin * side;
  const length = Math.hypot(dx, dz);
  if (length) {
    const wading = world.heightAt(player.x, player.z) < WATER_Y;
    const speed = (wading ? 4 : 7.5) * dt / length;
    player.x += dx * speed;
    player.z += dz * speed;
    const target = Math.atan2(dx, dz);
    let turn = target - hero.rotation.y;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    hero.rotation.y += turn * Math.min(1, dt * 12);
  }
  // Push out of solid things and stay on the map.
  for (const c of world.colliders) {
    const ox = player.x - c.x, oz = player.z - c.z, d = Math.hypot(ox, oz), min = c.r + 0.35;
    if (!c.always && revealedAt(c.x, c.z) < 0.4) continue; // not built yet
    if (d < min && d > 0.001) { player.x = c.x + ox / d * min; player.z = c.z + oz / d * min; }
  }
  player.x = clamp(player.x, -HALF + 2, HALF - 2);
  player.z = clamp(player.z, -HALF + 2, HALF - 2);

  const ground = Math.max(world.heightAt(player.x, player.z), WATER_Y - 0.4);
  if (keys.has('Space') && player.grounded) { player.vy = 6.5; player.grounded = false; }
  if (player.grounded) player.y = ground;
  else {
    player.vy -= 16 * dt; // moon gravity: floatier than Earth
    player.y += player.vy * dt;
    if (player.y <= ground) { player.y = ground; player.vy = 0; player.grounded = true; }
  }
  return length > 0;
}
