// A person: you, and the Zirevi you meet. Sculpted as smooth shapes around joints.
// Plain materials: your own light keeps you in colour, even in the Hush.

// `figure` and `cloth` replace what the choices would give. A `robe` reaches the floor.
function makePerson(character, { figure = GENDERS[character.gender] || GENDERS.woman, cloth, robe = false } = {}) {
  const echoed = character.people === 'echoed';
  const colors = PEOPLES[character.people];
  const shape = PEOPLES[echoed ? character.life : character.people];
  const width = shape.width * BUILDS[character.build].width;
  const lightColor = LIGHT_COLORS[character.light];
  const skinColor = colors.skins[character.skin], hairColor = colors.hairs[character.hair];
  const clothColor = echoed ? skinColor : cloth ?? CLOTHES[character.clothes];

  const look = (color, extra = {}) => rimmed(new THREE.MeshStandardMaterial(echoed
    ? { color: 0x3a4064, emissive: color, emissiveIntensity: 0.7, roughness: 1, transparent: true, opacity: 0.72, ...extra }
    : { color, roughness: 0.85, ...extra }));
  const skin = look(skinColor), hair = look(hairColor), clothes = look(clothColor);
  const dark = look(echoed ? skinColor : 0x2e2b4a), leather = look(echoed ? skinColor : 0x6b503f);
  const painted = paintFace({ skin: skinColor, hair: hairColor, light: lightColor, eyes: FACES[character.face].eyes });
  const face = look(0xffffff, { map: painted.face, emissive: 0xffffff, emissiveMap: painted.shine });
  if (echoed) Object.assign(face, { color: new THREE.Color(0x9aa0c8), emissiveMap: painted.face, emissive: new THREE.Color(0x8088b0) });

  const hero = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  body.scale.set(width, shape.height, width);
  head.position.y = 1.68;
  head.scale.set(1 / width, 1 / shape.height, 1 / width); // the head stays round
  hero.add(body);
  body.add(head);

  // The jacket (or robe), from the shoulders down to a flat hem.
  const { shoulders, waist, hips } = figure;
  add(body, sculpt([
    bar([-shoulders + 0.06, 1.36, 0], [shoulders - 0.06, 1.36, 0], 0.085),
    ball([0, 1.25, 0], [shoulders * 0.92, 0.2, 0.15]),
    bar([0, 1.2, 0], [0, 1.02, 0], shoulders * 0.72, waist, 0.7),
    bar([0, 1.02, 0], [0, 0.78, 0], waist, hips, 0.72),
    ...(robe ? [bar([0, 0.8, 0], [0, 0.06, -0.02], hips, hips * 1.5, 0.75)] : []),
  ], { cell: 0.016, blend: 0.07, floor: robe ? 0.02 : 0.74 }), clothes);
  // Trim: a belt with a pouch, a band at the hem, a front seam and a soft cowl round the neck.
  const trim = look(echoed ? skinColor : new THREE.Color(clothColor).lerp(new THREE.Color(0xf0e6d2), 0.45).getHex());
  const band = (radius, height, material, y) =>
    add(body, new THREE.CylinderGeometry(radius, radius, height, 32, 1, true).scale(1, 1, 0.74), material, 0, y);
  band(waist + 0.032, 0.065, leather, 1.02);
  add(body, sculpt([ball([waist + 0.048, 0.95, 0.05], [0.05, 0.072, 0.045])], { cell: 0.009 }), leather);
  if (robe) band(hips * 1.5 + 0.012, 0.05, trim, 0.07);
  else band(hips * 1.035, 0.035, trim, 0.765);
  add(body, sculpt([bar([0, 1.36, 0.115], [0, 1.22, 0.152], 0.013), bar([0, 1.22, 0.152], [0, 1.06, waist * 0.73], 0.013)],
    { cell: 0.007, blend: 0.015 }), trim);
  const cowl = Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * Math.PI * 2, front = Math.cos(a);
    return ball([Math.sin(a) * 0.1, 1.45 - Math.max(0, front) * 0.05, front * 0.09], [0.05, 0.042, 0.05]);
  });
  add(body, sculpt(cowl, { cell: 0.009, blend: 0.04 }), trim);
  add(body, sculpt([bar([0, 1.4, 0], [0, 1.56, 0.005], 0.062, 0.058)], { cell: 0.012 }), skin);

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
    const arm = joint(side * (shoulders - 0.005), 1.36, -side * 0.7);
    add(arm, sculpt([bar([0, 0, 0], [side * 0.055, -0.3, 0], 0.075, 0.058), bar([side * 0.055, -0.3, 0], [side * 0.075, -0.56, 0.015], 0.058, 0.052)], { cell: 0.012 }), clothes);
    add(arm, new THREE.CylinderGeometry(0.058, 0.058, 0.04, 20, 1, true), trim, side * 0.073, -0.545, 0.014).rotation.z = side * 0.08;
    add(arm, sculpt([
      ball([side * 0.082, -0.632, 0.02], [0.036, 0.062, 0.048]),
      bar([side * 0.065, -0.6, 0.045], [side * 0.052, -0.66, 0.065], 0.019, 0.014),
    ], { cell: 0.008, blend: 0.02 }), skin);

    const leg = joint(side * 0.1, 0.8, side);
    add(leg, sculpt([bar([0, 0, 0], [0, -0.38, 0.008], 0.098, 0.07), bar([0, -0.38, 0.008], [0, -0.66, 0], 0.07, 0.056)], { cell: 0.013 }), dark);
    add(leg, sculpt([bar([0, -0.54, 0], [0, -0.74, 0], 0.079, 0.07), ball([0, -0.752, 0.055], [0.074, 0.052, 0.115])],
      { cell: 0.011, blend: 0.03, floor: -0.8 }), leather);

    add(head, earShape(side, shape.features === 'ears'), skin);
    if (shape.features === 'fins') {
      add(head, finShape([side * 0.21, -0.03, -0.02], [side * 0.34, 0.14, -0.1], 0.07), hair);
      add(arm, finShape([side * 0.09, -0.34, -0.01], [side * 0.19, -0.5, -0.05], 0.055), hair);
    }
  }
  add(head, wrapFace(sculpt([
    ball([0, 0.02, 0], [0.215, 0.232, 0.212]),
    ball([0, -0.065, 0.035], [0.162, 0.135, 0.165]),
    bar([0, -0.005, 0.2], [0, -0.035, 0.224], 0.014, 0.02),
  ], { cell: 0.009, blend: 0.06 })), face);
  add(head, hairShape(figure.longHair, shape.features === 'crest'), hair);

  let stride = 0, step = 0; // how much the limbs swing (0 to 1), and where in the step they are
  hero.userData.animate = (dt, walking) => {
    if (!walking && !stride) return;
    stride = clamp(stride + (walking ? dt : -dt) * 6, 0, 1);
    step += dt * 10;
    for (const { limb, swing } of limbs) limb.rotation.x = Math.sin(step) * 0.55 * stride * swing;
  };
  hero.userData.textures = [painted.face, painted.shine];
  return hero;
}

// Your character, with the light under your skin.
function makeHero(character) {
  const hero = makePerson(character);
  const lightColor = LIGHT_COLORS[character.light];
  // Enough to see by, and to bring out hidden marks.
  const light = new THREE.PointLight(lightColor, 0.9, 12);
  light.position.y = 1.4;
  hero.add(light);
  if (character.people === 'echoed') {
    const aura = glow(lightColor, 2.6, 0.35);
    aura.position.y = 1.1;
    hero.add(aura);
  }
  return hero;
}

function disposePerson(person) {
  disposeTree(person);
  for (const texture of person.userData.textures) texture.dispose();
}
