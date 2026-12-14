// Shared looks: glows and materials.

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const GLOW = glowTexture();

function glow(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  s.scale.set(size, size, 1);
  return s;
}

const solid = (color, extra = {}) =>
  hushed(new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...extra }));
const bright = color => hushed(new THREE.MeshBasicMaterial({ color }));

// A soft edge of light round a rounded shape, so it does not look like plastic.
function rimmed(material, strength = 0.6) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>',
      `#include <lights_fragment_end>
       float rim = pow(1.0 - saturate(dot(geometry.normal, geometry.viewDir)), 2.5);
       reflectedLight.indirectDiffuse += diffuseColor.rgb * rim * ${strength.toFixed(2)};`);
  };
  material.customProgramCacheKey = () => 'rim' + strength + before;
  return material;
}

// The sky light and low sun that everything solid is lit by.
function addDaylight(scene) {
  const sun = new THREE.DirectionalLight(0xffe9c8, 0.55);
  sun.position.set(-40, 60, -20);
  scene.add(new THREE.HemisphereLight(0x9fb0ff, 0x35264a, 0.85), sun);
}

// Soft banks of fog that mark the Hush patches.
function createHushBanks(rand, heightAt) {
  const banks = new THREE.Group();
  const material = new THREE.SpriteMaterial({ map: GLOW, color: 0x9a9fb4, opacity: 0.5, transparent: true, depthWrite: false });
  for (const patch of HUSH_PATCHES) {
    for (let i = 0; i < patch.r * 4; i++) {
      const a = rand() * 6.283, d = Math.sqrt(rand()) * patch.r * 0.85;
      const x = patch.x + Math.cos(a) * d, z = patch.z + Math.sin(a) * d;
      const puff = new THREE.Sprite(material);
      const size = 5 + rand() * 5;
      puff.scale.set(size, size * 0.8, 1);
      puff.position.set(x, heightAt(x, z) + 0.6 + rand() * 2.2, z);
      banks.add(puff);
    }
  }
  return banks;
}

// Free the graphics memory of an object that is being thrown away.
function disposeTree(root) {
  root.traverse(o => {
    if (o.isInstancedMesh) o.dispose();
    if (o.isMesh) o.geometry.dispose(); // sprites share one geometry, so leave it
    if (o.material) o.material.dispose();
  });
}
