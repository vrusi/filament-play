// The Zirevi things: their gates, the planet's surface, a terrace of grown crystal,
// Ysvi and Oss. Plain materials: the Hush never reached the planet.

const crystalLook = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.35, flatShading: true, ...extra });

const ZIREVI = {
  floor: crystalLook(0x605a8c, { emissive: 0x121024, transparent: true, opacity: 0.85 }),
  gold: crystalLook(0xf0cf80, { emissive: 0x6a4f18 }),
  spire: crystalLook(0xd9d3ee, { emissive: 0x3a3658 }),
  plain: crystalLook(0x4b4776, { emissive: 0x110f22 }),
  shard: new THREE.OctahedronGeometry(1, 0),
  ring: new THREE.TorusGeometry(GATE.radius, 0.32, 5, 28),
  door: new THREE.CircleGeometry(GATE.radius - 0.2, 28),
  cold: crystalLook(0x6c6a80, { emissive: 0x15141f }),
  awake: crystalLook(0xf6e6b8, { emissive: 0x8a6a2a }),
};

// A gate: a ring of grown crystal standing on its edge, and the light that fills it.
// Its doorway faces +z. With a `view`, the doorway shows that picture instead of plain light.
function makeGate(view = null) {
  const gate = new THREE.Group();
  const ring = new THREE.Mesh(ZIREVI.ring, ZIREVI.cold);
  ring.position.y = GATE.radius + 0.1;
  const door = new THREE.Mesh(ZIREVI.door, new THREE.MeshBasicMaterial({
    color: view ? 0xffffff : 0xfdf6e6, map: view, fog: !view, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false,
  }));
  door.position.y = ring.position.y;
  const shine = glow(0xffe9b8, GATE.radius * 5, 0);
  shine.position.y = ring.position.y;
  gate.add(ring, door, shine);
  // How awake it is, from 0 (cold) to 1 (open).
  gate.userData.setLight = amount => {
    ring.material = amount > 0 ? ZIREVI.awake : ZIREVI.cold;
    door.material.opacity = amount * (view ? 0.97 : 0.85);
    shine.material.opacity = amount * (view ? 0.2 : 0.7); // a glow would wash the picture out
  };
  return gate;
}

function makeTerrace() {
  const terrace = new THREE.Group();
  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    terrace.add(mesh);
    return mesh;
  };
  add(new THREE.CylinderGeometry(8, 3, 1.6, 6), ZIREVI.floor, 0, -0.8, 0);
  // The twin of the Cold Ring, kept lit for sixty years. You arrive through it, at the near edge.
  const twin = makeGate();
  twin.position.z = -5;
  twin.userData.setLight(1);
  terrace.add(twin);
  terrace.userData.twin = twin;
  // Only round the far side, so none stands between you and the camera.
  for (let i = 0; i < 7; i++) {
    const a = i * 0.6 - 1.8, tall = 1.2 + (i * 5 % 4) * 0.7;
    add(ZIREVI.shard, i % 3 ? ZIREVI.floor : ZIREVI.gold, Math.sin(a) * 7, tall * 0.6, Math.cos(a) * 7).scale.set(0.45, tall, 0.45);
  }
  return terrace;
}

// A wide crystal plain under the terrace, with spires in the distance.
function makeSurface() {
  const surface = new THREE.Group();
  surface.add(new THREE.Mesh(new THREE.CircleGeometry(400, 24).rotateX(-Math.PI / 2), ZIREVI.plain));
  const rand = mulberry32(3);
  for (let i = 0; i < 40; i++) {
    const a = rand() * 6.283, d = 30 + rand() * 90, tall = 6 + rand() * 18;
    const spire = new THREE.Mesh(ZIREVI.shard, i % 5 ? ZIREVI.spire : ZIREVI.gold);
    spire.position.set(Math.cos(a) * d, tall * 0.5, Math.sin(a) * d);
    spire.scale.set(1.5 + rand() * 2, tall, 1.5 + rand() * 2);
    surface.add(spire);
  }
  return surface;
}

// The other side as seen through the Cold Ring: the terrace in daylight, drawn once into a picture.
function pictureOfOtherSide(renderer, air) {
  const stage = new THREE.Scene();
  stage.background = air;
  stage.fog = new THREE.Fog(air, 25, 400);
  addDaylight(stage);
  const terrace = makeTerrace(), surface = makeSurface();
  terrace.userData.twin.visible = false; // you are looking out of it
  surface.position.y = -1.6;
  stage.add(terrace, surface);
  const eye = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
  eye.position.set(0, 2.6, -7);
  eye.lookAt(0, 1.8, 4);
  const picture = new THREE.WebGLRenderTarget(512, 512);
  renderer.setRenderTarget(picture);
  renderer.render(stage, eye);
  renderer.setRenderTarget(null);
  return picture.texture;
}

// A tall figure in long clothing. Stands on its own feet, unlike the Vell.
function makeFigure({ height, width, skin, cloth, hair }) {
  const group = new THREE.Group();
  const add = (geometry, color, y, z = 0) => {
    const mesh = new THREE.Mesh(geometry, crystalLook(color, { roughness: 0.8 }));
    mesh.position.set(0, y, z);
    group.add(mesh);
    return mesh;
  };
  add(new THREE.CylinderGeometry(width * 0.45, width, height * 0.7, 6), cloth, height * 0.35);
  add(new THREE.CylinderGeometry(width * 0.7, width * 0.4, height * 0.16, 6), cloth, height * 0.76);
  add(new THREE.IcosahedronGeometry(0.22, 1), skin, height * 0.93);
  add(new THREE.ConeGeometry(0.2, 0.55, 5), hair, height * 0.93 + 0.12, -0.14).rotation.x = -0.9;
  return { group, setMood() {}, animate() {} };
}

function makeYsvi() {
  const ysvi = makeFigure({ height: 2.1, width: 0.42, skin: 0xe6d3c4, cloth: 0xdcd6ee, hair: 0xf0cf80 });
  // Her listening instrument.
  const instrument = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: 0xffd98a }));
  instrument.position.set(0.45, 1.35, 0.25);
  instrument.add(glow(0xffd98a, 1, 0.6));
  ysvi.group.add(instrument);
  return ysvi;
}

const makeOss = () => makeFigure({ height: 2.5, width: 0.7, skin: 0x8f9a8c, cloth: 0x8f88ad, hair: 0x2b2f45 });
