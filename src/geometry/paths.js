import { V, clamp } from './math.js';
import { grad, merge } from './shape.js';
import { FING, THUMB, TOE, body, hn, ht } from './body.js';
import { G } from './figure.js';
import { AN, C_, F, HIP, KN, LA, cast, crom } from './muscles.js';
import { carts, ribs, vy } from './skeleton.js';
import { point } from './attachments.js';
import { loft, pipe } from './sheets.js';

function nervePts(t) {
  const k = t[1] === ':' ? t[0] : '',
    n = (k ? t.slice(2) : t).split(' ').map(Number),
    mm = (q) => q / 1000,
    at = (c, d, e) => [V.add(c, d, -e / 1000)];
  if (k === 'b') return at(cast([mm(n[0]), mm(n[1]), 0], [0, 0, -1], body), [0, 0, -1], n[2]);
  if (k === 'q') return at(cast([0, mm(n[0]), mm(n[1])], [1, 0, 0], G.torso), [1, 0, 0], n[2]);
  if (k === 'l' || k === 'c') {
    const [A, B, f] = k === 'l' ? [HIP, KN, LA] : [KN, AN, C_],
      o = V.mix(A, B, mm(n[0])),
      c = f(mm(n[0]), n[1]);
    return at(c, V.norm(V.sub(c, o)), n[2]);
  }
  if (k === 'g') {
    const [i, sd] = t.slice(2).split(' '),
      f = i === 'T' ? THUMB : FING[i],
      o = i === 'T' ? 1 : 0,
      P = (j, q, w = 1) => {
        const d = V.norm(V.sub(f[j + 1], f[j])),
          x = V.norm(V.cross(d, hn));
        return V.add(
          V.add(V.mix(f[j], f[j + 1], q), V.norm(V.add(hn, d, -V.dot(hn, d))), 0.005),
          x,
          0.0048 * w * sd * (V.dot(x, ht) < 0 ? -1 : 1),
        );
      };
    return i === 'T'
      ? [P(o, 0), P(o, 0.8), P(o + 1, 0.7, 0.7)]
      : [P(0, -0.18, 1.8), P(0, 0.15), P(0, 0.85), P(1, 0.5), P(2, 0.7, 0.7)];
  }
  if (k === 't') {
    const q = TOE[n[0]],
      g = n[0] ? 0 : 0.003,
      x = n[1] * (n[0] ? 0.0048 : 0.0075);
    return [
      [q[0] + x * 1.5, q[2] - 0.005 - g, q[1] - 0.012],
      [q[0] + x, q[2] - 0.007 - g, q[1] + 0.012],
      [q[3] + x, q[5] - 0.0045 - g, q[4]],
      [q[6] + x * 0.6, q[5] - 0.0045 - g, q[7] - 0.006],
    ];
  }
  return [point(t)];
}
/** One vessel with its branches: round, and closed at the ends. */
export function vessel(txt) {
  let w = 0.002;
  return merge(
    txt
      .replace(/^u/, '')
      .split('/')
      .map((b) => {
        const P = [];
        for (const t of b.split('>')) {
          const m = t.match(/^([\d.]+)@(.*)/);
          if (m) w = +m[1] / 1000;
          P.push(...nervePts(m ? m[2] : t));
        }
        const L = P.reduce((a, p, i) => (i ? a + V.len(V.sub(p, P[i - 1])) : 0), 0),
          n = clamp(Math.max(Math.round(L / 0.007), (P.length - 1) * 5), 8, 130),
          q = V.norm(V.sub(P[P.length - 1], P[0])),
          o = Math.abs(q[2]) > 0.85 ? [0, 1, 0] : [0.2, 0, 1],
          Q = Array.from({ length: n + 1 }, (_, i) => {
            let p = crom(P, i / n);
            for (let k = 0; k < 6; k++) {
              const d = body(...p) + w + 0.0011;
              if (d <= 0) break;
              p = V.add(p, grad(body, ...p), -d);
            }
            return p;
          });
        const R = Q.map((c, j) => {
            const q = V.norm(V.sub(Q[Math.min(n, j + 1)], Q[Math.max(0, j - 1)])),
              v = V.norm(V.add(o, q, -V.dot(o, q)));
            return { c, q, u: V.cross(q, v), v, a: w, b: w };
          }),
          end = (e, s) => ({ ...e, c: V.add(e.c, e.q, s * w * 0.6), a: w * 0.6, b: w * 0.6 });
        return loft([end(R[0], -1), ...R, end(R[n], 1)], w > 0.004 ? 14 : 8);
      }),
  );
}
/** One nerve with its branches. */
export function nerve(txt) {
  if (txt === 'RIBS')
    return merge(
      ribs.map((rb, i) => {
        const P = [],
          o = vy('T' + (i + 1));
        P.push([0.012, o.y - o.h * 0.4, o.z - 0.018]);
        for (const t of [0.13, 0.25, 0.4, 0.55, 0.7, 0.85, 0.98]) {
          const q = crom(rb, t);
          P.push([q[0] * 0.985, q[1] - 0.0065, (q[2] + 0.008) * 0.985 - 0.008]);
        }
        if (i < 6)
          for (const t of [0.45, 0.85]) {
            const q = crom(carts[i], t);
            P.push([q[0], q[1] - 0.008, q[2] - 0.004]);
          }
        else
          for (const [x, k] of [
            [i > 9 ? 0.085 : 0.066, 0.55],
            [0.018, 1],
          ]) {
            const y = V.mix([0, P[7][1], 0], [0, [1.215, 1.17, 1.125, 1.08, 1.035, 0.985][i - 6], 0], k)[1];
            if (x < P[7][0]) P.push(V.add(F(x, y), [0, 0, 1], -0.01));
          }
        return thread(P, 0.0014);
      }),
    );
  let w = 0.0015;
  return merge(
    txt
      .replace(/^m/, '')
      .split('/')
      .map((b) => {
        const P = [];
        for (const t of b.split('>')) {
          const m = t.match(/^([\d.]+)@(.*)/);
          if (m) w = +m[1] / 1000;
          P.push(...nervePts(m ? m[2] : t));
        }
        return thread(P, w);
      }),
  );
}
const thread = (P, w) => {
  const L = P.reduce((a, p, i) => (i ? a + V.len(V.sub(p, P[i - 1])) : 0), 0),
    n = clamp(Math.max(Math.round(L / 0.007), (P.length - 1) * 5), 8, 130),
    q = V.norm(V.sub(P[P.length - 1], P[0]));
  const Q = Array.from({ length: n + 1 }, (_, i) => {
    let p = crom(P, i / n);
    for (let k = 0; k < 4; k++) {
      const d = body(...p) + w + 0.0014;
      if (d <= 0) break;
      p = V.add(p, grad(body, ...p), -d);
    }
    return p;
  }); // never out of the skin
  return pipe(Q, Math.abs(q[2]) > 0.85 ? [0, 1, 0] : [0.2, 0, 1], w, w * 0.8, n, 7);
};
