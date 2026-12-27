import * as THREE from 'three';
import { step } from './math.js';
import { merge } from './shape.js';
import { RED, TEN } from './muscles.js';
import { cagePt } from './skeleton.js';

/** The diaphragm: a double-sided dome rising from the lower ribs. */
export function diaphragm() {
  const o = [];
  for (const [lift, flip] of [
    [0, 0],
    [-0.0025, 1],
  ]) {
    const pos = [],
      uv = [],
      col = [],
      idx = [],
      nu = 16,
      nv = 28;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const a = (180 * j) / nv,
          k = 1 - i / nu,
          front = a < 40 ? 1 : 0,
          y0 = 1.175 + 0.035 * (front ? step(40, 0, a) : 0) - 0.03 * step(60, 150, a),
          e = cagePt(a, y0, 0.93),
          c = [0.0, 0, -0.012];
        const dome = Math.sqrt(1 - k * k);
        pos.push(
          c[0] + (e[0] - c[0]) * k,
          y0 + (1.272 - y0) * dome * (1 - 0.1 * (1 - k)) + lift,
          c[2] + (e[2] - c[2]) * k,
        );
        uv.push(a / 14, k * 0.8);
        const t = 1 - step(0.22, 0.42, k);
        for (let q = 0; q < 3; q++) col.push(RED[q] * (1 - t) + TEN[q] * t);
      }
    const W1 = nu + 1;
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = j * W1 + i,
          t = [a, a + 1, a + W1, a + 1, a + W1 + 1, a + W1];
        if (!flip) for (let q = 0; q < 6; q += 3) [t[q], t[q + 1]] = [t[q + 1], t[q]];
        idx.push(...t);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    o.push({ pos, uv, col, idx, nor: [...g.attributes.normal.array] });
  }
  return merge(o);
}
