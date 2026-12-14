// Vell arrive and leave on the wing: a point of light high up and far off that
// grows into someone, glides down and lands. Leaving is the same, backwards.

const FLIGHT = { out: 14, up: 3.5, seconds: 3.6 }; // how far and high they come from: low enough to stay in view

function createFlights() {
  const flights = new Map(); // vell -> its flight
  const ground = new THREE.Vector3(), sky = new THREE.Vector3();

  // `spot` says where they stand, and is asked every frame so it can move with you.
  // They come from far off along `heading`, facing `face`.
  function start(vell, spot, heading, face, delay, leaving) {
    const away = new THREE.Vector3(heading.x, 0, heading.z).normalize().multiplyScalar(FLIGHT.out).setY(FLIGHT.up);
    flights.set(vell, { spot, face, away, time: -delay, leaving });
  }

  return {
    arrive(vell, spot, heading, face, delay = 0) {
      vell.group.visible = false;
      start(vell, spot, heading, face, delay, false);
    },
    leave(vell, heading, delay = 0) {
      // Someone still on the way simply never comes.
      if (!vell.group.visible) return void (flights.delete(vell) && vell.land());
      const here = vell.group.position.clone();
      // Turned the way they are going.
      const onward = { x: here.x + heading.x * 100, z: here.z + heading.z * 100 };
      start(vell, () => here, heading, onward, delay, true);
    },
    flying: vell => flights.has(vell),
    clear() {
      for (const vell of flights.keys()) vell.land();
      flights.clear();
    },
    update(dt) {
      for (const [vell, flight] of flights) {
        flight.time += dt;
        if (flight.time < 0) continue;
        const t = Math.min(1, flight.time / FLIGHT.seconds);
        const near = flight.leaving ? 1 - t : t; // 0 is far off, 1 is standing
        ground.copy(flight.spot());
        sky.copy(ground).add(flight.away);
        // Sideways slows into the landing, and the drop comes late and settles softly.
        const along = 1 - (1 - near) ** 2, down = smoothstep(0, 1, near);
        vell.group.position.lerpVectors(sky, ground, along);
        vell.group.position.y = sky.y + (ground.y - sky.y) * down;
        vell.group.rotation.y = Math.atan2(flight.face.x - vell.group.position.x, flight.face.z - vell.group.position.z);
        vell.fly(smoothstep(0, 0.35, near));
        vell.group.visible = true;
        if (t < 1) continue;
        vell.land();
        vell.group.visible = !flight.leaving;
        flights.delete(vell);
      }
    },
  };
}
