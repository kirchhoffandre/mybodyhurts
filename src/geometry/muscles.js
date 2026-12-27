import { V, clamp, step } from './math.js';
import { grad, merge } from './shape.js';
import { E, S, W, armD, body, hand, hn, hp, legD } from './body.js';
import { G, thick } from './figure.js';

// A chart turns easy coordinates (angle round a limb, height on the trunk) into a point on the body.
export const cast = (o, d, f, R = 0.34) => {
  let s = R;
  for (let i = 0; i < 90 && s > 0.004; i++) {
    const v = f(o[0] + d[0] * s, o[1] + d[1] * s, o[2] + d[2] * s);
    if (v < 0.0004) break;
    s -= Math.max(v * 0.85, 0.0006);
  }
  return V.add(o, d, s);
};
export const rad = (a) => (a * Math.PI) / 180;
export const F = (x, y, f = G.trunk) => cast([x, y, 0], [0, 0, 1], f),
  K = (x, y, f = G.trunk) => cast([x, y, 0], [0, 0, -1], f);
export const T = (a, y, f = G.trunk) => cast([0, y, -0.008], [Math.sin(rad(a)), 0, Math.cos(rad(a))], f);
/** Limb chart: t runs down the bone; 0° front, 90° outer side, 180° back, -90° inner side. */
const limb =
  (A, B, f, front = () => [0, 0, 1], R = 0.17) =>
  (t, a) => {
    const ax = V.norm(V.sub(B, A)),
      w = front(clamp(t, 0, 1));
    let z = V.norm(V.add(w, ax, -V.dot(w, ax)));
    const x = V.norm(V.cross(z, ax)).map((v) => v);
    if (x[0] < 0 && w[2] > 0.3) x.forEach((v, i) => (x[i] = -v));
    const c = Math.cos(rad(a)),
      s = Math.sin(rad(a));
    return cast(V.mix(A, B, t), [z[0] * c + x[0] * s, z[1] * c + x[1] * s, z[2] * c + x[2] * s], f, R);
  };
export const A_ = limb(S, E, G.all),
  AR = limb(S, E, armD),
  R_ = limb(E, W, armD, (t) => V.mix([0, 0, 1], hn, t), 0.1),
  HIP = [0.097, 0.93, -0.004],
  KN = [0.1, 0.5, -0.002],
  AN = [0.1, 0.08, -0.018];
export const L_ = limb(HIP, KN, legD),
  LA = limb(HIP, KN, G.trunk),
  C_ = limb(KN, AN, legD),
  N_ = limb([0, 1.62, -0.004], [0, 1.45, -0.022], G.torso);
const H_ = (a, b, s = 1) =>
  cast(
    hp(a, b),
    hn.map((v) => v * s),
    hand.d.bind(hand),
    0.06,
  );
const D_ = (x, z, s = -1) => cast([x, 0.04, z], [0, s, 0], legD, s < 0 ? 0.06 : 0.1);
export const crom = (p, t) => {
  const n = p.length - 1;
  if (n < 1) return p[0];
  const i = Math.min(Math.floor(t * n), n - 1),
    u = t * n - i,
    a = p[i - 1] || V.add(p[i], V.sub(p[i], p[i + 1])),
    b = p[i],
    c = p[i + 1],
    d = p[i + 2] || V.add(c, V.sub(c, b));
  return [0, 1, 2].map(
    (k) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * u +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u),
  );
};
export const LIGC = [0.62, 0.7, 0.6];
export const RED = [0.5, 0.092, 0.07],
  TEN = [0.7, 0.58, 0.43],
  DEEP = [0.25, 0.045, 0.04];
/**
 * A muscle is a pillow stretched between rails that follow its fibres.
 * It is pressed onto the body, `gap` under the skin, and sinks by `h` towards its edges.
 */
export function patch(rails, o = {}) {
  const {
      g = 'all',
      gap = 0.0042,
      h = 0.0085,
      nu = 16,
      nv = 34,
      heads = 1,
      dive = 0,
      dive0 = 0,
      bands = [],
      pen = 0,
      relax = 0,
      ten = [0.07, 0.07],
      end = 0.09,
      color,
      ring,
    } = o,
    f = G[g],
    pos = [],
    uv = [],
    col = [],
    idx = [],
    tone = 1 + (o.tone || 0);
  const base = color === 'tendon' ? TEN : RED;
  let wid = 0,
    len = 0;
  for (let i = 1; i < 9; i++) {
    wid += V.len(
      V.sub(
        crom(
          rails.map((r) => crom(r, 0.5)),
          i / 8,
        ),
        crom(
          rails.map((r) => crom(r, 0.5)),
          (i - 1) / 8,
        ),
      ),
    );
    const m = rails[rails.length >> 1];
    len += V.len(V.sub(crom(m, i / 8), crom(m, (i - 1) / 8)));
  }
  for (let j = 0; j <= nv; j++) {
    const v = ring ? j / nv : 0.5 - 0.5 * Math.cos(Math.PI * (j / nv)) * 0.35 - 0.5 * 0.65 * (1 - (2 * j) / nv),
      rib = rails.map((r) => crom(r, v));
    for (let i = 0; i <= nu; i++) {
      const u = 0.5 - 0.5 * Math.cos((Math.PI * i) / nu);
      let p = crom(rib, u);
      const e = Math.min(u, 1 - u) * 2,
        ev = ring ? 1 : Math.min(1, Math.min(v, 1 - v) / end);
      let b = Math.pow(1 - Math.pow(1 - e, 3), 0.5) * Math.pow(1 - Math.pow(1 - ev, 2.4), 0.5);
      for (let q = 1; q < heads; q++) {
        const c = ((u - q / heads) * wid) / 0.0045;
        b *= 1 - 0.42 * Math.exp(-c * c) * step(0, 0.25, v) * (1 - step(0.8, 1, v) * 0.7);
      }
      let tn = 0;
      for (const c of bands) {
        const w = Math.exp(-((((v - c) * len) / 0.0042) ** 2));
        b *= 1 - 0.6 * w;
        tn = Math.max(tn, w * 0.75);
      }
      const s = thick(...p),
        dep = (gap + h * (1 - b) + dive * step(0.72, 0.95, v) + dive0 * (1 - step(0.06, 0.26, v))) * s;
      let n;
      for (let q = 0; q < 5; q++) {
        const e = clamp(f(...p) + dep, -0.02, 0.02);
        if (Math.abs(e) < 4e-5) break;
        n = grad(f, ...p);
        p = V.add(p, n, -e);
      }
      pos.push(...p);
      tn = Math.max(
        tn,
        ring ? 0 : 1 - step(ten[0] * 0.35, ten[0], v),
        ring ? 0 : step(1 - ten[1], 1 - ten[1] * 0.35, v),
      );
      if (color === 'tendon') tn = 0;
      const sh = (0.42 + 0.58 * b) * tone;
      for (let c = 0; c < 3; c++)
        col.push(clamp(((1 - tn * 0.85) * base[c] + tn * 0.85 * TEN[c]) * (sh + (1 - sh) * tn * 0.3), 0, 1));
      const uu = (u - 0.5) * wid,
        vv = v * len;
      uv.push((pen ? vv * 0.75 + Math.abs(uu) * pen : uu) / 0.05, (pen ? Math.abs(uu) * 0.6 : vv) / 0.17);
    }
  }
  const W1 = nu + 1;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * W1 + i;
      idx.push(a, a + 1, a + W1, a + 1, a + W1 + 1, a + W1);
    }
  for (let q = 0; q < relax; q++) {
    const o = pos.slice();
    for (let j = Math.floor(nv * 0.5); j < nv; j++)
      for (let i = 1; i < nu; i++)
        for (let k = 0; k < 3; k++) {
          const a = (j * W1 + i) * 3 + k,
            t = step(0.5, 0.72, j / nv);
          pos[a] = o[a] * (1 - t) + (t * (o[a - 3] + o[a + 3] + o[a - W1 * 3] + o[a + W1 * 3])) / 4;
        }
  }
  if (relax)
    for (let i = 0; i < pos.length; i += 3) {
      let p = [pos[i], pos[i + 1], pos[i + 2]];
      for (let q = 0; q < 3; q++) {
        const d = f(...p) + 0.0035;
        if (d <= 0) break;
        p = V.add(p, grad(f, ...p), -d);
      }
      pos[i] = p[0];
      pos[i + 1] = p[1];
      pos[i + 2] = p[2];
    }
  // make every triangle face outwards, then average the normals
  const c = (nv >> 1) * W1 + (nu >> 1),
    P = (i) => pos.slice(i * 3, i * 3 + 3),
    n0 = V.cross(V.sub(P(c + 1), P(c)), V.sub(P(c + W1), P(c)));
  if (V.dot(n0, grad(f, ...P(c))) < 0)
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i];
      idx[i] = idx[i + 1];
      idx[i + 1] = t;
    }
  const nor = new Array(pos.length).fill(0);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, d] = [idx[i], idx[i + 1], idx[i + 2]],
      n = V.cross(V.sub(P(b), P(a)), V.sub(P(d), P(a)));
    for (const q of [a, b, d]) for (let k = 0; k < 3; k++) nor[q * 3 + k] += n[k];
  }
  if (ring)
    for (let i = 0; i <= nu; i++)
      for (let k = 0; k < 3; k++) {
        const a = i * 3 + k,
          b = (nv * W1 + i) * 3 + k;
        nor[a] = nor[b] = nor[a] + nor[b];
      }
  for (let i = 0; i < nor.length; i += 3) {
    const n = V.norm([nor[i], nor[i + 1], nor[i + 2]]);
    nor[i] = n[0];
    nor[i + 1] = n[1];
    nor[i + 2] = n[2];
  }
  return { pos, nor, uv, col, idx };
}
/** Strip on a limb: rows of [t, angle from, angle to]. */
const strip = (ch, rows, n = 3) =>
  Array.from({ length: n }, (_, i) => rows.map(([t, a, b]) => ch(t, a + ((b - a) * i) / (n - 1))));
const loop = (cx, cy, rs, f = G.torso) =>
  rs.map(([rx, ry]) =>
    Array.from({ length: 17 }, (_, i) =>
      F(cx + rx * Math.cos((i / 8) * Math.PI), cy + ry * Math.sin((i / 8) * Math.PI), f),
    ),
  );
export const MUSCLES = [
  // head and neck
  [
    'frontalis',
    () =>
      patch(
        [0.004, 0.024, 0.044].map((x) => [
          F(x * 1.05, 1.708, G.torso),
          F(x * 1.1, 1.735, G.torso),
          F(x, 1.763, G.torso),
        ]),
        { g: 'torso', ten: [0.1, 0.3] },
      ),
  ],
  [
    'occipitalis',
    () =>
      patch(
        [0.008, 0.03, 0.05].map((x) => [K(x, 1.672, G.torso), K(x, 1.7, G.torso), K(x * 0.95, 1.73, G.torso)]),
        { g: 'torso', ten: [0.15, 0.3] },
      ),
  ],
  [
    'temporalis',
    () =>
      patch(
        [
          [T(62, 1.735), T(66, 1.71), T(72, 1.683)],
          [T(85, 1.758), T(80, 1.72), T(74, 1.683)],
          [T(112, 1.735), T(96, 1.7), T(77, 1.683)],
        ],
        { g: 'torso', ten: [0.05, 0.3] },
      ),
  ],
  [
    'masseter',
    () =>
      patch(
        [
          [T(52, 1.662), T(56, 1.637), T(63, 1.612)],
          [T(60, 1.662), T(66, 1.637), T(74, 1.612)],
          [T(70, 1.662), T(76, 1.637), T(84, 1.616)],
        ],
        { g: 'torso', ten: [0.2, 0.1] },
      ),
  ],
  [
    'orbOculi',
    () =>
      patch(
        loop(0.031, 1.685, [
          [0.011, 0.0035],
          [0.019, 0.013],
          [0.027, 0.021],
        ]),
        { g: 'torso', ring: 1, nv: 40, h: 0.006, gap: 0.002 },
      ),
  ],
  [
    'orbOris',
    () =>
      patch(
        loop(0, 1.621, [
          [0.017, 0.0022],
          [0.024, 0.009],
          [0.031, 0.016],
        ]),
        { g: 'torso', ring: 1, nv: 40, h: 0.006, gap: 0.002 },
      ),
    1,
  ],
  [
    'zygomaticus',
    () =>
      patch(
        [
          [F(0.05, 1.668, G.torso), F(0.042, 1.648, G.torso), F(0.029, 1.628, G.torso)],
          [F(0.056, 1.661, G.torso), F(0.048, 1.642, G.torso), F(0.032, 1.622, G.torso)],
        ],
        { g: 'torso', nu: 8, nv: 18, h: 0.006 },
      ),
  ],
  [
    'scm',
    () =>
      patch(
        [
          [T(104, 1.638), N_(0.42, 68), N_(0.72, 42), F(0.012, 1.462)],
          [T(120, 1.628), N_(0.44, 86), N_(0.76, 60), F(0.032, 1.464)],
        ],
        { g: 'torso', gap: 0.003, h: 0.011, ten: [0.1, 0.2] },
      ),
  ],
  [
    'sternohyoid',
    () =>
      patch(
        [
          [N_(0.42, 4), N_(0.65, 5), F(0.005, 1.462)],
          [N_(0.42, 28), N_(0.65, 26), F(0.014, 1.46)],
        ],
        { g: 'torso', gap: 0.006 },
      ),
  ],
  [
    'scalMed',
    () =>
      patch(
        [
          [N_(0.5, 92), N_(0.72, 74), F(0.052, 1.478)],
          [N_(0.52, 112), N_(0.76, 98), F(0.082, 1.484)],
        ],
        { g: 'torso', gap: 0.008, h: 0.007 },
      ),
  ],
  [
    'splenius',
    () =>
      patch(
        [
          [K(0.03, 1.655, G.torso), N_(0.35, 146), N_(0.62, 152)],
          [T(124, 1.645), N_(0.35, 114), N_(0.62, 120)],
        ],
        { g: 'torso', gap: 0.006 },
      ),
  ],
  // trunk
  [
    'trapezius',
    () =>
      patch(
        [
          [K(0.006, 1.648, G.torso), N_(0.42, 152), K(0.082, 1.5, G.torso), K(0.14, 1.462, G.all), A_(-0.13, 120)],
          [K(0.004, 1.56, G.torso), K(0.04, 1.5), K(0.085, 1.463), K(0.13, 1.445, G.all), A_(-0.08, 150)],
          [K(0.004, 1.45), K(0.035, 1.435), K(0.075, 1.427), K(0.115, 1.424, G.all), K(0.158, 1.436, G.all)],
          [K(0.004, 1.31), K(0.03, 1.345), K(0.06, 1.375), K(0.092, 1.395), K(0.125, 1.412, G.all)],
          [K(0.004, 1.155), K(0.018, 1.21), K(0.036, 1.27), K(0.06, 1.33), K(0.092, 1.385)],
        ],
        { nu: 30, nv: 36, ten: [0.06, 0.12], gap: 0.0035 },
      ),
  ],
  [
    'pecMajor',
    () =>
      patch(
        [
          [F(0.012, 1.472), F(0.055, 1.482), F(0.102, 1.478, G.all), F(0.146, 1.442, G.all), AR(0.12, 24)],
          [F(0.01, 1.4), F(0.052, 1.392), F(0.1, 1.4, G.all), F(0.142, 1.396, G.all), AR(0.15, 22)],
          [F(0.01, 1.33), F(0.05, 1.322), F(0.095, 1.338, G.all), F(0.142, 1.368, G.all), AR(0.165, 24)],
          [F(0.012, 1.27), F(0.05, 1.262), F(0.098, 1.283, G.all), F(0.14, 1.342, G.all), AR(0.185, 22)],
        ],
        { nu: 28, nv: 36, heads: 3, ten: [0.05, 0.05], h: 0.011, dive: 0.006, relax: 7 },
      ),
  ],
  [
    'serratus',
    () =>
      merge(
        [0, 1, 2, 3, 4].map((i) => {
          const y = 1.315 - i * 0.034,
            a = 58 - i * 1.5;
          return patch(
            [
              [T(104, y + 0.032), T(82, y + 0.022), T(a, y)],
              [T(104, y + 0.004), T(82, y - 0.004), T(a - 2, y - 0.017)],
            ],
            { nu: 9, nv: 16, h: 0.0085, gap: 0.005, g: 'trunk', ten: [0.05, 0.1] },
          );
        }),
      ),
  ],
  [
    'rectusAbd',
    () =>
      patch(
        [
          [F(0.005, 1.248), F(0.005, 1.16), F(0.005, 1.055), F(0.005, 0.965), F(0.005, 0.905)],
          [F(0.034, 1.254), F(0.034, 1.16), F(0.034, 1.055), F(0.03, 0.965), F(0.014, 0.905)],
          [F(0.064, 1.252), F(0.064, 1.16), F(0.063, 1.055), F(0.052, 0.965), F(0.024, 0.908)],
        ],
        { nv: 64, nu: 16, g: 'trunk', bands: [0.16, 0.34, 0.54], ten: [0.05, 0.16], h: 0.01 },
      ),
  ],
  [
    'obliquusExt',
    () =>
      patch(
        [
          [T(40, 1.236), T(34, 1.17), T(32, 1.09), T(31, 1.02), F(0.054, 0.95)],
          [T(66, 1.205), T(66, 1.14), T(63, 1.07), T(56, 1.025), F(0.09, 0.975)],
          [T(92, 1.165), T(90, 1.12), T(88, 1.075), T(84, 1.045), T(68, 1.015)],
          [T(116, 1.125), T(114, 1.1), T(112, 1.075), T(106, 1.055), T(98, 1.04)],
        ],
        { nu: 26, nv: 30, g: 'trunk', ten: [0.05, 0.18], pen: 0 },
      ),
  ],
  [
    'latissimus',
    () =>
      patch(
        [
          [K(0.012, 1.235), K(0.055, 1.262), K(0.095, 1.285), T(118, 1.315), T(108, 1.352)],
          [K(0.018, 1.155), K(0.06, 1.19), K(0.1, 1.235), T(112, 1.275), T(103, 1.335)],
          [K(0.034, 1.065), K(0.075, 1.115), T(120, 1.165), T(105, 1.235), T(97, 1.318)],
        ],
        { nu: 22, nv: 36, g: 'trunk', ten: [0.16, 0.06], gap: 0.005 },
      ),
  ],
  [
    'infraspinatus',
    () =>
      patch(
        [
          [K(0.078, 1.412), K(0.115, 1.417, G.all), AR(0.05, 178)],
          [K(0.08, 1.365), K(0.118, 1.385, G.all), AR(0.1, 172)],
          [K(0.094, 1.325), K(0.13, 1.352, G.all), AR(0.15, 172)],
        ],
        { nu: 16, nv: 20, gap: 0.0055 },
      ),
  ],
  [
    'teresMajor',
    () =>
      patch(
        [
          [K(0.095, 1.318), K(0.135, 1.342, G.all), AR(0.2, 196)],
          [K(0.098, 1.288), K(0.14, 1.312, G.all), AR(0.25, 206)],
        ],
        { nu: 10, nv: 18, gap: 0.0055 },
      ),
  ],
  [
    'rhomboid',
    () =>
      patch(
        [
          [K(0.01, 1.405), K(0.045, 1.386), K(0.079, 1.366)],
          [K(0.01, 1.318), K(0.048, 1.302), K(0.088, 1.29)],
        ],
        { nu: 12, nv: 14, g: 'trunk', gap: 0.0065, h: 0.006 },
      ),
  ],
  [
    'erector',
    () =>
      patch(
        [
          [K(0.007, 0.985), K(0.007, 1.07), K(0.007, 1.16), K(0.007, 1.25)],
          [K(0.03, 0.99), K(0.034, 1.07), K(0.034, 1.16), K(0.028, 1.25)],
          [K(0.046, 1.005), K(0.06, 1.07), K(0.058, 1.16), K(0.04, 1.25)],
        ],
        { nu: 14, nv: 36, g: 'trunk', gap: 0.0062, ten: [0.28, 0.05], heads: 2 },
      ),
  ],
  [
    'gluteMax',
    () =>
      patch(
        [
          [K(0.026, 1.0), K(0.07, 0.985), K(0.115, 0.952), LA(0.12, 118)],
          [K(0.014, 0.955), K(0.06, 0.935), K(0.11, 0.9), LA(0.22, 122)],
          [K(0.012, 0.898), K(0.05, 0.866), K(0.095, 0.846), LA(0.31, 134)],
        ],
        { nu: 24, nv: 28, g: 'trunk', ten: [0.07, 0.1], h: 0.012, gap: 0.004 },
      ),
  ],
  [
    'gluteMed',
    () =>
      patch(
        [
          [K(0.058, 1.018), K(0.088, 0.998), LA(-0.02, 122)],
          [K(0.098, 1.035), T(118, 1.005), LA(-0.02, 106)],
          [T(88, 1.03), T(88, 0.995), LA(-0.03, 90)],
        ],
        { nu: 18, nv: 18, g: 'trunk', gap: 0.0055, ten: [0.08, 0.15] },
      ),
  ],
  [
    'tfl',
    () =>
      patch(
        [
          [T(52, 1.01), LA(0.02, 28), LA(0.24, 56)],
          [T(82, 1.024), LA(-0.02, 82), LA(0.24, 92)],
        ],
        { nu: 10, nv: 22, g: 'trunk', ten: [0.08, 0.15] },
      ),
  ],
  [
    'iliopsoas',
    () =>
      patch(
        [
          [F(0.05, 0.944), F(0.05, 0.915), L_(0.15, -36)],
          [F(0.104, 0.974), F(0.1, 0.93), L_(0.15, -4)],
        ],
        { nu: 9, nv: 14, g: 'trunk', gap: 0.0058, h: 0.007 },
      ),
  ],
  // arm and hand
  [
    'deltoid',
    () =>
      patch(
        [
          [A_(-0.1, -58), A_(0.09, -38), A_(0.3, 14), A_(0.52, 70)],
          [A_(-0.17, 30), A_(0.08, 32), A_(0.3, 62), A_(0.53, 80)],
          [A_(-0.21, 90), A_(0.06, 90), A_(0.29, 90), A_(0.54, 88)],
          [A_(-0.17, 142), A_(0.08, 140), A_(0.3, 118), A_(0.53, 96)],
          [A_(-0.06, 196), A_(0.12, 178), A_(0.32, 142), A_(0.52, 104)],
        ],
        { nu: 32, nv: 30, heads: 3, ten: [0.05, 0.1], h: 0.011 },
      ),
  ],
  [
    'coraco',
    () =>
      patch(
        strip(AR, [
          [0.16, -92, -48],
          [0.32, -98, -54],
          [0.5, -98, -60],
        ]),
        { g: 'arm', nu: 10, nv: 20, gap: 0.004 },
      ),
  ],
  [
    'biceps',
    () =>
      patch(
        strip(AR, [
          [0.17, -40, 6],
          [0.4, -52, 36],
          [0.62, -52, 42],
          [0.84, -38, 28],
          [1.0, -14, 12],
        ]),
        { g: 'arm', heads: 2, ten: [0.04, 0.18], h: 0.0105, nu: 20, dive0: 0.005 },
      ),
  ],
  [
    'brachialis',
    () =>
      merge([
        patch(
          strip(AR, [
            [0.5, 56, 72],
            [0.7, 42, 80],
            [0.88, 34, 66],
            [1.0, 20, 40],
          ]),
          { g: 'arm', nu: 10, nv: 22, gap: 0.005 },
        ),
        patch(
          strip(AR, [
            [0.55, -74, -58],
            [0.75, -80, -50],
            [0.95, -50, -22],
          ]),
          { g: 'arm', nu: 9, nv: 18, gap: 0.0055 },
        ),
      ]),
  ],
  [
    'triceps',
    () =>
      patch(
        strip(
          AR,
          [
            [0.14, 150, 222],
            [0.34, 112, 252],
            [0.56, 92, 262],
            [0.78, 96, 256],
            [1.0, 150, 210],
          ],
          5,
        ),
        { g: 'arm', nu: 28, heads: 3, ten: [0.06, 0.24], h: 0.0105 },
      ),
  ],
  [
    'brachiorad',
    () =>
      patch(
        [
          [AR(0.78, 68), R_(0.05, 46), R_(0.3, 42), R_(0.62, 56), R_(0.94, 74)],
          [AR(0.8, 96), R_(0.05, 86), R_(0.3, 80), R_(0.62, 78), R_(0.94, 86)],
        ],
        { g: 'arm', nu: 12, ten: [0.06, 0.42] },
      ),
  ],
  [
    'pronator',
    () =>
      patch(
        [
          [R_(0.02, -34), R_(0.2, 2), R_(0.4, 40)],
          [R_(0.05, -52), R_(0.25, -20), R_(0.46, 30)],
        ],
        { g: 'arm', nu: 9, nv: 18, gap: 0.005 },
      ),
  ],
  [
    'fcr',
    () =>
      patch(
        strip(R_, [
          [0.05, -58, -42],
          [0.3, -24, 10],
          [0.58, 6, 38],
          [0.94, 24, 38],
        ]),
        { g: 'arm', nu: 11, ten: [0.06, 0.4] },
      ),
  ],
  [
    'palmaris',
    () =>
      patch(
        strip(R_, [
          [0.06, -72, -58],
          [0.3, -50, -26],
          [0.58, -24, 4],
          [0.96, -6, 8],
        ]),
        { g: 'arm', nu: 9, ten: [0.06, 0.46] },
      ),
  ],
  [
    'fcu',
    () =>
      patch(
        strip(R_, [
          [0.05, -106, -74],
          [0.3, -104, -52],
          [0.58, -88, -28],
          [0.96, -66, -36],
        ]),
        { g: 'arm', nu: 13, ten: [0.06, 0.22] },
      ),
  ],
  [
    'ecr',
    () =>
      patch(
        [
          [AR(0.9, 98), R_(0.12, 90), R_(0.36, 84), R_(0.62, 84), R_(0.95, 104)],
          [AR(0.92, 124), R_(0.12, 120), R_(0.36, 114), R_(0.62, 108), R_(0.95, 122)],
        ],
        { g: 'arm', nu: 11, ten: [0.06, 0.42] },
      ),
  ],
  [
    'extDig',
    () =>
      patch(
        strip(R_, [
          [0.05, 124, 140],
          [0.3, 118, 158],
          [0.6, 112, 160],
          [0.96, 126, 176],
        ]),
        { g: 'arm', nu: 14, ten: [0.06, 0.34], heads: 2 },
      ),
  ],
  [
    'ecu',
    () =>
      patch(
        strip(R_, [
          [0.05, 144, 166],
          [0.3, 162, 204],
          [0.6, 164, 212],
          [0.96, 180, 212],
        ]),
        { g: 'arm', nu: 12, ten: [0.06, 0.3] },
      ),
  ],
  [
    'apb',
    () =>
      patch(
        [
          [H_(0.014, -0.001), H_(0.038, 0.005), H_(0.064, 0.02), H_(0.076, 0.044)],
          [H_(0.012, 0.014), H_(0.03, 0.03), H_(0.045, 0.044), H_(0.062, 0.052)],
        ],
        { g: 'arm', nu: 12, nv: 18 },
      ),
  ],
  [
    'adminH',
    () =>
      patch(
        [
          [H_(0.014, -0.003), H_(0.045, -0.007), H_(0.08, -0.016)],
          [H_(0.014, -0.016), H_(0.045, -0.028), H_(0.08, -0.034)],
        ],
        { g: 'arm', nu: 10, nv: 18 },
      ),
  ],
  [
    'interossei',
    () =>
      merge(
        [0.022, 0.001, -0.019].map((b) =>
          patch(
            [
              [H_(0.032, b * 0.62 + 0.004, -1), H_(0.06, b * 0.8 + 0.004, -1), H_(0.086, b + 0.003, -1)],
              [H_(0.032, b * 0.62 - 0.004, -1), H_(0.06, b * 0.8 - 0.005, -1), H_(0.086, b - 0.003, -1)],
            ],
            { g: 'arm', nu: 7, nv: 14 },
          ),
        ),
      ),
  ],
  // leg and foot
  [
    'sartorius',
    () =>
      patch(
        [
          [F(0.112, 1.008), LA(0.1, 8), LA(0.3, -26), L_(0.55, -66), L_(0.82, -98), L_(1.0, -104), C_(0.12, -62)],
          [F(0.128, 0.998), LA(0.12, 22), LA(0.34, -10), L_(0.59, -48), L_(0.84, -80), L_(1.0, -84), C_(0.12, -38)],
        ],
        { g: 'trunk', nu: 9, nv: 56, ten: [0.04, 0.1], gap: 0.0035 },
      ),
  ],
  [
    'rectusFem',
    () =>
      patch(
        strip(LA, [
          [0.1, 4, 26],
          [0.28, -18, 38],
          [0.52, -22, 34],
          [0.74, -14, 24],
          [0.9, -10, 16],
        ]),
        { g: 'trunk', pen: 1.1, ten: [0.07, 0.18], h: 0.01, nu: 18 },
      ),
  ],
  [
    'vastusLat',
    () =>
      patch(
        strip(
          LA,
          [
            [0.16, 52, 92],
            [0.36, 38, 100],
            [0.6, 34, 98],
            [0.8, 28, 86],
            [0.96, 28, 58],
          ],
          4,
        ),
        { g: 'trunk', ten: [0.06, 0.1], nu: 18, h: 0.01 },
      ),
  ],
  [
    'vastusMed',
    () =>
      patch(
        strip(L_, [
          [0.38, -34, -20],
          [0.58, -50, -22],
          [0.78, -76, -16],
          [0.9, -74, -18],
          [1.0, -52, -28],
        ]),
        { g: 'leg', ten: [0.06, 0.08], nu: 16, h: 0.0105 },
      ),
  ],
  [
    'addLong',
    () =>
      patch(
        [
          [F(0.034, 0.912), LA(0.14, -30), L_(0.3, -32), L_(0.46, -46)],
          [F(0.022, 0.896), LA(0.14, -60), L_(0.3, -57), L_(0.48, -62)],
        ],
        { g: 'leg', nu: 10, gap: 0.005 },
      ),
  ],
  [
    'addMag',
    () =>
      patch(
        [
          [F(0.02, 0.89), LA(0.14, -66), L_(0.3, -62), L_(0.5, -68)],
          [LA(0.02, -100), LA(0.14, -96), L_(0.32, -94), L_(0.55, -84)],
        ],
        { g: 'leg', nu: 12, gap: 0.005 },
      ),
  ],
  [
    'gracilis',
    () =>
      patch(
        [
          [LA(0.06, -104), L_(0.3, -98), L_(0.6, -94), L_(0.92, -108), C_(0.08, -82)],
          [LA(0.06, -122), L_(0.3, -116), L_(0.6, -110), L_(0.92, -120), C_(0.1, -92)],
        ],
        { g: 'leg', nu: 9, nv: 40, ten: [0.05, 0.22] },
      ),
  ],
  // starts at the outer hip, takes in the tensor fasciae latae in front and the gluteus maximus behind, ends on the outer front of the shin bone
  [
    'itb',
    () =>
      merge([
        patch(
          strip(LA, [
            [0.0, 90, 116],
            [0.12, 92, 120],
            [0.24, 90, 122],
            [0.38, 92, 122],
            [0.52, 97, 122],
            [0.75, 92, 116],
            [0.94, 76, 102],
            [1.08, 54, 77],
          ]),
          { g: 'trunk', color: 'tendon', nu: 11, nv: 46, h: 0.005, gap: 0.003 },
        ),
        patch(
          [
            [LA(0.19, 53), LA(0.26, 60), LA(0.35, 77), LA(0.46, 95), LA(0.6, 103)],
            [LA(0.19, 97), LA(0.26, 99), LA(0.35, 103), LA(0.46, 108), LA(0.6, 111)],
          ],
          { g: 'trunk', color: 'tendon', nu: 14, nv: 26, h: 0.003, gap: 0.0036, end: 0.05 },
        ),
      ]),
  ],
  [
    'bicepsFem',
    () =>
      patch(
        strip(LA, [
          [0.13, 150, 178],
          [0.28, 136, 178],
          [0.45, 126, 178],
          [0.66, 122, 176],
          [0.86, 118, 150],
          [1.06, 104, 124],
        ]),
        { g: 'trunk', ten: [0.03, 0.18], nu: 16, heads: 2, h: 0.01, dive0: 0.005 },
      ),
  ],
  [
    'semitend',
    () =>
      patch(
        strip(LA, [
          [0.13, 179, 204],
          [0.28, 179, 208],
          [0.46, 180, 212],
          [0.68, 178, 206],
          [0.88, 206, 222],
          [1.06, 230, 244],
        ]),
        { g: 'trunk', ten: [0.03, 0.3], nu: 12, h: 0.01, dive0: 0.005 },
      ),
  ],
  [
    'semimemb',
    () =>
      patch(
        strip(LA, [
          [0.14, 206, 232],
          [0.3, 209, 236],
          [0.48, 214, 240],
          [0.68, 208, 246],
          [0.86, 224, 250],
          [1.02, 234, 254],
        ]),
        { g: 'trunk', ten: [0.04, 0.1], nu: 12, dive0: 0.005 },
      ),
  ],
  [
    'patLig',
    () =>
      patch(
        strip(C_, [
          [-0.02, -22, 22],
          [0.05, -16, 16],
          [0.13, -13, 13],
        ]),
        { g: 'leg', color: 'tendon', nu: 9, nv: 14, h: 0.006 },
      ),
  ],
  [
    'tibAnt',
    () =>
      patch(
        strip(C_, [
          [0.09, 12, 46],
          [0.28, 8, 48],
          [0.52, 4, 36],
          [0.74, -6, 14],
          [0.95, -34, -14],
        ]),
        { g: 'leg', nu: 12, ten: [0.05, 0.36], h: 0.0095 },
      ),
  ],
  [
    'edl',
    () =>
      patch(
        strip(C_, [
          [0.09, 48, 66],
          [0.3, 50, 74],
          [0.55, 38, 64],
          [0.78, 18, 48],
          [0.98, -4, 28],
        ]),
        { g: 'leg', nu: 10, ten: [0.05, 0.34] },
      ),
  ],
  [
    'fibularis',
    () =>
      patch(
        strip(C_, [
          [0.08, 68, 98],
          [0.3, 76, 110],
          [0.55, 68, 106],
          [0.8, 86, 120],
          [0.97, 106, 130],
        ]),
        { g: 'leg', nu: 12, ten: [0.05, 0.36] },
      ),
  ],
  [
    'soleus',
    () =>
      merge([
        patch(
          strip(C_, [
            [0.24, 112, 130],
            [0.42, 108, 140],
            [0.6, 110, 168],
            [0.76, 132, 170],
          ]),
          { g: 'leg', nu: 11, gap: 0.0052 },
        ),
        patch(
          strip(C_, [
            [0.26, 232, 254],
            [0.44, 220, 260],
            [0.6, 192, 256],
            [0.76, 190, 228],
          ]),
          { g: 'leg', nu: 11, gap: 0.0052 },
        ),
      ]),
  ],
  [
    'gastrocL',
    () =>
      patch(
        strip(L_, [[0.94, 150, 172]]).map((r, i) => [
          ...r,
          ...strip(C_, [
            [0.1, 130, 178],
            [0.28, 114, 178],
            [0.44, 122, 177],
            [0.54, 146, 172],
          ])[i],
        ]),
        { g: 'leg', nu: 15, ten: [0.08, 0.07], h: 0.011 },
      ),
  ],
  [
    'gastrocM',
    () =>
      patch(
        strip(L_, [[0.94, 188, 212]]).map((r, i) => [
          ...r,
          ...strip(C_, [
            [0.1, 182, 236],
            [0.28, 182, 250],
            [0.46, 183, 244],
            [0.58, 188, 220],
          ])[i],
        ]),
        { g: 'leg', nu: 15, ten: [0.08, 0.07], h: 0.011 },
      ),
  ],
  [
    'achilles',
    () =>
      patch(
        strip(C_, [
          [0.54, 166, 194],
          [0.7, 166, 194],
          [0.88, 164, 196],
          [1.06, 156, 204],
        ]),
        { g: 'leg', color: 'tendon', nu: 9, h: 0.007 },
      ),
  ],
  [
    'edb',
    () =>
      patch(
        [
          [D_(0.108, 0.018, 1), D_(0.11, 0.045, 1), D_(0.112, 0.072, 1)],
          [D_(0.124, 0.014, 1), D_(0.128, 0.042, 1), D_(0.132, 0.068, 1)],
        ],
        { g: 'leg', nu: 9, nv: 16 },
      ),
  ],
  [
    'plantar',
    () =>
      patch(
        [
          [D_(0.092, -0.042), D_(0.088, 0.02), D_(0.08, 0.095)],
          [D_(0.102, -0.042), D_(0.104, 0.02), D_(0.112, 0.1)],
          [D_(0.11, -0.042), D_(0.12, 0.02), D_(0.14, 0.085)],
        ],
        { g: 'leg', color: 'tendon', nu: 14, nv: 22, heads: 4 },
      ),
  ],
];
/** A free-standing muscle belly between two edges, for the deep muscles that lie on bone. */
export function belly(A, B, th, lig = 0, nv = 18, m = 10) {
  const pos = [],
    uv = [],
    col = [],
    idx = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv,
      a = crom(A, v),
      b = crom(B, v),
      t = crom(A, Math.min(1, v + 0.02)),
      t0 = crom(A, Math.max(0, v - 0.02)),
      c = V.mix(a, b, 0.5),
      w = V.sub(b, a).map((q) => q / 2),
      n = V.norm(V.cross(w, V.sub(t, t0))),
      bulge = lig ? th : th * (0.22 + 0.78 * Math.pow(Math.sin(Math.PI * clamp(v, 0.001, 0.999)), 0.7)),
      tn = lig ? 0 : Math.max(1 - step(0.05, 0.16, v), step(0.82, 0.96, v)),
      len = V.len(V.sub(A[0], A[A.length - 1]));
    for (let i = 0; i <= m; i++) {
      const f = (i / m) * 2 * Math.PI,
        cs = Math.cos(f),
        sn = Math.sin(f);
      pos.push(...V.add(V.add(c, w, cs), n, sn * bulge));
      uv.push((cs * V.len(w)) / 0.05, (v * len) / 0.17);
      const sh = 0.72 + 0.28 * Math.abs(sn);
      for (let k = 0; k < 3; k++)
        col.push(lig ? LIGC[k] * sh : (RED[k] * 1.15 * (1 - tn * 0.85) + TEN[k] * tn * 0.85) * sh);
    }
  }
  const W1 = m + 1;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < m; i++) {
      const a = j * W1 + i;
      idx.push(a, a + 1, a + W1, a + 1, a + W1 + 1, a + W1);
    }
  for (const e of [0, nv * W1])
    for (let i = 1; i < m - 1; i++) e ? idx.push(e, e + i, e + i + 1) : idx.push(e, e + i + 1, e + i);
  const P = (i) => pos.slice(i * 3, i * 3 + 3);
  let vol = 0;
  for (let i = 0; i < idx.length; i += 3) vol += V.dot(P(idx[i]), V.cross(P(idx[i + 1]), P(idx[i + 2])));
  if (vol < 0)
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i];
      idx[i] = idx[i + 1];
      idx[i + 1] = t;
    }
  return finish({ pos, uv, col, idx }, W1, lig);
}
/** Recompute smooth normals after the shape has been pushed inside the body. */
function finish(g, W1, lig) {
  tuck(g, lig ? 0.45 : 1);
  const { pos, idx } = g,
    P = (i) => pos.slice(i * 3, i * 3 + 3),
    nor = new Array(pos.length).fill(0);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, d] = [idx[i], idx[i + 1], idx[i + 2]],
      n = V.cross(V.sub(P(b), P(a)), V.sub(P(d), P(a)));
    for (const q of [a, b, d]) for (let k = 0; k < 3; k++) nor[q * 3 + k] += n[k];
  }
  for (let j = 0; j < pos.length / 3; j += W1)
    for (let k = 0; k < 3; k++) {
      const a = j * 3 + k,
        b = (j + W1 - 1) * 3 + k;
      nor[a] = nor[b] = nor[a] + nor[b];
    }
  for (let i = 0; i < nor.length; i += 3) {
    const n = V.norm([nor[i], nor[i + 1], nor[i + 2]]);
    nor[i] = n[0];
    nor[i + 1] = n[1];
    nor[i + 2] = n[2];
  }
  return { ...g, nor };
}
export const DEEPM = [
  [
    'supraspinatus',
    [
      [0.082, 1.449, -0.082],
      [0.125, 1.464, -0.062],
      [0.174, 1.453, -0.02],
    ],
    [
      [0.086, 1.43, -0.094],
      [0.13, 1.446, -0.078],
      [0.182, 1.444, -0.018],
    ],
    0.0075,
    2,
  ],
  [
    'teresMinor',
    [
      [0.112, 1.35, -0.092],
      [0.146, 1.388, -0.07],
      [0.186, 1.408, -0.038],
    ],
    [
      [0.105, 1.326, -0.1],
      [0.142, 1.366, -0.076],
      [0.188, 1.392, -0.036],
    ],
    0.0065,
    2,
  ],
  [
    'subscapularis',
    [
      [0.084, 1.43, -0.074],
      [0.125, 1.42, -0.05],
      [0.16, 1.428, 0.004],
    ],
    [
      [0.095, 1.31, -0.088],
      [0.13, 1.36, -0.06],
      [0.166, 1.402, 0.004],
    ],
    0.0055,
    3,
  ],
  [
    'levatorScap',
    [
      [0.028, 1.597, -0.012],
      [0.047, 1.53, -0.04],
      [0.083, 1.452, -0.08],
    ],
    [
      [0.026, 1.56, -0.018],
      [0.036, 1.51, -0.048],
      [0.075, 1.43, -0.09],
    ],
    0.0065,
    2,
  ],
  [
    'pecMinor',
    [
      [0.06, 1.378, 0.074],
      [0.105, 1.412, 0.056],
      [0.153, 1.439, 0.018],
    ],
    [
      [0.088, 1.285, 0.08],
      [0.12, 1.36, 0.062],
      [0.149, 1.43, 0.018],
    ],
    0.0055,
    2,
  ],
  [
    'quadLumb',
    [
      [0.034, 1.135, -0.06],
      [0.038, 1.08, -0.058],
      [0.045, 1.018, -0.07],
    ],
    [
      [0.064, 1.14, -0.064],
      [0.077, 1.095, -0.062],
      [0.092, 1.054, -0.06],
    ],
    0.0095,
    2,
  ],
  [
    'psoas',
    [
      [0.022, 1.135, -0.034],
      [0.038, 1.05, -0.006],
      [0.068, 0.955, 0.04],
      [0.108, 0.876, -0.004],
    ],
    [
      [0.034, 1.105, -0.03],
      [0.062, 1.03, -0.002],
      [0.09, 0.955, 0.038],
      [0.118, 0.862, -0.01],
    ],
    0.0125,
    2,
  ],
  [
    'iliacus',
    [
      [0.066, 1.03, -0.046],
      [0.086, 0.97, 0.02],
      [0.112, 0.868, -0.004],
    ],
    [
      [0.12, 1.036, 0.004],
      [0.11, 0.97, 0.036],
      [0.118, 0.86, -0.008],
    ],
    0.0075,
    2,
  ],
  [
    'piriformis',
    [
      [0.018, 0.96, -0.066],
      [0.075, 0.947, -0.072],
      [0.142, 0.934, -0.022],
    ],
    [
      [0.02, 0.922, -0.078],
      [0.078, 0.921, -0.07],
      [0.144, 0.92, -0.024],
    ],
    0.0085,
    2,
  ],
  [
    'gluteMin',
    [
      [0.076, 1.02, -0.066],
      [0.116, 0.985, -0.05],
      [0.15, 0.932, -0.004],
    ],
    [
      [0.126, 1.022, 0.014],
      [0.138, 0.98, 0.018],
      [0.152, 0.922, 0.008],
    ],
    0.0075,
    3,
  ],
  [
    'popliteus',
    [
      [0.126, 0.507, -0.036],
      [0.106, 0.476, -0.042],
      [0.083, 0.432, -0.022],
    ],
    [
      [0.128, 0.496, -0.036],
      [0.11, 0.452, -0.036],
      [0.087, 0.392, -0.018],
    ],
    0.0055,
    2,
  ],
  [
    'tibPost',
    [
      [0.106, 0.42, -0.026],
      [0.103, 0.28, -0.022],
      [0.084, 0.12, -0.026],
      [0.077, 0.072, -0.016],
    ],
    [
      [0.124, 0.42, -0.028],
      [0.12, 0.28, -0.026],
      [0.092, 0.12, -0.028],
      [0.082, 0.066, -0.018],
    ],
    0.0075,
    3,
  ],
];
export const ALSO_DEEP = new Set(['infraspinatus', 'rhomboid']); // surface muscles that also stay visible at the second depth
/** Pull any vertex that would poke through the muscle layer back inside the body. */
export function tuck(g, k = 1) {
  for (let i = 0; i < g.pos.length; i += 3) {
    let p = [g.pos[i], g.pos[i + 1], g.pos[i + 2]],
      m = 0.0098 * k * thick(...p) + 0.0006;
    for (let q = 0; q < 3; q++) {
      const d = body(...p) + m;
      if (d <= 0) break;
      p = V.add(p, grad(body, ...p), -d);
    }
    g.pos[i] = p[0];
    g.pos[i + 1] = p[1];
    g.pos[i + 2] = p[2];
  }
  return g;
}
