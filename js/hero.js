// The character: a low-poly surveyor whose shape follows the chosen people.
// Plain materials: your own light keeps you in colour, even in the Hush.

function makeHero(character) {
  const echoed = character.people === 'echoed';
  const colors = PEOPLES[character.people];
  const shape = PEOPLES[echoed ? character.life : character.people];
  const width = shape.width * BUILDS[character.build].width;
  const lightColor = LIGHT_COLORS[character.light];
  const figure = GENDERS[character.gender] || GENDERS.woman; // a save may hold a dropped choice
  const armX = figure.shoulders + 0.06;

  const look = color => new THREE.MeshStandardMaterial(echoed
    ? { color: 0x3a4064, emissive: color, emissiveIntensity: 0.75, roughness: 1, flatShading: true, transparent: true, opacity: 0.62 }
    : { color, roughness: 0.9, flatShading: true });
  const skin = look(colors.skins[character.skin]), hair = look(colors.hairs[character.hair]);
  const clothes = look(echoed ? colors.skins[character.skin] : CLOTHES[character.clothes]);
  const dark = look(echoed ? colors.skins[character.skin] : 0x2c2a44);
  const eye = new THREE.MeshBasicMaterial({ color: 0x151428 });
  const line = new THREE.MeshBasicMaterial({ color: lightColor });

  const hero = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  const add = (parent, geometry, material, x, y, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  body.scale.set(width, shape.height, width);
  head.position.y = 1.66;
  head.scale.set(1 / width, 1 / shape.height, 1 / width); // the head stays round
  hero.add(body);
  body.add(head);

  add(body, new THREE.CylinderGeometry(figure.shoulders, figure.waist, 0.44, 7), clothes, 0, 1.22);
  add(body, new THREE.CylinderGeometry(figure.waist, figure.hips, 0.28, 7), clothes, 0, 0.86);
  add(body, new THREE.CylinderGeometry(figure.waist + 0.012, figure.waist + 0.012, 0.08, 7), dark, 0, 1);
  const eyeShape = FACES[character.face].eyes;
  // Arms and legs hang from a joint, so they can swing as you walk.
  const limbs = [];
  const joint = (x, y, swing) => {
    const limb = new THREE.Group();
    limb.position.set(x, y, 0);
    body.add(limb);
    limbs.push({ limb, swing });
    return limb;
  };
  for (const side of [-1, 1]) {
    const leg = joint(side * 0.11, 0.76, side), arm = joint(side * armX, 1.4, -side * 0.7);
    add(leg, new THREE.CylinderGeometry(0.095, 0.075, 0.72, 6), dark, 0, -0.36);
    add(leg, new THREE.BoxGeometry(0.16, 0.1, 0.24), dark, 0, -0.71, 0.04);
    add(arm, new THREE.CylinderGeometry(0.075, 0.055, 0.66, 6), clothes, 0, -0.32).rotation.z = side * 0.1;
    add(arm, new THREE.IcosahedronGeometry(0.075, 1), skin, side * 0.04, -0.7);
    add(arm, new THREE.BoxGeometry(0.014, 0.11, 0.025), line, side * 0.112, -0.69);
    add(head, new THREE.SphereGeometry(0.032, 8, 6), eye, side * 0.085, 0.02, 0.208).scale.set(eyeShape[0], eyeShape[1], 1);
    add(head, new THREE.BoxGeometry(0.007, 0.05, 0.007), line, side * 0.135, -0.055, 0.186).rotation.z = -side * 0.9;
    if (shape.features === 'ears') add(head, new THREE.ConeGeometry(0.05, 0.27, 4), skin, side * 0.27, 0.08).rotation.z = -side * 1.1;
    if (shape.features === 'fins') {
      add(head, new THREE.ConeGeometry(0.09, 0.24, 3).scale(1, 1, 0.2), hair, side * 0.26, 0.05, -0.03).rotation.z = -side * 0.9;
      add(arm, new THREE.ConeGeometry(0.07, 0.26, 3).scale(1, 1, 0.2), hair, side * 0.09, -0.47).rotation.z = -side * 0.5;
    }
  }
  add(head, new THREE.IcosahedronGeometry(0.23, 1), skin, 0, 0);
  add(head, new THREE.BoxGeometry(0.007, 0.06, 0.007), line, 0, 0.1, 0.212);
  add(head, new THREE.SphereGeometry(0.262, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, 0.02, -0.035).rotation.x = -0.5;
  if (figure.longHair) {
    add(head, new THREE.CylinderGeometry(0.23, 0.17, 0.46, 9).scale(1, 1, 0.55), hair, 0, -0.17, -0.14);
  }
  if (shape.features === 'crest') {
    for (let i = 0; i < 3; i++) add(head, new THREE.ConeGeometry(0.055, 0.2, 5), hair, 0, 0.29 - i * 0.05, -i * 0.12).rotation.x = -i * 0.45;
  }

  // The faint light under your skin: enough to see by, and to bring out hidden marks.
  const light = new THREE.PointLight(lightColor, 0.9, 12);
  light.position.y = 1.4;
  hero.add(light);
  if (echoed) {
    const aura = glow(lightColor, 2.6, 0.35);
    aura.position.y = 1.1;
    hero.add(aura);
  }

  let stride = 0, step = 0; // how much the limbs swing (0 to 1), and where in the step they are
  hero.userData.animate = (dt, walking) => {
    if (!walking && !stride) return;
    stride = clamp(stride + (walking ? dt : -dt) * 6, 0, 1);
    step += dt * 10;
    for (const { limb, swing } of limbs) limb.rotation.x = Math.sin(step) * 0.55 * stride * swing;
  };
  return hero;
}
