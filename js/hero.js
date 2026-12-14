// People with a chosen appearance: you, and the Zirevi you meet.
// Plain materials: your own light keeps you in colour, even in the Hush.

const WHITE = new THREE.Color(0xf0e6d2);

// `figure` and `cloth` replace what the choices would give. A `robe` reaches the floor.
function makePerson(character, { figure = GENDERS[character.gender] || GENDERS.woman, cloth, robe = false } = {}) {
  const echoed = character.people === 'echoed';
  const colors = PEOPLES[character.people];
  const shape = PEOPLES[echoed ? character.life : character.people];
  const width = shape.width * BUILDS[character.build].width;
  const light = LIGHT_COLORS[character.light];
  const skinColor = colors.skins[character.skin], hair = colors.hairs[character.hair];
  const coat = echoed ? skinColor : cloth ?? CLOTHES[character.clothes];
  const material = new THREE.MeshStandardMaterial(echoed
    ? { color: 0x656c94, vertexColors: true, flatShading: true, emissive: skinColor, emissiveIntensity: 0.42, transparent: true, opacity: 0.74 }
    : { vertexColors: true, flatShading: true, roughness: 0.85 });
  material.side = THREE.DoubleSide;

  const person = makeFigure({
    skin: skinColor, hair, brow: new THREE.Color(hair).multiplyScalar(0.45).getHex(),
    cloth: coat, sleeve: coat, trim: new THREE.Color(coat).lerp(WHITE, 0.55).getHex(),
    legs: echoed ? skinColor : 0x26233f, boots: echoed ? skinColor : 0x4a3830, line: light,
    eyes: FACES[character.face].eyes, ears: shape.features === 'ears' ? 'pointed' : 'round',
    crest: shape.features === 'crest', figure, robe,
  }, material);

  // Light lines under the skin of the face, and fins where a people has them.
  const shine = new THREE.MeshBasicMaterial({ color: light });
  const lines = [[new THREE.BoxGeometry(0.006, 0.05, 0.004), placed(0, 1.832, 0.118)]];
  for (const side of [-1, 1]) lines.push([new THREE.BoxGeometry(0.006, 0.045, 0.004), placed(side * 0.064, 1.722, 0.108, 0, side * 0.55, -side * 0.85)]);
  person.add(new THREE.Mesh(mergeParts(lines), shine));
  if (shape.features === 'fins') {
    const fins = [-1, 1].map(side => [tinted(sweep([[side * 0.11, 1.73, -0.02], [side * 0.15, 1.82, -0.06], [side * 0.17, 1.9, -0.11]], [0.035, 0.022, 0.001], 4), hair)]);
    person.add(new THREE.Mesh(mergeParts(fins), material));
  }
  person.scale.set(width, shape.height, width);

  // The group outside is what the game turns and moves.
  const outer = new THREE.Group();
  outer.add(person);
  Object.assign(outer.userData, person.userData, { body: person });
  return outer;
}

// Your character, with the light under your skin.
function makeHero(character) {
  const hero = makePerson(character);
  const lightColor = LIGHT_COLORS[character.light];
  // Enough to see by, and to bring out hidden marks.
  const light = new THREE.PointLight(lightColor, 0.55, 11);
  light.position.set(0, 1.5, 0.7);
  hero.add(light);
  if (character.people === 'echoed') {
    const aura = glow(lightColor, 2.6, 0.3);
    aura.position.y = 1.1;
    hero.add(aura);
  }
  return hero;
}
