// Small helpers used everywhere.

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const smoothstep = (a, b, t) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const tileCenter = (x, z) => ({ x: (x + 0.5) * TILE - HALF, z: (z + 0.5) * TILE - HALF });

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth random bumps, used for hills and hollows.
function makeNoise(rand) {
  const grid = Array.from({ length: 64 * 64 }, rand);
  const at = (x, z) => grid[((z & 63) * 64) + (x & 63)];
  const ease = t => t * t * (3 - 2 * t);
  return (x, z) => {
    const xi = Math.floor(x), zi = Math.floor(z), u = ease(x - xi), v = ease(z - zi);
    return (at(xi, zi) * (1 - u) + at(xi + 1, zi) * u) * (1 - v) +
           (at(xi, zi + 1) * (1 - u) + at(xi + 1, zi + 1) * u) * v;
  };
}
