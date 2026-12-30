import { state } from '../state.ts';
import { isCaps, isInner, isVein } from '../data/kinds.js';
import { MARKS } from '../data/marks.js';
import { FASC, JOINT } from '../data/small-parts.js';
import { V, hash, wave } from '../geometry/math.js';
import { Shape, clip, grad, merge, mirror, polygonize } from '../geometry/shape.js';
import { body, skinD } from '../geometry/body.js';
import { jointy, thick } from '../geometry/figure.js';
import { DEEP, DEEPM, MUSCLES, TEN, belly, rad, tuck } from '../geometry/muscles.js';
import { BONES, SPINE_TUCK, tube } from '../geometry/skeleton.js';
import { EXTRA, course, point, reachOut } from '../geometry/attachments.js';
import { diaphragm } from '../geometry/diaphragm.js';
import { NERVES } from '../data/nerves.js';
import { VESS } from '../data/vessels.js';
import { PADS, SHEETS, VEIL, VEILS, joints, patchOn, walls, wrapSkin } from '../geometry/sheets.js';
import { nerve, vessel } from '../geometry/paths.js';
import { SINGLE, skullBone } from '../geometry/skull.js';
import { $, addStruct, camera, renderer, view } from './view.js';
import { HOME, paint, skinCol } from './layers.js';

export async function build() {
  const jobs = [],
    tick = () => new Promise((r) => setTimeout(r));
  // skin: coarse for the body, finer for head, hands and feet; edges overlap slightly
  const inHead = (x, y, z) => y > 1.594,
    inHand = (x, y, z) => x > 0.25 && y < 0.889,
    inFoot = (x, y, z) => y < 0.119 && x < 0.22,
    arm = (x) => x > 0.25,
    foot = (x) => x <= 0.25;
  // the pieces meet exactly at these planes
  const trim = [
    (g) => clip(clip(clip(g, 1, -1, 1.578), 1, 1, 0.905, arm), 1, 1, 0.135, foot),
    (g) => clip(g, 1, 1, 1.578),
    (g) => clip(g, 1, -1, 0.905),
    (g) => clip(g, 1, -1, 0.135),
  ];
  const fine = [
    [[-0.006, 1.556, -0.125], [0.105, 1.812, 0.128], 0.0024],
    [[0.262, 0.66, -0.045], [0.445, 0.925, 0.105], 0.003],
    [[0.045, -0.004, -0.1], [0.185, 0.156, 0.2], 0.0036],
  ];
  const skinJob = (f, b, h, skip, fascia, part = 0) =>
    jobs.push(() => {
      const g = trim[part](clip(polygonize(f, b, h, skip), 0, 1, 0)),
        half = paint(g, fascia ? fascCol : skinCol),
        k = fascia ? ['muscle', 'fascia', 'fascia'] : ['skin', 'skin', null];
      if (fascia) {
        addStruct(...k, null, merge([half, mirror(half)]));
      } else {
        for (const m of [addStruct(...k, 'l', half), addStruct(...k, 'r', mirror(half))]) m.userData.part = part;
      }
    });
  const fascCol = (x, y, z) => {
    const j = jointy(x, y, z),
      n = 0.9 + 0.1 * wave(x * 2, y * 2, z * 2);
    return [0, 1, 2].map((c) => (DEEP[c] * (1 - j) + TEN[c] * 0.86 * j) * n);
  };
  const lvl = (x, y, z) => body(x, y, z) + 0.01 * thick(x, y, z);
  const big = [
    [-0.008, -0.005, -0.17],
    [0.46, 1.82, 0.17],
  ];
  skinJob(skinD, big, 0.0072, (x, y, z) => inHead(x, y, z) || inHand(x, y, z) || inFoot(x, y, z));
  fine.forEach(([a, b, h], i) => skinJob(skinD, [a, b], h, null, 0, i + 1));
  skinJob(lvl, big, 0.008, (x, y, z) => inHead(x, y, z) || inHand(x, y, z) || inFoot(x, y, z), 1);
  fine.forEach(([a, b, h], i) => skinJob(lvl, [a, b], h * 1.3, null, 1, i + 1));
  for (const [i, [id, fn, mid]] of MUSCLES.entries())
    jobs.push(() => {
      const g = reachOut(id, fn()),
        t = 0.94 + hash(i, 2, 3) * 0.16;
      for (let q = 0; q < g.col.length; q++) g.col[q] *= t;
      if (mid) addStruct('muscle', 'muscle', id, null, merge([g, mirror(g)]));
      else {
        const k = id === 'patLig' ? ['lig', 'lig'] : ['muscle', 'muscle'];
        addStruct(...k, id, 'l', g);
        addStruct(...k, id, 'r', mirror(g));
      }
    });
  const pair = (layer, kind, id, g) => [addStruct(layer, kind, id, 'l', g), addStruct(layer, kind, id, 'r', mirror(g))],
    deepen = (ms, d) => ms.forEach((m) => (m.userData.depth = d));
  for (const [id, A, B, th, d] of DEEPM)
    jobs.push(() => deepen(pair('muscle', 'muscle', id, reachOut(id, belly(A, B, th, 0, 24, 14))), d));
  for (const [id, d, fn] of SHEETS) jobs.push(() => deepen(pair('muscle', 'muscle', id, reachOut(id, fn())), d));
  jobs.push(() => {
    const g = diaphragm();
    deepen([addStruct('muscle', 'muscle', 'diaphragma', null, merge([g, mirror(g)]))], 0);
  });
  for (const [id, , , , txt] of NERVES)
    jobs.push(() => {
      const g = nerve(txt);
      for (const m of txt[0] === 'm'
        ? [addStruct('lig', 'nerve', id, null, merge([g, mirror(g)]))]
        : pair('lig', 'nerve', id, g))
        m.renderOrder = 24;
    });
  for (const [id, , , , , , , , , , txt] of VESS)
    jobs.push(() => {
      const k = isVein(id) ? 'vein' : 'art',
        [a, b] = txt.split('§');
      for (const m of a[0] === 'u'
        ? [addStruct('lig', k, id, null, vessel(a))]
        : [addStruct('lig', k, id, 'l', vessel(a)), addStruct('lig', k, id, 'r', mirror(vessel(b || a)))])
        m.renderOrder = 24;
    });
  const veils = () => {
    const Y = VEIL();
    for (const [id] of VEILS)
      jobs.push(() => {
        for (const m of pair('lig', 'veil', id, Y[id]())) m.renderOrder = 25;
      });
  };
  for (const [id, a, b, c, d, w, th, txt] of EXTRA) {
    jobs.push(() => {
      const lig = d === 'L',
        mid = lig ? txt[0] === 'm' : String(d).endsWith('m'),
        g = reachOut(id, course(txt, String(w), +th, lig, parseInt(d) === 1)),
        k = lig ? ['lig', 'lig'] : ['muscle', 'muscle'],
        ms = mid ? [addStruct(...k, id, null, merge([g, mirror(g)]))] : pair(...k, id, g);
      if (!lig) deepen(ms, parseInt(d));
    });
  }
  veils();
  let wraps;
  const fascias = () => {
    const tone = [
      [0.8, 0.76, 0.6],
      [0.62, 0.74, 0.82],
      [0.8, 0.68, 0.74],
    ];
    FASC.forEach((id, i) =>
      jobs.push(() => {
        wraps ??= { ...wrapSkin(), ...walls() };
        const g = wraps[id]();
        paint(g, () => (isInner(id) ? [0.42, 0.15, 0.85] : tone[i % 3]));
        for (const m of pair('lig', 'fasc', id, g)) m.renderOrder = isInner(id) ? 26 : 27;
      }),
    );
  };
  fascias();
  for (const [id, kind, fn, h = 0.0014] of PADS)
    jobs.push(() => {
      let g = fn();
      if (g instanceof Shape) {
        const s = g;
        g = polygonize((x, y, z) => s.d(x, y, z), s.box(), h);
        for (let i = 0; i < g.pos.length; i += 3) {
          let p = g.pos.slice(i, i + 3);
          const d = body(...p) + 0.0022;
          if (d > 0) {
            p = V.add(p, grad(body, ...p), -d);
            g.pos[i] = p[0];
            g.pos[i + 1] = p[1];
            g.pos[i + 2] = p[2];
          }
        }
        g.uv = g.pos.flatMap((_, i) => (i % 3 ? [] : [g.pos[i] * 30, g.pos[i + 1] * 30]));
      }
      paint(g, () => [0.62, 0.7, 0.72]);
      pair('lig', kind, id, g);
    });
  for (const [id, mid, h, fn, cart] of BONES)
    jobs.push(() => {
      let g = fn();
      if (g instanceof Shape) {
        const s = g,
          b = s.box();
        if (mid) b[0][0] = -h * 1.5;
        g = polygonize((x, y, z) => s.d(mid ? Math.abs(x) : x, y, z), b, h);
      }
      if (id === 'cranium') g = clip(g, 0, 1, 0);
      tuck(g, id === 'coccyx' || id === 'sacrum' ? 0.2 : /^[CTL]\d+$/.test(id) ? SPINE_TUCK : 1);
      paint(g, (x, y, z) => {
        const n = 0.93 + 0.09 * wave(x * 1.7, y * 1.7, z * 1.7) + 0.03 * hash(x, y, z);
        return (cart ? [0.5, 0.63, 0.66] : [0.8, 0.715, 0.555]).map((c) => c * n);
      });
      if (id === 'cranium') {
        const by = {},
          P = g.pos;
        for (let i = 0; i < g.idx.length; i += 3) {
          const t = [g.idx[i], g.idx[i + 1], g.idx[i + 2]],
            c = (k) => (P[t[0] * 3 + k] + P[t[1] * 3 + k] + P[t[2] * 3 + k]) / 3;
          (by[skullBone(c(0), c(1), c(2))] ??= []).push(...t);
        }
        Object.keys(by).forEach((k) => {
          const q = { pos: [], nor: [], idx: [], col: [] },
            map = new Map(),
            tone = {
              os_frontale: 1.02,
              os_parietale: 0.9,
              os_temporale: 1.0,
              os_occipitale: 0.97,
              os_sphenoidale: 0.8,
              os_zygomaticum: 0.88,
              maxilla: 0.97,
              os_nasale: 0.86,
              os_lacrimale: 0.76,
              os_ethmoidale: 0.9,
              os_palatinum: 0.84,
            }[k];
          for (const v of by[k]) {
            if (!map.has(v)) {
              map.set(v, q.pos.length / 3);
              for (let a = 0; a < 3; a++) {
                q.pos.push(P[v * 3 + a]);
                q.nor.push(g.nor[v * 3 + a]);
              }
            }
            q.idx.push(map.get(v));
          }
          if (k === 'os_temporale') {
            const e = tube(
                [
                  [0.044, 1.654, 0.003],
                  [0.045, 1.637, 0.004],
                  [0.046, 1.619, 0.005],
                ],
                0.0022,
                0.0022,
                8,
                8,
              ),
              n = q.pos.length / 3;
            q.pos.push(...e.pos);
            q.nor.push(...e.nor);
            q.idx.push(...e.idx.map((i) => i + n));
          }
          paint(q, (x, y, z) => {
            const n = 0.93 + 0.09 * wave(x * 1.7, y * 1.7, z * 1.7);
            return [0.8, 0.715, 0.555].map((c) => c * n * tone);
          });
          if (SINGLE.has(k)) addStruct('bone', 'bone', k, null, merge([q, mirror(q)]));
          else pair('bone', 'bone', k, q);
        });
        return;
      }
      if (cart) {
        const add = (u) => (u.userData.cart = true);
        if (mid) add(addStruct('bone', 'bone', id, null, merge([g, mirror(g)])));
        else pair('bone', 'bone', id, g).forEach(add);
        return;
      }
      if (mid) addStruct('bone', 'bone', id, null, merge([g, mirror(g)]));
      else pair('bone', 'bone', id, g);
    });
  let js;
  for (const id of JOINT)
    jobs.push(() => {
      js ??= joints();
      const g = js[id]();
      for (const m of pair('lig', isCaps(id) ? 'caps' : 'joint', id, g)) m.renderOrder = isCaps(id) ? 26 : 11;
    });
  for (const m of MARKS)
    jobs.push(() => {
      const at = point(m.at),
        g = patchOn(m.bone, at, m.r / 1000);
      if (at[0] === 0) addStruct('bone', 'mark', m.id, null, g);
      else pair('bone', 'mark', m.id, g);
    });
  let last = performance.now();
  for (const [i, j] of jobs.entries()) {
    j();
    if (performance.now() - last > 60) {
      $('loadb').style.width = ((i + 1) / jobs.length) * 100 + '%';
      await tick();
      last = performance.now();
    }
  }
}
export function fit() {
  const w = view.clientWidth,
    h = view.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  // free room above the head and below the feet, where the bar and the view buttons are
  const top = h < 420 ? 9 : 24,
    bar = $('deep').getBoundingClientRect(), // not there on low phones while the form is open
    low = bar.height ? Math.max(h < 420 ? 57 : 72, view.getBoundingClientRect().bottom - bar.top + 6) : top,
    px = 1.88 / Math.max(h - top - low, 120),
    k = Math.max(1, 0.96 / (px * w));
  HOME[2] = (px * k * h) / 2 / Math.tan(rad(15));
  HOME[1] = 0.905 - ((low - top) / 2) * px * k;
  state.dirty = true;
}
