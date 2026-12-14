// Sculpting in code. Simple lumps of "clay" are melted into one smooth surface:
// space is cut into small cubes, and the skin is laid where inside meets outside
// (a method called surface nets).

// A rounded bar from a to b, radius r at a and r2 at b. `flat` squashes it front to back.
const bar = (a, b, r, r2 = r, flat = 1) => ({ a, b, r, r2, flat });
const ball = (centre, radii) => ({ centre, radii });
// Takes its shape away instead of adding it.
const carve = part => ({ ...part, carve: true });

function partDistance(part, x, y, z) {
  if (part.radii) {
    const [cx, cy, cz] = part.centre, [rx, ry, rz] = part.radii;
    const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz;
    const outer = Math.sqrt(px * px + py * py + pz * pz);
    const inner = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2 + (pz / rz) ** 2) || 1e-6;
    return outer * (outer - 1) / inner;
  }
  const { a, b, r, r2, flat } = part;
  const bx = b[0] - a[0], by = b[1] - a[1], bz = (b[2] - a[2]) / flat;
  const px = x - a[0], py = y - a[1], pz = (z - a[2]) / flat;
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1);
  const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
  return (Math.sqrt(dx * dx + dy * dy + dz * dz) - (r + (r2 - r) * t)) * Math.min(1, flat);
}

// The box that holds everything that adds clay.
function partBounds(parts, pad) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const p of parts) {
    if (p.carve) continue;
    for (let axis = 0; axis < 3; axis++) {
      const reach = p.radii ? p.radii[axis] : Math.max(p.r, p.r2) * (axis === 2 ? Math.max(1, p.flat) : 1);
      const ends = p.radii ? [p.centre[axis]] : [p.a[axis], p.b[axis]];
      min[axis] = Math.min(min[axis], ...ends.map(v => v - reach - pad));
      max[axis] = Math.max(max[axis], ...ends.map(v => v + reach + pad));
    }
  }
  return { min, max };
}

// `cell` is the size of the cubes, `blend` how softly parts melt together, and
// nothing is left below `floor`. Carving parts go last in the list.
function sculpt(parts, { cell = 0.014, blend = 0.05, floor = -Infinity } = {}) {
  const field = (x, y, z) => {
    let d = 1e9;
    for (const part of parts) {
      const own = partDistance(part, x, y, z);
      if (part.carve) d = Math.max(d, -own);
      else {
        const h = Math.max(blend - Math.abs(d - own), 0) / blend;
        d = Math.min(d, own) - h * h * blend * 0.25;
      }
    }
    return Math.max(d, floor - y);
  };

  const { min, max } = partBounds(parts, cell * 2 + blend / 4);
  const n = min.map((v, i) => Math.ceil((max[i] - v) / cell) + 1);
  const step = [1, n[0], n[0] * n[1]];
  const values = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0, i = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let x = 0; x < n[0]; x++, i++) {
    values[i] = field(min[0] + x * cell, min[1] + j * cell, min[2] + k * cell);
  }

  // One point in every cube the surface passes through.
  const positions = [], normals = [], indices = [], point = new Int32Array(values.length).fill(-1);
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(c => [c & 1, (c >> 1) & 1, (c >> 2) & 1]);
  const edges = corners.flatMap((_, c) => [1, 2, 4].filter(bit => !(c & bit)).map(bit => [c, c | bit]));
  const e = cell * 0.5;
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const at = i + j * step[1] + k * step[2];
    const v = corners.map(([x, y, z]) => values[at + x + y * step[1] + z * step[2]]);
    const inside = v.filter(d => d < 0).length;
    if (!inside || inside === 8) continue;
    const sum = [0, 0, 0];
    let crossings = 0;
    for (const [a, b] of edges) {
      if (v[a] < 0 === v[b] < 0) continue;
      const t = v[a] / (v[a] - v[b]);
      for (let axis = 0; axis < 3; axis++) sum[axis] += corners[a][axis] + (corners[b][axis] - corners[a][axis]) * t;
      crossings++;
    }
    const [px, py, pz] = [i, j, k].map((g, axis) => min[axis] + (g + sum[axis] / crossings) * cell);
    point[at] = positions.length / 3;
    positions.push(px, py, pz);
    // The surface faces the way distance grows, which shades it smoothly.
    const nx = field(px + e, py, pz) - field(px - e, py, pz), ny = field(px, py + e, pz) - field(px, py - e, pz),
          nz = field(px, py, pz + e) - field(px, py, pz - e), length = Math.hypot(nx, ny, nz) || 1;
    normals.push(nx / length, ny / length, nz / length);
  }

  // Join the points of the four cubes round every edge the surface crosses.
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const at = i + j * step[1] + k * step[2], g = [i, j, k];
    for (let axis = 0; axis < 3; axis++) {
      const u = (axis + 1) % 3, w = (axis + 2) % 3;
      const out = values[at] < 0;
      if (!g[u] || !g[w] || out === values[at + step[axis]] < 0) continue;
      const a = point[at - step[u] - step[w]], b = point[at - step[w]], c = point[at], d = point[at - step[u]];
      if (out) indices.push(a, b, c, a, c, d);
      else indices.push(a, c, b, a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}
