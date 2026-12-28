import { DICT } from '../data/terms.js';
import { V, clamp, step } from './math.js';
import { grad, merge, polygonize, smin } from './shape.js';
import { E, FING, S, THUMB, TOE, W, armD, body, hd, hn, legD, torsoD } from './body.js';
import { G, thick } from './figure.js';
import { AR, C_, F, L_, T, TEN, belly, cast, crom, patch, rad } from './muscles.js';
import { B, BONES } from './skeleton.js';
import { point } from './attachments.js';
import { structs } from '../scene/structs.js';

export const VEILS =
  `apRect|Vagina musculi recti abdominis, lamina anterior|Rectus sheath, front layer (belly tendon sheet)|Rektusscheide, vorderes Blatt (Sehnenplatte des Bauches)
apRectP|Vagina musculi recti abdominis, lamina posterior|Rectus sheath, back layer (belly tendon sheet)|Rektusscheide, hinteres Blatt (Sehnenplatte des Bauches)
apObE|Aponeurosis musculi obliqui externi abdominis|External oblique tendon sheet (side of the belly)|Sehnenplatte des äußeren schrägen Bauchmuskels
apObI|Aponeurosis musculi obliqui interni abdominis|Internal oblique tendon sheet (side of the belly)|Sehnenplatte des inneren schrägen Bauchmuskels
apTrA|Aponeurosis musculi transversi abdominis|Transversus tendon sheet (side of the belly)|Sehnenplatte des queren Bauchmuskels
shBiceps|Vagina tendinis intertubercularis|Tendon sheath of the long biceps tendon|Sehnenscheide der langen Bizepssehne
shWristA|Vagina tendinum musculorum abductoris longi et extensoris brevis pollicis|Wrist tendon sheath 1: thumb side (abductor longus, extensor brevis)|Sehnenscheide am Handgelenk, 1. Fach (Daumenseite)
shWristB|Vagina tendinum musculorum extensorum carpi radialium|Wrist tendon sheath 2: wrist extensors, thumb side|Sehnenscheide am Handgelenk, 2. Fach (Handstrecker der Daumenseite)
shWristC|Vagina tendinis musculi extensoris pollicis longi|Wrist tendon sheath 3: long thumb extensor|Sehnenscheide am Handgelenk, 3. Fach (langer Daumenstrecker)
shWristD|Vagina tendinum musculorum extensoris digitorum et extensoris indicis|Wrist tendon sheath 4: finger extensors|Sehnenscheide am Handgelenk, 4. Fach (Fingerstrecker)
shWristE|Vagina tendinis musculi extensoris digiti minimi|Wrist tendon sheath 5: little finger extensor|Sehnenscheide am Handgelenk, 5. Fach (Kleinfingerstrecker)
shWristF|Vagina tendinis musculi extensoris carpi ulnaris|Wrist tendon sheath 6: little finger side|Sehnenscheide am Handgelenk, 6. Fach (Kleinfingerseite)
shFlexH|Vagina communis tendinum musculorum flexorum|Common flexor tendon sheath (carpal tunnel and palm)|Gemeinsame Beugesehnenscheide (Karpaltunnel und Handfläche)
shFPL|Vagina tendinis musculi flexoris pollicis longi|Tendon sheath of the long thumb flexor|Sehnenscheide des langen Daumenbeugers
shDigH|Vaginae tendinum digitorum manus|Flexor tendon sheaths of the fingers|Beugesehnenscheiden der Finger
shTibAnt|Vagina tendinis musculi tibialis anterioris|Tendon sheath of the tibialis anterior|Sehnenscheide des vorderen Schienbeinmuskels
shEHL|Vagina tendinis musculi extensoris hallucis longi|Tendon sheath of the long big toe extensor|Sehnenscheide des langen Großzehenstreckers
shEDL|Vagina tendinum musculi extensoris digitorum pedis longi|Tendon sheath of the long toe extensor|Sehnenscheide des langen Zehenstreckers
shTibPost|Vagina tendinis musculi tibialis posterioris|Tendon sheath of the tibialis posterior|Sehnenscheide des hinteren Schienbeinmuskels
shFDL|Vagina tendinum musculi flexoris digitorum pedis longi|Tendon sheath of the long toe flexor|Sehnenscheide des langen Zehenbeugers
shFHL|Vagina tendinis musculi flexoris hallucis longi|Tendon sheath of the long big toe flexor|Sehnenscheide des langen Großzehenbeugers
shFib|Vagina communis tendinum musculorum fibularium|Common sheath of the fibularis (peroneus) tendons|Gemeinsame Sehnenscheide der Wadenbeinmuskeln
shDigF|Vaginae tendinum digitorum pedis|Flexor tendon sheaths of the toes|Beugesehnenscheiden der Zehen`
    .split('\n')
    .map((l) => l.split('|'));
for (const [id, ...n] of VEILS) DICT[id] = n;
/** A closed skin over rings of points: each ring is a middle, two directions and two half widths. */
export function loft(R, m = 14) {
  const pos = [],
    nor = [],
    idx = [],
    uv = [],
    col = [],
    n = R.length;
  R.forEach(({ c, u, v, a, b }, j) => {
    const e = j === 0 || j === n - 1 ? 0.55 : 1;
    for (let i = 0; i <= m; i++) {
      const t = (i / m) * 2 * Math.PI,
        x = Math.cos(t),
        y = Math.sin(t),
        k = (q) => Math.sign(q) * Math.pow(Math.abs(q), 0.75);
      pos.push(...V.add(V.add(c, u, k(x) * a * e), v, k(y) * b * e));
      nor.push(
        ...V.norm(
          V.add(
            u.map((q) => (q * x) / a),
            v,
            y / b,
          ),
        ),
      );
      uv.push(i / m, (j / n) * 2);
      col.push(1, 1, 1);
    }
  });
  const W1 = m + 1,
    P = (i) => pos.slice(i * 3, i * 3 + 3),
    f = V.dot(V.cross(V.sub(P(1), P(0)), V.sub(P(W1), P(0))), nor.slice(0, 3)) > 0;
  for (let j = 0; j < n - 1; j++)
    for (let i = 0; i < m; i++) {
      const a = j * W1 + i,
        b = a + 1,
        c = a + W1,
        d = c + 1;
      idx.push(...(f ? [a, b, c, b, d, c] : [a, c, b, b, c, d]));
    }
  return { pos, nor, uv, col, idx };
}
/** Rings along a line of points (metres), flattened towards o. */
export const pipe = (pts, o, a, b, n = 16, m = 14) =>
  loft(
    Array.from({ length: n + 1 }, (_, j) => {
      const t = j / n,
        q = V.norm(V.sub(crom(pts, Math.min(1, t + 0.02)), crom(pts, Math.max(0, t - 0.02)))),
        v = V.norm(V.add(o, q, -V.dot(o, q)));
      return { c: crom(pts, t), u: V.cross(q, v), v, a, b };
    }),
    m,
  );
/** A sheath that hugs the tendons it holds: their own surface between a and b (mm along d), a little further out, cut cleanly at both ends and where the red muscle starts. */
function hug(ids, o, d, a, b, gap = 0.0013) {
  const G = { pos: [], nor: [], uv: [], col: [], idx: [] };
  for (const m of structs)
    if (ids.includes(m.userData.id)) {
      const g = m.geometry,
        s = m.userData.side === 'l' ? 1 : -1;
      // where a sheath starts, the red muscle has already turned into its tendon
      for (let i = 0, C = g.attributes.color, P = g.attributes.position; C && i < C.count; i++) {
        const k = step(a - 22, a - 6, V.dot(V.sub([P.getX(i) * s, P.getY(i), P.getZ(i)], o), d) * 1000);
        if (k > 0)
          C.setXYZ(
            i,
            ...V.mix(
              [C.getX(i), C.getY(i), C.getZ(i)],
              TEN.map((q) => q * 0.85),
              k,
            ),
          );
      }
      if (s < 0) continue;
      const { position: P, normal: N, color: C, uv: U } = g.attributes,
        I = g.index.array;
      const row = (i) => {
          const p = [P.getX(i), P.getY(i), P.getZ(i)];
          return [
            ...p,
            N.getX(i),
            N.getY(i),
            N.getZ(i),
            U ? U.getX(i) : 0,
            U ? U.getY(i) : 0,
            V.dot(V.sub(p, o), d) * 1000,
            C ? C.getY(i) - C.getX(i) * 0.5 : 1,
          ];
        },
        A = Array.from({ length: P.count }, (_, i) => row(i));
      const cut = (L, f) => {
        const R = [];
        L.forEach((p, i) => {
          const q = L[(i + 1) % L.length],
            x = f(p),
            y = f(q);
          if (x >= 0) R.push(p);
          if (x >= 0 !== y >= 0) {
            const k = x / (x - y);
            R.push(p.map((v, j) => v + (q[j] - v) * k));
          }
        });
        return R;
      };
      for (let i = 0; i < I.length; i += 3) {
        let L = [A[I[i]], A[I[i + 1]], A[I[i + 2]]];
        if (L.every((q) => q[8] < a) || L.every((q) => q[8] > b)) continue;
        L = cut(
          cut(
            cut(L, (q) => q[8] - a),
            (q) => b - q[8],
          ),
          (q) => q[9],
        );
        if (L.length < 3) continue;
        const s = G.pos.length / 3;
        for (const q of L) {
          const n = V.norm(q.slice(3, 6));
          G.pos.push(...V.add(q.slice(0, 3), n, gap));
          G.nor.push(...n);
          G.uv.push(q[6], q[7]);
          G.col.push(1, 1, 1);
        }
        for (let k = 2; k < L.length; k++) G.idx.push(s, s + k - 1, s + k);
      }
    }
  return G;
}
export const VEIL = () => {
  const h = (ids, a, b) => hug(ids, W, hd, a, b),
    H = Math.SQRT1_2,
    f = (ids, a, b) => hug(ids, [0, 0, 0], [0, -H, H], a * H, b * H);
  // the belly: from one distance off the midline to another, at a depth under the skin
  const wall = (rows, dep) => {
    const at = (x, y) => {
        const c = cast([x / 1000, y / 1000, 0], [0, 0, 1], body);
        return V.add(c, grad(body, ...c), -dep);
      },
      k = [0, 0.34, 0.67, 1];
    return merge(
      [0, 1, 2].map((i) =>
        belly(...[k[i], k[i + 1]].map((q) => rows.map(([y, a, b]) => at(a + (b - a) * q, y))), 0.0007, 1),
      ),
    );
  };
  const pal = (f, j, t, o) => {
    const d = V.norm(V.sub(f[j + 1], f[j]));
    return V.add(V.mix(f[j], f[j + 1], t), V.norm(V.add(hn, d, -V.dot(hn, d))), o);
  };
  return {
    apRect: () =>
      wall(
        [
          [1255, 3, 60],
          [1200, 3, 60],
          [1130, 3, 60],
          [1060, 3, 58],
          [1010, 3, 57],
          [970, 3, 52],
          [935, 3, 40],
          [912, 3, 20],
        ],
        0.003,
      ),
    apRectP: () =>
      wall(
        [
          [1255, 3, 59],
          [1200, 3, 59],
          [1130, 3, 59],
          [1070, 3, 58],
          [1025, 3, 56],
        ],
        0.0135,
      ),
    apObE: () =>
      wall(
        [
          [1250, 60, 76],
          [1190, 60, 90],
          [1120, 60, 98],
          [1060, 58, 104],
          [1015, 57, 104],
          [975, 53, 80],
          [935, 41, 46],
        ],
        0.0028,
      ),
    apObI: () =>
      wall(
        [
          [1180, 60, 92],
          [1140, 60, 80],
          [1090, 59, 72],
          [1040, 58, 74],
          [1000, 56, 78],
        ],
        0.009,
      ),
    apTrA: () =>
      wall(
        [
          [1190, 60, 90],
          [1140, 60, 80],
          [1090, 59, 74],
          [1040, 58, 72],
          [995, 56, 80],
        ],
        0.0125,
      ),
    shBiceps: () =>
      pipe(
        [
          [0.187, 1.366, 0.013],
          [0.189, 1.392, 0.011],
          [0.19, 1.418, 0.009],
        ],
        [0, 0, 1],
        0.0052,
        0.0046,
      ),
    shWristA: () => merge([h(['apl'], -35, 18), h(['epb'], -35, 24)]),
    shWristB: () => merge([h(['ecr'], -32, 22), h(['ecrb'], -32, 20)]),
    shWristC: () => h(['epl'], -30, 32),
    shWristD: () => merge([h(['extDig'], -28, 28), h(['extIndicis'], -28, 28)]),
    shWristE: () => h(['edm'], -32, 38),
    shWristF: () => h(['ecu'], -34, 16),
    shFlexH: () => h(['fds', 'fdp'], -38, 34),
    shFPL: () =>
      merge([
        h(['fpl'], -30, 54),
        pipe(
          [
            pal(THUMB, 1, 0.05, 0.0085),
            pal(THUMB, 1, 0.6, 0.0075),
            pal(THUMB, 2, 0.0, 0.0075),
            pal(THUMB, 2, 0.45, 0.006),
          ],
          hn,
          0.0042,
          0.0034,
        ),
      ]),
    shDigH: () =>
      merge(
        FING.map((f) =>
          pipe(
            [
              V.add(pal(f, 0, 0, 0.007), V.norm(V.sub(f[1], f[0])), -0.012),
              pal(f, 0, 0.2, 0.0066),
              pal(f, 0, 0.8, 0.0062),
              pal(f, 1, 0.2, 0.006),
              pal(f, 1, 0.8, 0.0054),
              pal(f, 2, 0.2, 0.005),
            ],
            hn,
            0.004,
            0.0032,
            22,
          ),
        ),
      ),
    shTibAnt: () => f(['tibAnt'], -105, -20),
    shEHL: () => f(['ehl'], -75, 40),
    shEDL: () => f(['edl', 'fibTert'], -80, 15),
    shTibPost: () => f(['tibPost'], -145, -25),
    shFDL: () => f(['fdl'], -140, -30),
    shFHL: () => f(['fhl'], -145, -25),
    shFib: () => f(['fibularis', 'fibBrev'], -155, -62),
    shDigF: () =>
      merge(
        TOE.map((t, i) => {
          const g = i ? 0 : 0.0025;
          return pipe(
            [
              [t[0], t[2] - 0.0065 - g, t[1] - 0.012],
              [t[0], t[2] - 0.0055 - g, t[1] + 0.004],
              [t[3], t[5] - 0.002 - g, t[4]],
              [t[6] * 0.5 + t[3] * 0.5, t[5] - 0.0015 - g, (t[4] + t[7]) / 2],
            ],
            [0, 1, 0],
            0.0036 + g * 0.5,
            0.0026,
            14,
          );
        }),
      ),
  };
};
/** Joint lips: a ring that hugs the round joint head. h head, R radius, n where the socket opens, a half angles, gap left open (degrees), w thickness. With a bone given, the ring follows the edge of its socket. */
function lip(h, R, n, up, a, from, to, w, bone) {
  n = V.norm(n);
  const u = V.norm(V.add(up, n, -V.dot(up, n))),
    v = V.cross(n, u),
    P = [],
    C = [];
  for (let i = 0; i <= 28; i++) {
    const t = rad(from + ((to - from) * i) / 28),
      k = V.norm(
        V.add(
          u.map((q) => q * Math.cos(t)),
          v,
          Math.sin(t),
        ),
      ),
      at = (c) => V.add(V.add(h, n, R * Math.cos(c)), k, R * Math.sin(c));
    let c = rad(a[0] * Math.cos(t) ** 2 + a[1] * Math.sin(t) ** 2);
    if (bone) for (c = rad(35); c < (a[0] * Math.PI) / 180 && bone.d(...at(c)) > 0.0012;) c += 0.02;
    C.push([k, c]);
  }
  for (const [i, [k]] of C.entries()) {
    let c = 0,
      q = 0;
    for (let j = -3; j <= 3; j++)
      if (C[i + j]) {
        c += C[i + j][1];
        q++;
      }
    c /= q;
    P.push(V.add(V.add(h, n, R * Math.cos(c)), k, R * Math.sin(c)));
  }
  return pipe(P, n, w, w * 0.8, 56, 9);
}
/* Soft pads and lips: [id, kind, geometry] */
export const PADS = [
  [
    'lbGlen',
    'lig',
    () => lip([0.17, 1.426, -0.016], 0.0245, [-0.02, -0.008, -0.024], [0, 1, 0], [48, 36], 0, 364, 0.0024),
  ],
  [
    'lbAcet',
    'lig',
    () =>
      lip(
        [0.092, 0.936, 0.002],
        0.0262,
        [0.75, -0.45, 0.38],
        [0, 1, 0],
        [88, 88],
        -150,
        150,
        0.0026,
        BONES.find((b) => b[0] === 'coxae')[3](),
      ),
  ],
  ['tmjDisc', 'lig', () => B(0.002, (s) => s.ell([0.0545, 1.6672, 0.0015], [0.0088, 0.0017, 0.0066])), 0.0009],
  [
    'buSubacr',
    'bursa',
    () =>
      B(0.006, (s) =>
        s
          .ell([0.182, 1.4555, -0.014], [0.019, 0.0036, 0.017])
          .ell([0.1955, 1.447, -0.013], [0.012, 0.0034, 0.015], 0.006, false, -0.75),
      ),
  ],
  ['buOlec', 'bursa', () => B(0.003, (s) => s.ell([0.2725, 1.137, -0.0565], [0.0085, 0.0135, 0.0034]))],
  [
    'buIliopec',
    'bursa',
    () => B(0.003, (s) => s.ell([0.088, 0.944, 0.0285], [0.011, 0.017, 0.0032], 0.003, false, 0, -0.25)),
  ],
  ['buTroch', 'bursa', () => B(0.003, (s) => s.ell([0.1585, 0.908, -0.012], [0.0032, 0.021, 0.014]))],
  [
    'buIsch',
    'bursa',
    () => B(0.003, (s) => s.ell([0.066, 0.86, -0.0455], [0.013, 0.011, 0.0035], 0.003, false, 0, -0.3)),
  ],
  ['buSuprapat', 'bursa', () => B(0.004, (s) => s.ell([0.103, 0.56, 0.0195], [0.016, 0.022, 0.0036]))],
  ['buPrepat', 'bursa', () => B(0.003, (s) => s.ell([0.1, 0.516, 0.0425], [0.0145, 0.0165, 0.0028]))],
  ['buInfrapat', 'bursa', () => B(0.003, (s) => s.ell([0.1, 0.468, 0.03], [0.0095, 0.0085, 0.003]))],
  ['buAns', 'bursa', () => B(0.003, (s) => s.ell([0.078, 0.448, 0.008], [0.0032, 0.015, 0.0095]))],
  ['buCalc', 'bursa', () => B(0.003, (s) => s.ell([0.1, 0.056, -0.07], [0.0085, 0.0085, 0.0034]))],
];
/** The surface of a bone within r of a point, lifted a little: a coloured patch that marks a bone point. */
/** Part of a surface where f(point, normal) is above 0, cut cleanly along the edge. */
function where(g, f) {
  const o = { pos: [], nor: [], col: [], idx: [] },
    n = g.pos.length / 3,
    P = (i) => g.pos.slice(i * 3, i * 3 + 3),
    N = (i) => g.nor.slice(i * 3, i * 3 + 3),
    v = new Float64Array(n),
    map = new Map();
  for (let i = 0; i < n; i++) v[i] = f(P(i), N(i));
  const put = (k, p, q) => {
    if (!map.has(k)) {
      map.set(k, o.pos.length / 3);
      o.pos.push(...p);
      o.nor.push(...q);
    }
    return map.get(k);
  };
  for (let t = 0; t < g.idx.length; t += 3) {
    const T = g.idx.slice(t, t + 3),
      L = [];
    if (T.every((i) => v[i] <= 0)) continue;
    for (let a = 0; a < 3; a++) {
      const i = T[a],
        j = T[(a + 1) % 3];
      if (v[i] > 0) L.push(put(i, P(i), N(i)));
      if (v[i] > 0 !== v[j] > 0) {
        const [l, h] = i < j ? [i, j] : [j, i],
          w = v[l] / (v[l] - v[h]);
        L.push(put(l * 1e6 + h, V.mix(P(l), P(h), w), V.norm(V.mix(N(l), N(h), w))));
      }
    }
    for (let k = 2; k < L.length; k++) o.idx.push(L[0], L[k - 1], L[k]);
  }
  return o;
}
/** Joint cartilage is the bone's own surface where it faces its partner, a little thicker; capsules are sleeves around both ends. */
export function joints() {
  const sh = {},
    S = (id) => (sh[id] ??= BONES.find((b) => b[0] === id)[3]()),
    min = Math.min,
    sub = V.sub,
    dot = V.dot,
    H = [0.17, 1.426, -0.016],
    GL = [0.152, 1.419, -0.038],
    X = [0.092, 0.936, 0.002],
    NK = V.norm([0.4, -0.38, -0.06]);
  const bone = (ids) => {
    const G = { pos: [], nor: [], col: [], idx: [] };
    for (const m of structs)
      if (ids.includes(m.userData.id) && m.userData.layer === 'bone' && m.userData.side === 'l') {
        const { position: P, normal: N } = m.geometry.attributes,
          s = G.pos.length / 3;
        for (const v of P.array) G.pos.push(v);
        for (const v of N.array) G.nor.push(v);
        for (const i of m.geometry.index.array) G.idx.push(i + s);
      }
    return G;
  };
  const cap = (ids, f, th = 0.0014) => {
    const g = where(bone(ids), f);
    for (let i = 0; i < g.pos.length; i += 3) {
      const p = g.pos.slice(i, i + 3),
        n = g.nor.slice(i, i + 3),
        q = V.add(p, n, 0.0003 + th * clamp(f(p, n) / 0.0025, 0, 1));
      g.pos[i] = q[0];
      g.pos[i + 1] = q[1];
      g.pos[i + 2] = q[2];
    }
    return g;
  };
  /** Distance to the nearest of some bones, and how squarely the surface faces it. */
  const face = (ids, D, k = 0.1) => {
    const f = (...p) => min(...ids.map((i) => S(i).d(...p)));
    return (p, n) => min(D - f(...p), (-dot(grad(f, ...p), n) - k) * 0.02);
  };
  const ball = (c, R, d, k) => (p) => {
    const q = sub(p, c),
      l = V.len(q);
    return min(R - l, (dot(q, d) / l - k) * 0.02);
  };
  const sleeve = (f, [lo, hi], h, keep) => {
    const g = where(polygonize(f, [lo, hi], h), keep);
    for (let i = 0; i < g.pos.length; i += 3) {
      let p = g.pos.slice(i, i + 3);
      const d = body(...p) + 0.0024;
      if (d > 0) {
        p = V.add(p, grad(body, ...p), -d);
        g.pos[i] = p[0];
        g.pos[i + 1] = p[1];
        g.pos[i + 2] = p[2];
      }
    }
    return g;
  };
  const wrap =
    (ids, k, o) =>
    (...p) =>
      ids.map((i) => S(i).d(...p)).reduce((a, b) => smin(a, b, k)) - o;
  const shA = V.norm(sub(H, GL)),
    out = V.norm([0.62, -0.76, 0.02]),
    hc = B(0.012, (s) =>
      s
        .cap(GL, 0.0215, H, 0.0272)
        .cap(H, 0.026, V.add(H, out, 0.012), 0.0215)
        .cap([0.158, 1.406, -0.026], 0.016, [0.176, 1.399, -0.016], 0.013),
    ),
    hp_ = B(0.012, (s) =>
      s.cap(X, 0.0312, V.add(X, NK, 0.016), 0.0285).cap(V.add(X, NK, 0.016), 0.0285, V.add(X, NK, 0.047), 0.0215),
    );
  return {
    caHum: () => cap(['humerus'], ball(H, 0.0272, V.norm([-0.74, 0.42, -0.42]), 0.12)),
    caGlen: () =>
      cap(['scapula'], (p, n) => {
        const q = sub(H, p),
          l = V.len(q);
        return min(0.0335 - l, (dot(q, n) / l - 0.45) * 0.02, 0.0195 - V.len(sub(p, GL)));
      }),
    // The height limit keeps it inside the joint capsule, below the hollow for the tip of the elbow
    caElbH: () => cap(['humerus'], (p, n) => min(face(['ulna', 'radius'], 0.0125, -0.35)(p, n), 1.145 - p[1])),
    caElbU: () => cap(['ulna'], face(['humerus'], 0.0055, 0.25)),
    caElbR: () => cap(['radius'], face(['humerus'], 0.011, 0.2)),
    caWrR: () => cap(['radius'], face(['scaphoideum', 'lunatum'], 0.01, 0.35)),
    caWrC: () =>
      cap(['scaphoideum', 'lunatum', 'triquetrum'], (p, n) =>
        min(0.016 - S('radius').d(...p) * 0.8, (-dot(n, hd) - 0.25) * 0.02),
      ),
    caHipF: () =>
      cap(
        ['femur'],
        ball(
          X,
          0.0262,
          NK.map((v) => -v),
          -0.3,
        ),
      ),
    caHipA: () =>
      cap(['coxae'], (p, n) => {
        const q = sub(X, p),
          l = V.len(q);
        return min(0.0305 - l, (dot(q, n) / l - 0.55) * 0.02, (0.8 - dot(q, V.norm([0.62, 0.76, -0.1])) / l) * 0.02);
      }),
    caKnF: () =>
      cap(['femur'], (p, n) => {
        const low = min(0.511 - p[1] + Math.min(0.016, Math.max(0, -0.01 - p[2]) * 1.1), (0.25 - n[1]) * 0.02),
          groove = min(0.534 - p[1], p[2] - 0.004, (n[2] - 0.25) * 0.02),
          notch = Math.max(Math.abs(p[0] - 0.1005) - 0.0065, p[2] + 0.004);
        return min(Math.max(low, groove), notch);
      }),
    caKnT: () =>
      cap(['tibia'], (p, n) => min(p[1] - 0.474, (n[1] - 0.5) * 0.02, Math.max(Math.abs(p[0] - 0.1) - 0.0045, -0.03))),
    caPat: () => cap(['patella'], (p, n) => min((-n[2] - 0.3) * 0.02, p[1] - 0.5075)),
    caAnkT: () => cap(['tibia', 'fibula'], face(['talus'], 0.0085, 0.15)),
    caAnkA: () => cap(['talus'], (p, n) => min(face(['tibia', 'fibula'], 0.011, 0.05)(p, n), 0.016 - p[2] * 1)),
    jcShould: () =>
      sleeve(
        (...p) => hc.d(...p),
        [
          [0.118, 1.372, -0.076],
          [0.215, 1.468, 0.028],
        ],
        0.0026,
        (p) => min(dot(sub(p, GL), shA) + 0.001, 0.0175 - dot(sub(p, H), out)),
      ),
    jcHip: () =>
      sleeve(
        (...p) => hp_.d(...p),
        [
          [0.045, 0.86, -0.045],
          [0.165, 0.985, 0.05],
        ],
        0.0028,
        (p) => min(dot(sub(p, X), NK) + 0.001, 0.044 - dot(sub(p, X), NK)),
      ),
    jcElb: () =>
      sleeve(
        wrap(['humerus', 'ulna', 'radius'], 0.012, 0.0032),
        [
          [0.225, 1.075, -0.075],
          [0.33, 1.18, 0.012],
        ],
        0.0026,
        (p) => min(1.149 - p[1], p[1] - 1.104),
      ),
    jcWrist: () =>
      sleeve(
        wrap(['radius', 'ulna', 'scaphoideum', 'lunatum', 'triquetrum'], 0.01, 0.003),
        [
          [0.3, 0.84, -0.03],
          [0.4, 0.92, 0.055],
        ],
        0.0024,
        (p) => {
          const t = dot(sub(p, W), hd);
          return min(t + 0.013, 0.0155 - t);
        },
      ),
    jcKnee: () =>
      sleeve(
        wrap(['femur', 'tibia', 'patella'], 0.02, 0.004),
        [
          [0.05, 0.45, -0.055],
          [0.15, 0.575, 0.055],
        ],
        0.003,
        (p) =>
          min(
            p[1] - 0.467,
            0.1275 - p[0] + Math.max(0, p[1] - 0.474) * 4,
            0.545 + 0.022 * step(0, 0.02, p[2]) - p[1],
            S('patella').d(...p) - 0.0052,
          ),
      ),
    jcAnk: () =>
      sleeve(
        wrap(['tibia', 'fibula', 'talus'], 0.012, 0.0034),
        [
          [0.055, 0.045, -0.055],
          [0.15, 0.14, 0.035],
        ],
        0.0024,
        (p) => min(p[1] - 0.0775 + 0.1 * Math.max(0, p[2] - 0.005), 0.103 - p[1], 0.1215 - p[0]),
      ),
  };
}
/** The wrapping sheets lie just under the skin: its left half, moved inwards and cut into regions. */
export function wrapSkin() {
  const G = { pos: [], nor: [], col: [], idx: [] };
  for (const m of structs)
    if (m.userData.layer === 'skin' && m.userData.side === 'l') {
      const { position: P, normal: N } = m.geometry.attributes,
        s = G.pos.length / 3;
      for (let i = 0; i < P.count; i++) {
        const n = [N.getX(i), N.getY(i), N.getZ(i)],
          p = [P.getX(i), P.getY(i), P.getZ(i)];
        G.pos.push(...V.add(p, n, -0.0022 * thick(...p)));
        G.nor.push(...n);
      }
      for (const i of m.geometry.index.array) G.idx.push(i + s);
    }
  const on = (A, B) => {
      const d = V.sub(B, A),
        l = V.dot(d, d);
      return (p) => V.dot(V.sub(p, A), d) / l;
    },
    ta = on(S, E),
    tb = on(E, W),
    arm_ = (p) => Math.min(torsoD(...p), p[1] < 1.08 ? legD(...p) : 9) - armD(...p),
    low = (p) => (p[0] > 0.24 && p[1] < 1.08 ? 1 : arm_(p)),
    min = Math.min,
    // the shoulder sheet reaches lower on the outside than in the armpit
    cap = (p) => {
      const t = ta(p),
        c = V.mix(S, E, clamp(t, 0, 1));
      return 0.3 + 0.2 * clamp((p[0] - c[0]) / 0.045, -1, 1) - t;
    },
    groin = (p) => 0.905 + (p[0] - 0.02) * 0.78 - p[1],
    side = (p) => p[2] + 0.022,
    bk = (p) => 0.838 - p[1],
    crest = (p) => 1.03 - 0.35 * Math.max(0, 0.09 - p[0]) - p[1],
    chest = (p) => p[1] - 1.235 - 0.25 * Math.max(0, p[0] - 0.06),
    clav = (p) => 1.462 + 0.12 * p[0] - p[1],
    jaw = (p) => 1.588 - 0.32 * (p[2] - 0.06) - p[1],
    nape = (p) => -0.03 - p[2];
  const cut = (...F) => where(G, (p, n) => min(...F.map((f) => f(p, n))));
  return {
    faTemp: () =>
      cut(
        (p) => 0.04 - Math.hypot(p[1] - 1.722, (p[2] - 0.012) * 0.9),
        (p) => p[0] - 0.03,
      ),
    faCerv: () =>
      cut(
        (p) => -clav(p),
        jaw,
        (p) => -nape(p),
        (p) => -arm_(p) - 0.01,
        (p) => 0.26 - p[0],
      ),
    faNuch: () =>
      cut(
        (p) => p[1] - 1.465,
        (p) => 1.64 - p[1],
        nape,
        (p) => -arm_(p) - 0.01,
        (p) => 0.26 - p[0],
      ),
    faPec: () =>
      cut(
        chest,
        clav,
        (p) => p[2] - 0.0,
        (p) => -arm_(p) - 0.01,
        (p) => 0.26 - p[0],
      ),
    faAbd: () =>
      cut(
        (p) => -chest(p),
        (p) => -groin(p),
        (p) => p[2] + 0.03,
        (p) => p[1] - 0.9,
        (p) => -low(p),
      ),
    faDelt: () =>
      cut(
        (p) => arm_(p) + 0.01,
        cap,
        (p) => p[1] - 1.2,
      ),
    faBrach: () =>
      cut(
        low,
        (p) => -cap(p),
        (p) => 1 - ta(p),
      ),
    faAnteb: () =>
      cut(
        tb,
        (p) => ta(p) - 1,
        (p) => 0.97 - tb(p),
        (p) => p[0] - 0.24,
      ),
    faDMan: () =>
      cut(
        (p) => V.dot(V.sub(p, W), hd) - 0.008,
        (p) => 0.092 - V.dot(V.sub(p, W), hd),
        (p, n) => -V.dot(n, hn) - 0.15,
        (p) => p[0] - 0.28,
      ),
    faGlut: () =>
      cut(
        (p) => -side(p),
        crest,
        (p) => -bk(p),
        (p) => -low(p),
      ),
    faLata: () =>
      merge([
        cut(
          side,
          groin,
          (p) => p[1] - 0.478,
          (p) => 1.02 - p[1],
          (p) => -low(p),
        ),
        cut(
          (p) => -side(p),
          bk,
          (p) => p[1] - 0.478,
          (p) => -low(p),
        ),
      ]),
    faCrur: () =>
      cut(
        (p) => 0.478 - p[1],
        (p) => p[1] - 0.108,
      ),
    faDPed: () =>
      cut(
        (p) => 0.108 - p[1],
        (p, n) => (n[1] - 0.12) * 0.05,
        (p) => 0.118 - p[2],
        (p) => p[2] + 0.02,
      ),
  };
}
/** Walls between muscle groups: from a line on the bone to the wrapping sheet, and the deep sheets. */
export function walls() {
  const line = (pts, q, r = 0, d = [0, 0, 0]) => pts.map((t) => V.add(crom(q, t), d, r)),
    sk = (ch, ts, a) =>
      ts.map((t, i) => {
        const p = ch(t, Array.isArray(a) ? a[i] : a);
        return V.add(p, grad(body, ...p), -0.0026 * thick(...p));
      }),
    R = (a, b, n = 9) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
  const near = (q, P, r) =>
      P.map((p) => {
        let b = null,
          bd = 9;
        for (let i = 0; i <= 60; i++) {
          const c = crom(q, i / 60),
            d = V.len(V.sub(c, p));
          if (d < bd) {
            bd = d;
            b = c;
          }
        }
        return V.add(b, V.norm(V.sub(p, b)), r);
      }),
    wall = (q, P, r) => belly(near(q, P, r), P, 0.0007, 1, 20, 8);
  const hum = [
      [0.196, 1.375, -0.014],
      [0.232, 1.265, -0.018],
      [0.268, 1.155, -0.026],
    ],
    fem = [
      [0.137, 0.885, -0.006],
      [0.128, 0.76, -0.004],
      [0.112, 0.62, -0.005],
      [0.101, 0.532, -0.01],
    ],
    fib = [
      [0.132, 0.452, -0.022],
      [0.13, 0.3, -0.02],
      [0.124, 0.13, -0.02],
    ],
    tib = [
      [0.09, 0.44, -0.01],
      [0.086, 0.3, -0.006],
      [0.088, 0.15, -0.01],
    ];
  return {
    siBrLat: () => wall(hum, sk(AR, R(0.42, 0.97), 95), 0.01),
    siBrMed: () => wall(hum, sk(AR, R(0.35, 0.97), -95), 0.01),
    siFemLat: () => wall(fem, sk(L_, R(0.18, 0.93), 118), 0.011),
    siFemMed: () => wall(fem, sk(L_, R(0.3, 0.93), -75), 0.011),
    siCrAnt: () => wall(fib, sk(C_, R(0.1, 0.84), 68), 0.005),
    siCrPost: () => wall(fib, sk(C_, R(0.1, 0.84), 118), 0.005),
    fdCrur: () => {
      const T = R(0.08, 0.84),
        a = T.map((t) => crom(tib, (t - 0.08) / 0.76)),
        b = T.map((t) => crom(fib, t / 0.84)),
        m = a.map((p, i) => V.add(V.mix(p, b[i], 0.5), [0, 0, -1], 0.014));
      return merge([belly(a, m, 0.0007, 1, 20, 6), belly(m, b, 0.0007, 1, 20, 6)]);
    },
    fdPretr: () => {
      const at = (x) =>
        [1.553, 1.535, 1.515, 1.495, 1.478, 1.462].map((y) => {
          const p = F(x, y, G.torso);
          return V.add(p, grad(G.torso, ...p), -0.0105);
        });
      return merge([belly(at(0.0002), at(0.013), 0.0006, 1, 14, 6), belly(at(0.013), at(0.028), 0.0006, 1, 14, 6)]);
    },
    fdPrev: () => {
      const at = (x, o) =>
        ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'T1', 'T2', 'T3'].map((l) => point(`v:${l} ${x} 0 ${o}`));
      return merge([belly(at(0, 16), at(12, 16), 0.0006, 1, 18, 6), belly(at(12, 16), at(24, 4), 0.0006, 1, 18, 6)]);
    },
  };
}
export function patchOn(bone, at, r) {
  const m = structs.find((m) => m.userData.id === bone && m.userData.side !== 'r'),
    { position: P, normal: N } = m.geometry.attributes,
    I = m.geometry.index.array,
    G = { pos: [], nor: [], col: [], idx: [] },
    get = (a, i) => [a.getX(i), a.getY(i), a.getZ(i)];
  let b = 0,
    bd = 9;
  for (let i = 0; i < P.count; i++) {
    const d = V.len(V.sub(get(P, i), at));
    if (d < bd) {
      bd = d;
      b = i;
    }
  }
  const c = get(P, b),
    n = get(N, b),
    near = (a, i) => r - V.len(V.sub(get(P, i), c));
  for (let i = 0; i < I.length; i += 3) {
    const T = [I[i], I[i + 1], I[i + 2]];
    if (!T.some((j) => near(P, j) > 0) || T.some((j) => V.dot(get(N, j), n) < -0.15)) continue;
    const L = T.map((j) => [...get(P, j), ...get(N, j), near(P, j)]),
      R = [];
    L.forEach((p, k) => {
      const q = L[(k + 1) % 3];
      if (p[6] >= 0) R.push(p);
      if (p[6] >= 0 !== q[6] >= 0) {
        const t = p[6] / (p[6] - q[6]);
        R.push(p.map((v, j) => v + (q[j] - v) * t));
      }
    });
    if (R.length < 3) continue;
    const s = G.pos.length / 3;
    for (const q of R) {
      const u = V.norm(q.slice(3, 6));
      G.pos.push(...V.add(q.slice(0, 3), u, 0.0007));
      G.nor.push(...u);
      G.col.push(1, 1, 1);
    }
    for (let k = 2; k < R.length; k++) G.idx.push(s, s + k - 1, s + k);
  }
  return G;
}
export const SHEETS = [
  [
    'obliquusInt',
    2,
    () =>
      patch(
        [
          [T(125, 1.055), T(112, 1.115), T(88, 1.178)],
          [T(100, 1.04), T(80, 1.095), T(50, 1.17)],
          [T(80, 1.025), T(62, 1.065), T(38, 1.1)],
          [T(62, 1.005), T(48, 1.015), T(34, 1.025)],
        ],
        { g: 'trunk', gap: 0.0105, h: 0.004, nu: 20, nv: 22, ten: [0.06, 0.2] },
      ),
  ],
  [
    'transvAbd',
    3,
    () =>
      patch(
        [
          [T(128, 1.165), T(85, 1.18), T(48, 1.185)],
          [T(130, 1.115), T(85, 1.115), T(42, 1.115)],
          [T(120, 1.07), T(80, 1.06), T(38, 1.05)],
          [T(75, 1.015), T(55, 1.0), T(34, 0.985)],
        ],
        { g: 'trunk', gap: 0.0135, h: 0.004, nu: 20, nv: 26, ten: [0.12, 0.2] },
      ),
  ],
];
