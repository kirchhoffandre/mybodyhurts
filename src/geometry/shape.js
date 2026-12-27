import * as THREE from 'three';
import { V, clamp } from './math.js';

export class Shape {
  constructor(k = 0.01) {
    this.k = k;
    this.p = [];
  }
  put(f, c, R, k, sub) {
    this.p.push({ f, x: c[0], y: c[1], z: c[2], R, k: k ?? this.k, sub });
    return this;
  }
  /** Round cone from a (radius ra) to b (radius rb). */
  cap(a, ra, b, rb = ra, k, sub) {
    const [ax, ay, az] = a,
      bx = b[0] - ax,
      by = b[1] - ay,
      bz = b[2] - az,
      l2 = bx * bx + by * by + bz * bz || 1e-9,
      rr = ra - rb,
      a2 = l2 - rr * rr,
      il = 1 / l2;
    return this.put(
      (x, y, z) => {
        const px = x - ax,
          py = y - ay,
          pz = z - az,
          yy = px * bx + py * by + pz * bz,
          zz = yy - l2,
          qx = px * l2 - bx * yy,
          qy = py * l2 - by * yy,
          qz = pz * l2 - bz * yy,
          x2 = qx * qx + qy * qy + qz * qz,
          y2 = yy * yy * l2,
          z2 = zz * zz * l2,
          k = Math.sign(rr) * rr * rr * x2;
        if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il - rb;
        if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il - ra;
        return (Math.sqrt(x2 * a2 * il) + yy * rr) * il - ra;
      },
      V.mix(a, b, 0.5),
      Math.sqrt(l2) / 2 + Math.max(ra, rb),
      k,
      sub,
    );
  }
  /** Ellipsoid. rot tilts it about the z axis, rotx about the x axis (radians). */
  ell(c, r, k, sub, rot = 0, rotx = 0) {
    const [cx, cy, cz] = c,
      [a, b, d] = r,
      least = Math.min(a, b, d),
      cs = Math.cos(rot),
      sn = Math.sin(rot),
      cx2 = Math.cos(rotx),
      sx2 = Math.sin(rotx);
    return this.put(
      (x, y, z) => {
        let px = x - cx,
          py = y - cy,
          pz = z - cz,
          t;
        if (rot) {
          t = px * cs + py * sn;
          py = py * cs - px * sn;
          px = t;
        }
        if (rotx) {
          t = py * cx2 + pz * sx2;
          pz = pz * cx2 - py * sx2;
          py = t;
        }
        const u = px / a,
          v = py / b,
          w = pz / d,
          k0 = Math.sqrt(u * u + v * v + w * w);
        if (k0 < 1e-6) return -least;
        const m = u / a,
          n = v / b,
          o = w / d;
        return Math.max((k0 * (k0 - 1)) / Math.sqrt(m * m + n * n + o * o), -least);
      },
      c,
      Math.max(...r),
      k,
      sub,
    );
  }
  /** Triangular plate of half-thickness r. */
  tri(a, b, c, r, k) {
    const ba = V.sub(b, a),
      cb = V.sub(c, b),
      ac = V.sub(a, c),
      n = V.cross(ba, ac),
      nn = V.dot(n, n),
      e = [V.cross(ba, n), V.cross(cb, n), V.cross(ac, n)],
      E = [
        [a, ba],
        [b, cb],
        [c, ac],
      ],
      ll = E.map((q) => V.dot(q[1], q[1]));
    const m = V.mix(V.mix(a, b, 0.5), c, 1 / 3);
    return this.put(
      (x, y, z) => {
        const p = [x, y, z];
        let s = 0;
        for (let i = 0; i < 3; i++) s += Math.sign(V.dot(e[i], V.sub(p, E[i][0])));
        if (s < 2) {
          let d = 1e9;
          for (let i = 0; i < 3; i++) {
            const q = V.sub(p, E[i][0]),
              t = clamp(V.dot(E[i][1], q) / ll[i], 0, 1),
              w = V.add(q, E[i][1], -t);
            d = Math.min(d, V.dot(w, w));
          }
          return Math.sqrt(d) - r;
        }
        const h = V.dot(n, V.sub(p, a));
        return Math.sqrt((h * h) / nn) - r;
      },
      m,
      Math.max(...[a, b, c].map((q) => V.len(V.sub(q, m)))) + r,
      k,
    );
  }
  d(x, y, z) {
    let d = 1e3;
    const P = this.p;
    for (let i = 0; i < P.length; i++) {
      const q = P[i],
        k = q.k,
        dx = x - q.x,
        dy = y - q.y,
        dz = z - q.z,
        c = Math.sqrt(dx * dx + dy * dy + dz * dz) - q.R;
      if (q.sub) {
        if (-c < d - k) continue;
        const e = -q.f(x, y, z),
          h = Math.max(k - Math.abs(d - e), 0) / k;
        d = Math.max(d, e) + h * h * k * 0.25;
      } else {
        if (c > d + k) continue;
        const e = q.f(x, y, z),
          h = Math.max(k - Math.abs(d - e), 0) / k;
        d = Math.min(d, e) - h * h * k * 0.25;
      }
    }
    return d;
  }
  box(m = 0.008) {
    const lo = [9, 9, 9],
      hi = [-9, -9, -9];
    for (const q of this.p)
      if (!q.sub) {
        [q.x, q.y, q.z].forEach((c, i) => {
          lo[i] = Math.min(lo[i], c - q.R - m);
          hi[i] = Math.max(hi[i], c + q.R + m);
        });
      }
    return [lo, hi];
  }
}
export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const grad = (f, x, y, z, e = 0.0012) => {
  const a = f(x + e, y - e, z - e),
    b = f(x - e, y - e, z + e),
    c = f(x - e, y + e, z - e),
    d = f(x + e, y + e, z + e);
  return V.norm([a - b - c + d, c - a - b + d, b - a - c + d]);
};
/** Surface nets. skip(x,y,z) leaves out cells that another, finer mesh covers. */
export function polygonize(f, [lo, hi], h, skip) {
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1),
    [nx, ny, nz] = n,
    F = new Float32Array(nx * ny * nz),
    at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx;) {
        const d = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
        let m = Math.max(1, Math.floor((Math.abs(d) / h) * 0.6));
        for (; m-- > 0 && i < nx; i++) F[at(i, j, k)] = d;
      }
  const id = new Int32Array(F.length).fill(-1),
    pos = [],
    nor = [],
    idx = [],
    c = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ],
    off = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const o = at(i, j, k);
        let m = 0;
        for (let q = 0; q < 8; q++) if (F[o + off[q]] < 0) m |= 1 << q;
        if (!m || m === 255) continue;
        let x = 0,
          y = 0,
          z = 0,
          s = 0;
        for (const [a, b] of c) {
          if (((m >> a) & 1) === ((m >> b) & 1)) continue;
          const A = F[o + off[a]],
            B = F[o + off[b]],
            t = A / (A - B);
          x += (a & 1) + ((b & 1) - (a & 1)) * t;
          y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          z += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
          s++;
        }
        let p = [lo[0] + (i + x / s) * h, lo[1] + (j + y / s) * h, lo[2] + (k + z / s) * h];
        if (skip && skip(...p)) continue;
        p = V.add(p, grad(f, ...p), -clamp(f(...p), -h * 0.6, h * 0.6));
        id[o] = pos.length / 3;
        pos.push(...p);
        nor.push(...grad(f, ...p));
      }
  const quad = (a, b, c, d, flip) => {
      a = id[a];
      b = id[b];
      c = id[c];
      d = id[d];
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
    },
    Y = nx,
    Z = nx * ny;
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const o = at(i, j, k),
          s = F[o] < 0;
        if (s !== F[o + 1] < 0) quad(o - Y - Z, o - Z, o - Y, o, !s);
        if (s !== F[o + Y] < 0) quad(o - 1 - Z, o - Z, o - 1, o, s);
        if (s !== F[o + Z] < 0) quad(o - 1 - Y, o - Y, o - 1, o, !s);
      }
  return { pos, nor, idx };
}
export const mirror = (g) => {
  const m = { ...g, pos: g.pos.slice(), nor: g.nor.slice(), idx: g.idx.slice() };
  for (let i = 0; i < m.pos.length; i += 3) {
    m.pos[i] *= -1;
    m.nor[i] *= -1;
  }
  for (let i = 0; i < m.idx.length; i += 3) {
    const t = m.idx[i];
    m.idx[i] = m.idx[i + 1];
    m.idx[i + 1] = t;
  }
  return m;
};
/** Cut a mesh along an axis-aligned plane; `when` limits the cut to part of the mesh. */
export function clip(g, ax, sign, c, when = () => true) {
  const { pos, nor } = g,
    idx = [],
    cut = new Map(),
    d = (i) => sign * (pos[i * 3 + ax] - c),
    mid = (a, b) => {
      const k = a < b ? a + '_' + b : b + '_' + a;
      if (cut.has(k)) return cut.get(k);
      const t = d(a) / (d(a) - d(b)),
        n = pos.length / 3;
      for (let q = 0; q < 3; q++) {
        pos.push(pos[a * 3 + q] + (pos[b * 3 + q] - pos[a * 3 + q]) * t);
        nor.push(nor[a * 3 + q] + (nor[b * 3 + q] - nor[a * 3 + q]) * t);
      }
      cut.set(k, n);
      return n;
    };
  for (let i = 0; i < g.idx.length; i += 3) {
    const t = [g.idx[i], g.idx[i + 1], g.idx[i + 2]];
    if (!when(pos[t[0] * 3]) || t.every((v) => d(v) >= 0)) {
      idx.push(...t);
      continue;
    }
    const o = [];
    for (let q = 0; q < 3; q++) {
      const a = t[q],
        b = t[(q + 1) % 3];
      if (d(a) >= 0) o.push(a);
      if (d(a) >= 0 !== d(b) >= 0) o.push(mid(a, b));
    }
    for (let q = 2; q < o.length; q++) idx.push(o[0], o[q - 1], o[q]);
  }
  return { ...g, idx };
}
export const merge = (L) => {
  const o = { pos: [], nor: [], idx: [], uv: [], col: [] };
  for (const g of L) {
    const b = o.pos.length / 3;
    for (const k of ['pos', 'nor', 'uv', 'col']) if (g[k]) for (const v of g[k]) o[k].push(v);
    for (const i of g.idx) o.idx.push(i + b);
  }
  return o;
};
export const geo = (g) => {
  const b = new THREE.BufferGeometry(),
    A = (n, a, s) => a && a.length && b.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
  A('position', g.pos, 3);
  A('normal', g.nor, 3);
  A('uv', g.uv, 2);
  A('color', g.col, 3);
  b.setIndex(g.idx);
  b.computeBoundingSphere();
  return b;
};
