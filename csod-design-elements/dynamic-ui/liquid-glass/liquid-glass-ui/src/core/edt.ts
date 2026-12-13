/**
 * Exact Euclidean distance transform (Felzenszwalb & Huttenlocher, 2012) and a
 * signed distance field built from a binary mask. Pure, no DOM.
 *
 * Used for shapes without a closed-form SDF: superellipses, squircle corners
 * with n != 2, and arbitrary SVG paths.
 */

const INF = 1e20;

/** 1-D squared distance transform of f (length n) into d, using scratch arrays v and z. */
function dt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array): void {
  let k = 0;
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const dq = q - v[k];
    d[q] = dq * dq + f[v[k]];
  }
}

/**
 * Squared Euclidean distance from every cell to the nearest cell where `isFeature` is true.
 * Returns a Float64Array of gw * gh squared distances (in cells).
 */
export function squaredEDT(mask: Uint8Array, gw: number, gh: number, featureValue: number): Float64Array {
  const grid = new Float64Array(gw * gh);
  for (let i = 0; i < grid.length; i++) grid[i] = mask[i] === featureValue ? 0 : INF;
  const n = Math.max(gw, gh);
  const f = new Float64Array(n), d = new Float64Array(n), z = new Float64Array(n + 1);
  const v = new Int32Array(n);
  // columns
  for (let x = 0; x < gw; x++) {
    for (let y = 0; y < gh; y++) f[y] = grid[y * gw + x];
    dt1d(f, gh, d, v, z);
    for (let y = 0; y < gh; y++) grid[y * gw + x] = d[y];
  }
  // rows
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) f[x] = grid[y * gw + x];
    dt1d(f, gw, d, v, z);
    for (let x = 0; x < gw; x++) grid[y * gw + x] = d[x];
  }
  return grid;
}

/**
 * Signed distance field (negative inside) from a binary mask (1 = inside), in element px.
 *
 * The perimeter lies half a cell beyond the last inside cell centre, so 0.5 cells are
 * subtracted from each side's centre-to-centre distance. With `scale` cells per px the
 * worst-case error on smooth outlines is about 0.5 / scale px.
 *
 * Cells outside the grid count as outside the shape, so a shape that touches the grid
 * edge still gets a perimeter there.
 */
export function signedDistanceFromMask(mask: Uint8Array, gw: number, gh: number, scale: number): Float32Array {
  // pad by one cell of "outside" so shapes touching the grid border have a boundary
  const pw = gw + 2, ph = gh + 2;
  const padded = new Uint8Array(pw * ph);
  for (let y = 0; y < gh; y++) padded.set(mask.subarray(y * gw, y * gw + gw), (y + 1) * pw + 1);
  const toOutside = squaredEDT(padded, pw, ph, 0);
  const toInside = squaredEDT(padded, pw, ph, 1);
  const out = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const p = (y + 1) * pw + (x + 1);
      const sd = padded[p] ? -(Math.sqrt(toOutside[p]) - 0.5) : Math.sqrt(toInside[p]) - 0.5;
      out[y * gw + x] = sd / scale;
    }
  }
  return out;
}
