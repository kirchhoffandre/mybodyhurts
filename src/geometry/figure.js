import { state } from '../state.ts';
import { V, clamp, step } from './math.js';
import { smin } from './shape.js';
import { E, S, W, armD, body, legD, torsoD } from './body.js';

export const fits = (e) => !e.sx || e.sx === state.sex;
const curve = (T) => (y) => {
  let i = 1;
  while (i < T.length - 1 && y > T[i][0]) i++;
  const a = T[i - 1],
    b = T[i],
    h = b[0] - a[0],
    t = clamp((y - a[0]) / h, 0, 1),
    m = (j) => (j <= 0 || j >= T.length - 1 ? 0 : (T[j + 1][1] - T[j - 1][1]) / (T[j + 1][0] - T[j - 1][0])),
    u = t * t,
    w = u * t;
  return (2 * w - 3 * u + 1) * a[1] + (w - 2 * u + t) * h * m(i - 1) + (3 * u - 2 * w) * b[1] + (w - u) * h * m(i);
};
const WIDE = curve([
    [0.42, 0],
    [0.58, 0.02],
    [0.74, 0.075],
    [0.86, 0.105],
    [0.94, 0.105],
    [1.02, 0.02],
    [1.11, -0.085],
    [1.21, -0.09],
    [1.32, -0.075],
    [1.43, -0.08],
    [1.52, -0.12],
    [1.59, -0.07],
    [1.68, -0.035],
    [1.8, -0.025],
  ]),
  DEEPZ = curve([
    [0.7, 0],
    [0.88, 0.01],
    [0.97, 0.0],
    [1.1, -0.045],
    [1.3, -0.05],
    [1.42, -0.07],
    [1.52, -0.12],
    [1.6, -0.05],
    [1.72, -0.02],
  ]),
  ARMX = curve([
    [0.7, 0.004],
    [0.88, 0],
    [1.13, -0.008],
    [1.4, -0.015],
    [1.5, -0.015],
  ]);
const bell = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));
/** Breast height, 0 to 1, over the chest of the modelled side. */
export const bust = (x, y) => {
  const u = (x - 0.086) / (x < 0.086 ? 0.064 : 0.07),
    v = (y - 1.29) / (y < 1.29 ? 0.068 : 0.1),
    k = 1 - u * u - v * v;
  return k > 0 ? Math.pow(k, 1.9) : 0;
};
export function female(X, Y, Z, skin) {
  let x = Math.abs(X),
    y = Y,
    z = Z;
  if (skin && y > 1.2 && y < 1.4) {
    const b = bust(x, y) * step(-0.01, 0.055, z);
    x += 0.005 * b;
    y -= 0.006 * b;
    z += 0.034 * b;
  }
  const u = step(0.95, 1.25, y),
    t = step(0.185 - 0.037 * u, 0.25 - 0.063 * u, x),
    X0 = x,
    Z0 = z;
  let nx = x + X0 * WIDE(y) * (1 - t) + ARMX(y) * t,
    nz = z + (z + 0.012) * DEEPZ(y) * (1 - t);
  if (t > 0 && y > 0.86 && y < 1.43) {
    const q =
        y > E[1]
          ? V.mix(S, E, clamp((S[1] - y) / (S[1] - E[1]), 0, 1))
          : V.mix(E, W, clamp((E[1] - y) / (E[1] - W[1]), 0, 1)),
      k = 0.1 * t * step(0.87, 0.96, y) * (1 - step(1.33, 1.43, y));
    nx -= (X0 - q[0]) * k;
    nz -= (Z0 - q[2]) * k;
  }
  if (y < 0.56) {
    const k = 0.07 * step(0.05, 0.2, y) * (1 - step(0.42, 0.56, y));
    nx -= (X0 - 0.1) * k;
    nz -= (Z0 + 0.012) * k;
  }
  if (y > 0.72 && y < 1.06) {
    const s = X0 / 0.055;
    nx += 0.007 * bell(y, 0.872, 0.034) * s * Math.exp(0.5 - 0.5 * s * s) * bell(Z0, -0.02, 0.06);
    nz -= 0.002 * bell(y, 0.905, 0.075) * step(0.02, 0.1, -Z0);
    nz -= 0.015 * bell(y, 0.88, 0.036) * bell(X0, 0, 0.045) * step(0.03, 0.085, Z0);
  }
  return [X < 0 ? -nx : nx, y, nz];
}
/** How a small step in x, y and z moves the female shape at a point. */
export const jac = (x, y, z, k, o) =>
  [
    [1e-4, 0, 0],
    [0, 1e-4, 0],
    [0, 0, 1e-4],
  ].map((d) => {
    const a = female(x + d[0], y + d[1], z + d[2], k);
    return [(a[0] - o[0]) * 1e4, (a[1] - o[1]) * 1e4, (a[2] - o[2]) * 1e4];
  });
export const cof = (J) => [V.cross(J[1], J[2]), V.cross(J[2], J[0]), V.cross(J[0], J[1])];
/** From the stored position to the body on screen, and back. */
export const toBody = (p, layer) => (state.sex === 'f' ? female(...p, layer === 'skin') : [...p]);
export function fromBody(w, layer) {
  if (state.sex !== 'f') return [...w];
  const k = layer === 'skin';
  let q = [...w];
  for (let i = 0; i < 14; i++) {
    const o = female(...q, k),
      e = V.sub(w, o);
    if (V.len(e) < 1e-6) break;
    const J = jac(...q, k, o),
      C = cof(J),
      d = V.dot(J[0], C[0]) || 1;
    let s = C.map((c) => V.dot(c, e) / d);
    const l = V.len(s);
    if (l > 0.03) s = s.map((v) => (v * 0.03) / l);
    q = V.add(q, s);
  }
  return q;
}
export const toBodyN = (p, n, layer) => {
  if (state.sex !== 'f') return [...n];
  const k = layer === 'skin',
    C = cof(jac(...p, k, female(...p, k)));
  return V.norm(
    V.add(
      V.add(
        C[0].map((v) => v * n[0]),
        C[1],
        n[1],
      ),
      C[2],
      n[2],
    ),
  );
};
export const fromBodyN = (p, n, layer) => {
  if (state.sex !== 'f') return [...n];
  const k = layer === 'skin';
  return V.norm(jac(...p, k, female(...p, k)).map((c) => V.dot(c, n)));
};
export const G = {
  all: body,
  torso: (x, y, z) => torsoD(Math.abs(x), y, z),
  arm: armD,
  leg: legD,
  trunk: (x, y, z) => {
    const t = torsoD(Math.abs(x), y, z);
    return y < 1.08 ? smin(t, legD(x, y, z), 0.04) : t;
  },
};
/** How thick skin, fascia and muscle may be here: 1 on trunk and limbs, small on hands, feet and face. */
export const thick = (x, y, z) => {
  x = Math.abs(x);
  let t = 1;
  if (x > 0.22 && y < 1.15) t = Math.min(t, 0.24 + 0.76 * step(0.9, 1.02, y));
  if (y < 0.3) t = Math.min(t, 0.34 + 0.66 * step(0.1, 0.26, y));
  if (y > 1.45 && x < 0.12) t = Math.min(t, 0.42 + 0.58 * (1 - step(1.47, 1.58, y)));
  return t;
};
/** 0 where muscle bulk is, 1 where tendon and joint capsule lie under the skin. */
export const jointy = (x, y, z) => {
  x = Math.abs(x);
  let j = 0;
  if (x > 0.22 && y < 1.2) {
    j = Math.max(1 - step(0.9, 0.97, y), 0.55 * (1 - step(0.02, 0.06, Math.abs(y - 1.13))));
  } else if (y < 0.7) j = Math.max(1 - step(0.08, 0.22, y), 1 - step(0.035, 0.09, Math.abs(y - 0.505)));
  else if (y > 1.57) j = 0.35 * step(1.57, 1.64, y);
  else if (x < 0.009 && z > 0 && y > 0.9) j = 0.55;
  else if (z < -0.03 && y > 0.97 && y < 1.22)
    j = 0.6 * step(0.97, 1.01, y) * (1 - step(1.12, 1.22, y)) * (1 - step(0.03, 0.1, x));
  return j;
};
