// Sky, stars, the Zirevi planet and, seen from the planet, the moon. The sky moves with the camera.

function createSky() {
  const sky = new THREE.Group();
  sky.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(COLORS.skyTop) }, low: { value: new THREE.Color(COLORS.skyLow) } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, clamp(h * 2.5, 0.0, 1.0)), 1.0); }',
  })));

  const skyRand = mulberry32(7);
  const stars = [];
  for (let i = 0; i < 700; i++) {
    const a = skyRand() * 6.283, h = skyRand() * 0.95 + 0.03, r = Math.sqrt(1 - h * h) * 560;
    stars.push(Math.cos(a) * r, h * 560, Math.sin(a) * r);
  }
  sky.userData.stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(stars, 3)),
    new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, fog: false }));
  sky.add(sky.userData.stars);

  const planet = new THREE.Group();
  planet.position.copy(PLANET);
  planet.add(new THREE.Mesh(new THREE.SphereGeometry(105, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0xd9d6e8, emissive: 0x2e3152, roughness: 1, fog: false })));
  const cities = [];
  for (let i = 0; i < 500; i++) {
    const v = new THREE.Vector3(skyRand() - 0.5, skyRand() - 0.5, skyRand() * 0.5).normalize().multiplyScalar(106);
    cities.push(v.x, v.y, v.z);
  }
  planet.add(new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(cities, 3)),
    new THREE.PointsMaterial({ color: COLORS.gold, size: 2, sizeAttenuation: false, fog: false })));
  const halo = glow(0x8d9be0, 320, 0.35);
  halo.material.fog = false;
  planet.add(halo);
  sky.add(planet);
  sky.userData.planet = planet;

  // The Vell moon, as the Zirevi see it. Shown only once you are across.
  const moon = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 24),
    new THREE.MeshStandardMaterial({ color: 0x4a5490, emissive: 0x1b2150, roughness: 1, fog: false }));
  moon.position.set(-120, 150, 380);
  moon.visible = false;
  sky.add(moon);
  sky.userData.moon = moon;
  return sky;
}
