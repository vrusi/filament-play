// Pollen drifting slowly round the middle. Turning the whole cloud costs next to nothing.
function createPollen(group, rand, centre, ground) {
  const points = [];
  for (let i = 0; i < 260; i++) {
    const a = rand() * 6.283, r = Math.sqrt(rand()) * 18;
    points.push(Math.cos(a) * r, 0.4 + rand() * 9, Math.sin(a) * r);
  }
  const cloud = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3)),
    new THREE.PointsMaterial({ map: GLOW, color: 0xffdf9a, size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  cloud.position.set(centre.x, ground, centre.z);
  group.add(cloud);
  let time = 0;
  return dt => {
    time += dt;
    cloud.rotation.y = time * 0.02;
    cloud.position.y = ground + Math.sin(time * 0.4) * 0.25;
  };
}
