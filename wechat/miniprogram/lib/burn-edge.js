// Noise and burn outline from the supplied Hold-to-Burn effect.
function fract(x) { return x - Math.floor(x); }
function hash2(x, y) {
  return fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453123);
}
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm4JS(x, y) {
  let v = 0.0, a = 0.5, px = x, py = y;
  for (let i = 0; i < 4; i++) {
    v += a * vnoise(px, py);
    const nx = px * 1.94 - py * 0.49 + 11.3;
    const ny = px * 0.49 + py * 1.94 + 7.1;
    px = nx; py = ny;
    a *= 0.5;
  }
  return v;
}

function burnEdgeDistJS(dx, dy, radius, time) {
  const npX = dx * 1.45 + time * 0.035;
  const npY = dy * 1.45 - time * 0.055;
  const nLobe = fbm4JS(npX * 1.35 + 2.1, npY * 1.35 + 1.3);
  const nTear = fbm4JS(npX * 3.9 - time * 0.08, npY * 3.9 + 4.7);
  const nJag  = fbm4JS(dx * 10.5 + 5.2, dy * 10.5 - time * 0.12);
  const ovalFactor = Math.max(0, 1.0 - radius * 1.65);
  const rx = 1.0 + ovalFactor * 0.36;
  const ry = 1.0 - ovalFactor * 0.24;
  const baseR = radius * Math.hypot(dx * rx, dy * ry);
  const scale = Math.min(1.0, radius * 2.5);
  const distort = ((nLobe - 0.5) * 0.22 + (nTear - 0.5) * 0.095 + (nJag - 0.5) * 0.034) * scale;
  return Math.max(0, baseR + distort);
}

module.exports = { burnEdgeDistJS };
