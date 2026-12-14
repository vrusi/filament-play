// The Hush: everything is grey and unbuilt until Filament reaches it.
// A small image covers the map; each pixel says how revealed that spot is.

const REVEAL_SIZE = 192; // one pixel per metre

const reveal = {
  data: new Uint8Array(REVEAL_SIZE * REVEAL_SIZE),
  target: new Uint8Array(REVEAL_SIZE * REVEAL_SIZE),
  dirty: null, // [x0, z0, x1, z1] still easing, or null
  version: 0,  // goes up whenever what you can see changes
};
reveal.texture = new THREE.DataTexture(reveal.data, REVEAL_SIZE, REVEAL_SIZE, THREE.RedFormat);
reveal.texture.magFilter = reveal.texture.minFilter = THREE.LinearFilter;

const hushUniforms = {
  uReveal: { value: reveal.texture },
  uHero: { value: new THREE.Vector2() },
  uStorm: { value: 0 },
  // Safe circles during a storm: x, z and radius (0 means unused).
  uShelters: { value: Array.from({ length: 24 }, () => new THREE.Vector3()) },
};

function resetReveal() {
  reveal.data.fill(0);
  reveal.target.fill(0);
  reveal.dirty = null;
  reveal.version++;
  reveal.texture.needsUpdate = true;
}

function pixel(x, z) {
  const px = clamp(Math.floor(x + REVEAL_SIZE / 2), 0, REVEAL_SIZE - 1);
  const pz = clamp(Math.floor(z + REVEAL_SIZE / 2), 0, REVEAL_SIZE - 1);
  return pz * REVEAL_SIZE + px;
}
const revealedAt = (x, z) => reveal.data[pixel(x, z)] / 255;

// Lift the fog in a soft circle.
function revealCircle(x, z, radius) {
  const half = REVEAL_SIZE / 2, last = REVEAL_SIZE - 1;
  const x0 = clamp(Math.floor(x + half - radius), 0, last), x1 = clamp(Math.ceil(x + half + radius), 0, last);
  const z0 = clamp(Math.floor(z + half - radius), 0, last), z1 = clamp(Math.ceil(z + half + radius), 0, last);
  for (let pz = z0; pz <= z1; pz++) {
    for (let px = x0; px <= x1; px++) {
      const d = Math.hypot(px + 0.5 - half - x, pz + 0.5 - half - z) / radius;
      const v = Math.round(255 * clamp((1 - d) * 2.5, 0, 1));
      const i = pz * REVEAL_SIZE + px;
      if (inHush(px + 0.5 - half, pz + 0.5 - half)) continue; // the patches never lift
      if (v > reveal.target[i]) reveal.target[i] = v;
    }
  }
  const box = reveal.dirty;
  reveal.dirty = box
    ? [Math.min(box[0], x0), Math.min(box[1], z0), Math.max(box[2], x1), Math.max(box[3], z1)]
    : [x0, z0, x1, z1];
}

// Ease towards the target so the fog lifts gradually.
function updateReveal(dt) {
  if (!reveal.dirty) return;
  const [x0, z0, x1, z1] = reveal.dirty;
  const step = Math.ceil(dt * 320);
  let busy = false;
  for (let pz = z0; pz <= z1; pz++) {
    for (let i = pz * REVEAL_SIZE + x0; i <= pz * REVEAL_SIZE + x1; i++) {
      if (reveal.data[i] >= reveal.target[i]) continue;
      reveal.data[i] = Math.min(reveal.target[i], reveal.data[i] + step);
      busy = true;
    }
  }
  if (!busy) { reveal.dirty = null; return; }
  reveal.version++;
  reveal.texture.needsUpdate = true;
}

// Teach a material to turn grey where nothing is revealed. The player's own
// light keeps a small circle of colour around them.
function hushed(material) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, hushUniforms);
    shader.vertexShader = 'varying vec2 vGround;\n' + shader.vertexShader.replace('#include <project_vertex>',
      `#include <project_vertex>
       vec4 ground = vec4(transformed, 1.0);
       #ifdef USE_INSTANCING
         ground = instanceMatrix * ground;
       #endif
       vGround = (modelMatrix * ground).xz;`);
    shader.fragmentShader = `uniform sampler2D uReveal; uniform vec2 uHero; varying vec2 vGround;
      uniform float uStorm; uniform vec3 uShelters[24];\n` +
      shader.fragmentShader.replace('#include <fog_fragment>',
        `float seen = texture2D(uReveal, vGround / ${REVEAL_SIZE}.0 + 0.5).r;
         seen = max(seen, 0.65 * (1.0 - smoothstep(3.0, 9.0, distance(vGround, uHero))));
         if (uStorm > 0.0) {
           float shelter = 0.0;
           for (int i = 0; i < 24; i++) {
             vec3 s = uShelters[i];
             if (s.z > 0.0) shelter = max(shelter, 1.0 - smoothstep(s.z * 0.7, s.z, distance(vGround, s.xy)));
           }
           seen *= mix(1.0, shelter, uStorm);
         }
         float lum = dot(gl_FragColor.rgb, vec3(0.3, 0.6, 0.1));
         vec3 grey = vec3(lum * 0.35) + vec3(0.17, 0.18, 0.23);
         gl_FragColor.rgb = mix(grey, gl_FragColor.rgb, seen);
         #include <fog_fragment>`);
  };
  return material;
}
