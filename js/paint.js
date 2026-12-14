// Faces and wings, painted on small pictures and wrapped onto the sculpted shapes.

const css = hex => '#' + new THREE.Color(hex).getHexString();
const picture = (size, draw) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
};

// The part of the head, in metres, that the face picture covers.
const FACE_BOX = { x: -0.24, y: -0.26, w: 0.48, h: 0.5 };

// Lays the picture onto the front of a head. The back takes the plain skin in the corner.
function wrapFace(geometry) {
  const position = geometry.attributes.position, uv = [];
  for (let i = 0; i < position.count; i++) {
    const front = position.getZ(i) > 0;
    uv.push(front ? (position.getX(i) - FACE_BOX.x) / FACE_BOX.w : 0.01, front ? (position.getY(i) - FACE_BOX.y) / FACE_BOX.h : 0.01);
  }
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return geometry;
}

// Returns the face itself and a second picture saying which parts of it shine.
function paintFace({ skin, hair, light, eyes: [wide, tall] }) {
  const size = 512;
  const px = x => (x - FACE_BOX.x) / FACE_BOX.w * size, py = y => (1 - (y - FACE_BOX.y) / FACE_BOX.h) * size;
  const oval = (g, x, y, rx, ry, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  const stroke = (g, color, width, [x0, y0], [cx, cy], [x1, y1]) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(px(x0), py(y0));
    g.quadraticCurveTo(px(cx), py(cy), px(x1), py(y1));
    g.stroke();
  };
  // The faint lines of light under the skin.
  const lines = (g, width) => {
    for (const s of [-1, 1]) stroke(g, css(light), width, [s * 0.165, -0.035], [s * 0.14, -0.065], [s * 0.1, -0.085]);
    stroke(g, css(light), width, [0, 0.135], [0.004, 0.11], [0, 0.085]);
  };

  const face = picture(size, g => {
    g.fillStyle = css(skin);
    g.fillRect(0, 0, size, size);
    for (const s of [-1, 1]) {
      const blush = g.createRadialGradient(px(s * 0.12), py(-0.055), 0, px(s * 0.12), py(-0.055), 46);
      blush.addColorStop(0, 'rgba(214,110,130,.34)');
      blush.addColorStop(1, 'rgba(214,110,130,0)');
      g.fillStyle = blush;
      g.fillRect(0, 0, size, size);

      const x = px(s * 0.083), y = py(-0.002), rx = 31 * wide, ry = 36 * tall;
      oval(g, x, y, rx, ry, '#f7f4fb');
      g.save();
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.clip();
      const iris = g.createLinearGradient(0, y - ry, 0, y + ry);
      iris.addColorStop(0, '#171430');
      iris.addColorStop(1, '#6a63b8');
      oval(g, x, y + 3, Math.min(rx, 25), 29, iris);
      oval(g, x, y + 3, 10, 13, '#0d0b1e');
      oval(g, x - 9, y - 9, 8, 8, '#ffffff');
      oval(g, x + 9, y + 13, 4, 4, '#ffffff');
      g.restore();
      // Lid and brow, both soft, the brow lifted so the face is not stern.
      stroke(g, '#2a1f35', 8, [s * 0.046, 0.012 + 0.028 * tall], [s * 0.085, 0.02 + 0.045 * tall], [s * 0.125, 0.008 + 0.028 * tall]);
      stroke(g, css(new THREE.Color(hair).multiplyScalar(0.6)), 7, [s * 0.045, 0.078], [s * 0.088, 0.1], [s * 0.132, 0.084]);
    }
    stroke(g, 'rgba(120,70,90,.5)', 5, [-0.012, -0.048], [0, -0.058], [0.012, -0.048]); // under the nose
    stroke(g, '#96506a', 7, [-0.042, -0.092], [0, -0.116], [0.042, -0.092]);
    lines(g, 5);
  });
  const shine = picture(size, g => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, size, size);
    lines(g, 6);
  });
  return { face, shine };
}

// A moth wing with veins and a round mark, from `root` near the body to `tip`.
function paintWing(root, tip, mark) {
  // The wing shapes reach 1.3 across and from -0.8 to 1 up.
  const texture = picture(256, (g, size) => {
    const x = v => v / 1.3 * size, y = v => (1 - (v + 0.8) / 1.8) * size;
    const shade = g.createRadialGradient(x(0), y(0), 0, x(0), y(0), x(1.2));
    shade.addColorStop(0, css(root));
    shade.addColorStop(0.55, css(root));
    shade.addColorStop(1, css(tip));
    g.fillStyle = shade;
    g.fillRect(0, 0, size, size);
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 2;
    for (const [tx, ty] of [[0.95, 0.75], [1.15, 0.45], [0.9, 0.15], [0.55, 0.02], [0.68, -0.45], [0.35, -0.65]]) {
      g.beginPath();
      g.moveTo(x(0), y(0));
      g.quadraticCurveTo(x(tx * 0.45), y(ty * 0.75), x(tx), y(ty));
      g.stroke();
    }
    for (const [mx, my, r] of [[0.76, 0.48, 0.13], [0.42, -0.42, 0.09]]) {
      for (const [scale, color] of [[1, css(tip)], [0.68, css(mark)], [0.3, '#fff6dc']]) {
        g.fillStyle = color;
        g.beginPath();
        g.arc(x(mx), y(my), x(r * scale), 0, Math.PI * 2);
        g.fill();
      }
    }
  });
  texture.repeat.set(1 / 1.3, 1 / 1.8);
  texture.offset.set(0, 0.8 / 1.8);
  return texture;
}
