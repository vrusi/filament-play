// Real glow: whatever is bright spills light onto what is around it.
// The scene is drawn into a picture, its bright parts are blurred at a smaller size,
// and the two are added together on screen.

const SCREEN_VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function createBloom(renderer) {
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pass = (fragment, uniforms) => new THREE.ShaderMaterial({
    uniforms, vertexShader: SCREEN_VERTEX, depthTest: false, depthWrite: false,
    fragmentShader: 'varying vec2 vUv; uniform sampler2D map;\n' + fragment,
  });
  const bright = pass(`void main(){
    vec3 c = texture2D(map, vUv).rgb;
    float l = max(c.r, max(c.g, c.b));
    gl_FragColor = vec4(c * smoothstep(0.86, 1.0, l), 1.0);
  }`, { map: { value: null } });
  const blur = pass(`uniform vec2 step;
  void main(){
    vec3 c = texture2D(map, vUv).rgb * 0.227;
    c += (texture2D(map, vUv + step * 1.385).rgb + texture2D(map, vUv - step * 1.385).rgb) * 0.316;
    c += (texture2D(map, vUv + step * 3.231).rgb + texture2D(map, vUv - step * 3.231).rgb) * 0.070;
    gl_FragColor = vec4(c, 1.0);
  }`, { map: { value: null }, step: { value: new THREE.Vector2() } });
  const add = pass(`uniform sampler2D near; uniform sampler2D far; uniform float strength;
  void main(){
    vec3 glow = texture2D(near, vUv).rgb + texture2D(far, vUv).rgb;
    gl_FragColor = vec4(texture2D(map, vUv).rgb + glow * strength, 1.0);
  }`, { map: { value: null }, near: { value: null }, far: { value: null }, strength: { value: 0 } });

  const target = samples => new THREE.WebGLRenderTarget(1, 1, { samples });
  const full = target(4), half = [target(0), target(0)], quarter = [target(0), target(0)];
  const size = new THREE.Vector2();

  function draw(material, into) {
    screen.material = material;
    renderer.setRenderTarget(into);
    renderer.render(screen, eye);
  }

  // Blur `from` sideways, then up and down, leaving the result in pair[0].
  function soften(from, pair) {
    const { width, height } = pair[0];
    blur.uniforms.map.value = from.texture;
    blur.uniforms.step.value.set(1 / width, 0);
    draw(blur, pair[1]);
    blur.uniforms.map.value = pair[1].texture;
    blur.uniforms.step.value.set(0, 1 / height);
    draw(blur, pair[0]);
  }

  return {
    resize() {
      renderer.getDrawingBufferSize(size);
      full.setSize(size.x, size.y);
      for (const t of half) t.setSize(size.x >> 1, size.y >> 1);
      for (const t of quarter) t.setSize(size.x >> 2, size.y >> 2);
    },
    render(scene, camera, strength) {
      renderer.setRenderTarget(full);
      renderer.render(scene, camera);
      bright.uniforms.map.value = full.texture;
      draw(bright, half[0]);
      soften(half[0], half);
      soften(half[0], quarter);
      add.uniforms.map.value = full.texture;
      add.uniforms.near.value = half[0].texture;
      add.uniforms.far.value = quarter[0].texture;
      add.uniforms.strength.value = strength;
      draw(add, null);
    },
  };
}
