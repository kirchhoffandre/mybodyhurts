import * as THREE from 'three';
import { state } from '../state.ts';
import { body } from '../geometry/body.js';
import { fromBody, thick } from '../geometry/figure.js';
import { rad } from '../geometry/muscles.js';
import { CARTL } from '../data/tendons.js';
import { op, structs } from './structs.js';
import { SKULL } from '../geometry/skull.js';
import { $, camera, ray, renderer, scene } from './view.js';
import { HOME, PRESET, absent, applyOpacity, setOps } from './layers.js';
import { glide } from './camera.js';
import { objs } from '../pins/store.js';
import { setHover } from './picking.js';

/* One plane takes away the part in front of it. Skin and the inside get a flat face from the stencil buffer;
   everything else is cut into outlines, triangle by triangle, and painted on two pictures lying in the plane. */
export const cut = { ax: '', pos: { x: 0.0015, y: 1.0, z: 0 }, flip: false },
  CUTR = { x: [-0.4, 0.4], y: [0.01, 1.8], z: [-0.15, 0.15] };
const AX = { x: [2, 1], y: [0, 2], z: [0, 1] },
  K_ = { x: 0, y: 1, z: 2 },
  BOX = [
    [-0.47, 0.47],
    [-0.012, 1.836],
    [-0.19, 0.215],
  ],
  CELL = { x: 0.0013, y: 0.0008, z: 0.0014 };
export let cutG = null,
  cutS = null,
  cutPlane = null;
/** Draw the scene; with a cut, the dots come last and stay whole. */
export function render(whole) {
  const on = !!cutS && !whole,
    G = on ? [...objs.values()].filter((o) => o.g.visible).map((o) => o.g) : [];
  if (cutG) cutG.visible = on;
  renderer.clippingPlanes = on ? [cutPlane] : [];
  for (const g of G) g.visible = false;
  renderer.render(scene, camera);
  if (!on) return cutBack();
  if (G.length) {
    const off = [...scene.children, ...state.pinGroup.children].filter(
      (o) => o !== state.pinGroup && !o.isLight && o.visible,
    );
    for (const o of off) o.visible = false;
    for (const g of G) g.visible = kept(g.position);
    renderer.clippingPlanes = [];
    renderer.autoClear = false;
    renderer.render(scene, camera);
    renderer.autoClear = true;
    for (const o of off) o.visible = true;
  }
  cutBack();
}
const cutBack = () => {
  if (cutG) cutG.visible = !!cutS;
  renderer.clippingPlanes = cutS ? [cutPlane] : [];
};
/** Which way is kept: the back, the right side or the lower part; turned round it is the other one. */
const keepSign = () => (cut.flip ? 1 : -1);
const cutAt = () => {
  const c = cut.pos[cut.ax];
  return cut.ax === 'x' && Math.abs(c) < 0.0015 ? 0.0015 : c;
};
export const kept = (p) => !cut.ax || (p.getComponent(K_[cut.ax]) - cutAt()) * keepSign() >= -1e-5;
/** Outlines of a mesh in the plane: lists of [u, v, normal u, normal v]. */
export function slice(m, k, c, byPlace) {
  const g = m.geometry,
    P = g.attributes.position.array,
    N = g.attributes.normal.array,
    I = g.index.array,
    n = g.attributes.position.count,
    [iu, iv] = AX[cut.ax],
    pts = new Map(),
    adj = new Map(),
    out = [];
  const cross = (a, b) => {
    if (a > b) {
      const t = a;
      a = b;
      b = t;
    }
    const w = (c - P[a * 3 + k]) / (P[b * 3 + k] - P[a * 3 + k]),
      f = (A, i) => A[a * 3 + i] + (A[b * 3 + i] - A[a * 3 + i]) * w,
      u = f(P, iu),
      v = f(P, iv),
      key = byPlace ? Math.round(u * 2e4) * 1e5 + Math.round(v * 2e4) : a * n + b;
    if (!pts.has(key)) {
      pts.set(key, [u, v, f(N, iu), f(N, iv), m]);
      adj.set(key, []);
    }
    return key;
  };
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t],
      b = I[t + 1],
      d = I[t + 2],
      x = P[a * 3 + k] >= c,
      y = P[b * 3 + k] >= c,
      z = P[d * 3 + k] >= c;
    if (x === y && y === z) continue;
    const e = [];
    if (x !== y) e.push(cross(a, b));
    if (y !== z) e.push(cross(b, d));
    if (z !== x) e.push(cross(d, a));
    if (e[0] !== e[1]) {
      adj.get(e[0]).push(e[1]);
      adj.get(e[1]).push(e[0]);
    }
  }
  return chain(pts, adj, out);
}
function chain(pts, adj, out) {
  const seen = new Set(),
    walk = (s) => {
      const L = [pts.get(s)];
      seen.add(s);
      let q = s,
        closed = false;
      for (;;) {
        const nx = adj.get(q).find((e) => !seen.has(e));
        if (nx === undefined) {
          closed = L.length > 2 && adj.get(q).includes(s);
          break;
        }
        seen.add(nx);
        L.push(pts.get(nx));
        q = nx;
      }
      L.closed = closed;
      if (L.length > 1) out.push(L);
    };
  for (const [k, a] of adj) if (a.length === 1 && !seen.has(k)) walk(k);
  for (const k of adj.keys()) if (!seen.has(k)) walk(k);
  return out;
}
/** Join the open ends of tubes; what still lies far open stays a line. */
function stitch(L) {
  const out = L.filter((l) => l.closed),
    open = L.filter((l) => !l.closed),
    d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  while (open.length) {
    let a = open.pop();
    for (;;) {
      const e = a[a.length - 1];
      let bi = -1,
        bd = Math.min(0.012, d(e, a[0])),
        rev = false;
      open.forEach((o, i) => {
        const x = d(e, o[0]),
          y = d(e, o[o.length - 1]);
        if (x < bd) {
          bd = x;
          bi = i;
          rev = false;
        }
        if (y < bd) {
          bd = y;
          bi = i;
          rev = true;
        }
      });
      if (bi < 0) break;
      const o = open.splice(bi, 1)[0];
      a = [...a, ...(rev ? o.reverse() : o)];
    }
    a.closed = d(a[0], a[a.length - 1]) < 0.012;
    out.push(a);
  }
  return out;
}
/** How far a muscle may be drawn out to fill the space beside it, where only its outside is modelled. */
const reach = (x, y, z) => {
  x = Math.abs(x);
  if (x > 0.21 && y < 1.5) return y < 0.87 ? 0.012 : 0.06;
  if (y > 1.585) return 0.004;
  if (y > 1.46) return 0.016;
  if (x > 0.15 && y > 1.29 && y <= 1.46) return 0.03;
  if (y < 0.1) return 0.012;
  if (y < 0.86) return 0.06;
  if (y < 1.03) return z < -0.02 ? 0.045 : 0.022;
  return z < -0.055 ? 0.03 : 0.01;
};
function cutInit() {
  const G = (cutG = new THREE.Group()),
    st = (side, op, o) =>
      new THREE.MeshBasicMaterial({
        side,
        colorWrite: false,
        depthWrite: false,
        depthTest: false,
        stencilWrite: true,
        stencilFunc: THREE.AlwaysStencilFunc,
        stencilFail: op,
        stencilZFail: op,
        stencilZPass: op,
        ...o,
      });
  const inc = st(THREE.BackSide, THREE.IncrementWrapStencilOp),
    dec = st(THREE.FrontSide, THREE.DecrementWrapStencilOp);
  for (const m of structs) {
    const o = m.userData.layer === 'skin' ? 40 : m.userData.kind === 'fascia' ? 43 : 0;
    if (o)
      for (const q of [inc, dec]) {
        const x = new THREE.Mesh(m.geometry, q);
        x.renderOrder = o;
        x.userData.core = o === 43;
        x.frustumCulled = false;
        G.add(x);
      }
  }
  const face = (order, o, sten) => {
    const m = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshBasicMaterial({
        side: THREE.DoubleSide,
        toneMapped: false,
        ...o,
        ...(sten
          ? {
              stencilWrite: true,
              stencilRef: 0,
              stencilFunc: THREE.NotEqualStencilFunc,
              stencilFail: THREE.ZeroStencilOp,
              stencilZFail: THREE.ZeroStencilOp,
              stencilZPass: THREE.ZeroStencilOp,
            }
          : {}),
      }),
    );
    m.renderOrder = order;
    m.frustumCulled = false;
    G.add(m);
    return m;
  };
  G.userData = {
    skin: face(41, { color: 0xe9c9a4 }, true),
    core: face(44, {}, true),
    top: face(19, { transparent: true }, false),
    pics: {},
  };
  G.visible = false;
  scene.add(G);
  cutPlane = new THREE.Plane();
}
/** Paint the cut face. rough: coarser, while the slider moves. */
function cutPaint(rough) {
  const ax = cut.ax,
    k = K_[ax],
    c = cutAt(),
    [iu, iv] = AX[ax],
    [u0, u1] = BOX[iu],
    [v0, v1] = BOX[iv],
    U = cutG.userData;
  const key = ax + (rough ? 'r' : ''),
    h = CELL[ax] * (rough ? 2 : 1),
    W = Math.round((u1 - u0) / h),
    H = Math.round((v1 - v0) / h),
    Z = rough ? 1.5 : ax === 'y' ? 2.2 : 2;
  const pic = (U.pics[key] ??= (() => {
    const mk = (w, h) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = 4;
      return { c, g: c.getContext('2d', { willReadFrequently: w === W }), t };
    };
    return {
      lo: mk(W, H),
      hi: mk(Math.round(W * Z), Math.round(H * Z)),
      lab: new Uint16Array(W * H),
      dist: new Float32Array(W * H),
    };
  })());
  const { lab, dist, lo, hi } = pic,
    g = hi.g,
    sx = hi.c.width / (u1 - u0),
    sy = hi.c.height / (v1 - v0),
    X = (u) => (u - u0) * sx,
    Y = (v) => (v1 - v) * sy,
    ids = [null],
    show_ = (m) => {
      const u = m.userData;
      return !absent(m) && op[u.layer] > 0;
    };
  lab.fill(0);
  g.clearRect(0, 0, hi.c.width, hi.c.height);
  const fill = (A, L, id) => {
    let a = 1e9,
      b = -1e9;
    for (const p of L) {
      if (p[1] < a) a = p[1];
      if (p[1] > b) b = p[1];
    }
    const r0 = Math.max(0, Math.ceil((v1 - b) / h - 0.5)),
      r1 = Math.min(H - 1, Math.floor((v1 - a) / h - 0.5));
    for (let r = r0; r <= r1; r++) {
      const v = v1 - (r + 0.5) * h,
        xs = [];
      for (let i = 0, j = L.length - 1; i < L.length; j = i++) {
        const p = L[i],
          q = L[j];
        if (p[1] > v !== q[1] > v) xs.push(p[0] + ((v - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (
          let x = Math.max(0, Math.round((xs[i] - u0) / h));
          x < Math.min(W, Math.max(Math.round((xs[i + 1] - u0) / h), Math.round((xs[i] - u0) / h) + 1));
          x++
        )
          A[r * W + x] = id;
    }
  };
  const path = (L) => {
      g.beginPath();
      L.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))));
    },
    mm = (v) => (v / 1000) * sx,
    at = (u, v) => {
      const p = [0, 0, 0];
      p[k] = c;
      p[iu] = u;
      p[iv] = v;
      return p;
    };
  /** An open sheet gets a body: its outline and the same line further in. */
  const body_ = (L) => {
    if (L.closed) return L;
    const o = [];
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i],
        l = Math.hypot(p[2], p[3]) || 1,
        t = 0.0065 * thick(...at(p[0], p[1])) * Math.min(1, l * 1.4);
      o.push([p[0] - (p[2] / l) * t, p[1] - (p[3] / l) * t]);
    }
    return [...L, ...o];
  };
  const jobs = { mus: [], line: [], lig: [], bone: [], skull: [], cart: [], nerve: [], art: [], vein: [] };
  for (const m of structs) {
    const u = m.userData;
    if (u.layer === 'skin' || u.kind === 'fascia' || ['mark', 'veil', 'bursa'].includes(u.kind) || !show_(m)) continue;
    if ((u.kind === 'fasc' && !state.fascV) || (u.kind === 'caps' && !state.jointV)) continue;
    const b = m.geometry.boundingBox ?? (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
    if (b.min.getComponent(k) > c || b.max.getComponent(k) < c) continue;
    const kind =
      u.layer === 'muscle'
        ? 'mus'
        : u.kind === 'fasc' || u.kind === 'caps'
          ? 'line'
          : u.kind === 'nerve'
            ? 'nerve'
            : u.kind === 'art' || u.kind === 'vein'
              ? u.kind
              : u.kind === 'joint' || u.cart || CARTL.includes(u.id)
                ? 'cart'
                : u.layer === 'bone'
                  ? SKULL.has(u.id)
                    ? 'skull'
                    : 'bone'
                  : 'lig';
    jobs[kind].push(m);
  }
  const tint = (id) => {
      let q = 0;
      for (const ch of id) q = (q * 31 + ch.charCodeAt(0)) % 997;
      const f = 0.88 + (q % 7) * 0.035;
      return [160 * f, (72 + (q % 5) * 6) * f, (65 + (q % 3) * 7) * f].map(Math.round);
    },
    rgb = (a) => `rgb(${a})`,
    num = (m) => ids.push(m) - 1;
  const mus = jobs.mus.map((m) => ({ m, id: num(m), L: slice(m, k, c).map(body_), col: tint(m.userData.id) }));
  for (const q of mus) for (const L of q.L) fill(lab, L, q.id);
  // let the muscles grow into the space between them
  const far = 1e3;
  for (let i = 0; i < lab.length; i++) dist[i] = lab[i] ? 0 : far;
  const lim = new Float32Array(W * H);
  for (let y = 0; y < H; y += 4)
    for (let x = 0; x < W; x += 4) {
      const p = at(u0 + (x + 2) * h, v1 - (y + 2) * h),
        q = reach(...p) / h;
      for (let b = y; b < Math.min(H, y + 4); b++) for (let a = x; a < Math.min(W, x + 4); a++) lim[b * W + a] = q;
    }
  const step_ = (i, j, w) => {
    const d = dist[j] + w;
    if (d < dist[i] && d < lim[i]) {
      dist[i] = d;
      lab[i] = lab[j];
    }
  };
  if (mus.length) {
    for (let y = 1; y < H; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (dist[i]) {
          step_(i, i - 1, 1);
          step_(i, i - W, 1);
          step_(i, i - W - 1, 1.414);
          step_(i, i - W + 1, 1.414);
        }
      }
    for (let y = H - 2; y >= 0; y--)
      for (let x = W - 2; x > 0; x--) {
        const i = y * W + x;
        if (dist[i]) {
          step_(i, i + 1, 1);
          step_(i, i + W, 1);
          step_(i, i + W + 1, 1.414);
          step_(i, i + W - 1, 1.414);
        }
      }
  }
  const im = lo.g.createImageData(W, H),
    D_ = im.data,
    cols = ids.map((m, i) => (i ? tint(m.userData.id) : [122, 112, 108]));
  for (let i = 0; i < lab.length; i++) {
    const l = lab[i],
      e = l !== lab[i + 1] || l !== lab[i + W],
      q = cols[l],
      j = i * 4;
    D_[j] = e ? (q[0] + 214) / 2 : q[0];
    D_[j + 1] = e ? (q[1] + 176) / 2 : q[1];
    D_[j + 2] = e ? (q[2] + 160) / 2 : q[2];
    D_[j + 3] = 255;
  }
  lo.g.putImageData(im, 0, 0);
  g.lineJoin = g.lineCap = 'round';
  for (const q of mus)
    for (const L of q.L) {
      path(L);
      g.closePath();
      g.fillStyle = rgb(q.col);
      g.fill();
      g.lineWidth = mm(0.5);
      g.strokeStyle = 'rgba(226,189,169,.32)';
      g.stroke();
    }
  for (const m of jobs.line)
    for (const L of slice(m, k, c)) {
      path(L);
      g.lineWidth = mm(1.5);
      g.strokeStyle = m.userData.kind === 'caps' ? '#f3a26b' : '#f4efff';
      g.stroke();
      const id = num(m);
      for (const p of L) dot(p, id, 1.2);
    }
  function dot(p, id, r) {
    const R = r / 1000 / h,
      x = (p[0] - u0) / h,
      y = (v1 - p[1]) / h;
    for (let b = Math.max(0, Math.floor(y - R)); b <= Math.min(H - 1, y + R); b++)
      for (let a = Math.max(0, Math.floor(x - R)); a <= Math.min(W - 1, x + R); a++) lab[b * W + a] = id;
  }
  const solid_ = (list, fillc, edge, w) => {
    for (const m of list) {
      const id = num(m);
      for (const L of m.userData.kind === 'joint' ? slice(m, k, c) : stitch(slice(m, k, c))) {
        path(L);
        if (!L.closed || m.userData.kind === 'joint') {
          const sheet = m.userData.kind === 'joint';
          g.lineWidth = mm(sheet ? 2.2 : 1.2);
          g.strokeStyle = fillc;
          g.stroke();
          for (const p of L) dot(p, id, sheet ? 1.3 : 0.8);
          continue;
        }
        g.closePath();
        g.fillStyle = fillc;
        g.fill();
        g.lineWidth = mm(w);
        g.strokeStyle = edge;
        g.stroke();
        fill(lab, L, id);
        if (m.userData.layer === 'lig') dot(L[0], id, 1);
      }
    }
  };
  solid_(jobs.lig, '#e8dcc0', '#b39c72', 0.6);
  // sockets first, so that the ball lies in front of them
  const ball = (m) => ['femur', 'humerus'].includes(m.userData.id),
    cup = (m) => ['caHipA', 'caGlen'].includes(m.userData.id);
  for (const m of [...jobs.bone.filter((m) => !ball(m)), ...jobs.cart.filter(cup), ...jobs.bone.filter(ball)]) {
    if (cup(m)) {
      solid_([m], '#a9dcea', '#5b9db0', 0.5);
      continue;
    }
    const id = num(m);
    for (const L of slice(m, k, c)) {
      path(L);
      g.closePath();
      g.fillStyle = '#dcb98a';
      g.fill();
      g.save();
      g.clip();
      g.lineWidth = mm(3.2);
      g.strokeStyle = '#f7efdc';
      g.stroke();
      g.restore();
      g.lineWidth = mm(0.5);
      g.strokeStyle = '#8d7552';
      g.stroke();
      fill(lab, L, id);
    }
  }
  // the skull is modelled from outside only: draw its wall and leave the inside open
  let wall = [];
  if (jobs.skull.length) {
    const pts = new Map(),
      adj = new Map();
    for (const m of jobs.skull)
      for (const L of slice(m, k, c, true))
        for (let i = 0; i < L.length + (L.closed ? 0 : -1); i++) {
          const a = L[i],
            b = L[(i + 1) % L.length],
            q = (p) => Math.round(p[0] * 2e4) * 1e5 + Math.round(p[1] * 2e4),
            A = q(a),
            B = q(b);
          if (A === B) continue;
          for (const [k, p] of [
            [A, a],
            [B, b],
          ])
            if (!pts.has(k)) {
              pts.set(k, p);
              adj.set(k, []);
            }
          adj.get(A).push(B);
          adj.get(B).push(A);
        }
    wall = chain(pts, adj, []);
    for (const L of wall) {
      fill(lab, L, 0);
      path(L);
      g.closePath();
      const big = L.reduce((a, p, i) => {
        const q = L[(i + 1) % L.length];
        return a + p[0] * q[1] - q[0] * p[1];
      }, 0);
      g.fillStyle = Math.abs(big) > 0.006 ? '#7a706c' : '#dcb98a';
      g.fill();
      g.save();
      g.clip();
      g.lineWidth = mm(Math.abs(big) > 0.006 ? 12 : 3.2);
      g.strokeStyle = '#f1e6cd';
      g.stroke();
      g.restore();
      g.lineWidth = mm(0.5);
      g.strokeStyle = '#8d7552';
      g.stroke();
    }
    const of = new Map(jobs.skull.map((m) => [m, num(m)]));
    for (const L of wall) for (const p of L) dot(p, of.get(p[4]), 5);
  }
  solid_(
    jobs.cart.filter((m) => !cup(m)),
    '#a9dcea',
    '#5b9db0',
    0.5,
  );
  solid_(jobs.vein, '#5b86e0', '#1f3f86', 0.6);
  solid_(jobs.art, '#f0453c', '#7d1410', 0.6);
  solid_(jobs.nerve, '#ffc928', '#8a6500', 0.6);
  if (jobs.nerve.length)
    for (const m of jobs.nerve) {
      const id = ids.indexOf(m);
      for (const L of slice(m, k, c)) for (const p of L) dot(p, id, 1.4);
    }
  cutS = { lab, W, H, h, u0, v1, iu, iv, k, c, ids };
  // lay the pictures into the plane
  const off = keepSign(),
    quad = (m, e) => {
      const q = [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ].flatMap(([u, v]) => {
        const p = at(u, v);
        p[k] = c + off * e;
        return p;
      });
      m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(q, 3));
      m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
      m.geometry.setIndex([0, 1, 2, 0, 2, 3]);
    };
  quad(U.skin, 0.0009);
  quad(U.core, 0.0006);
  quad(U.top, 0.0003);
  for (const [m, q] of [
    [U.core, lo],
    [U.top, hi],
  ]) {
    if (m.material.map !== q.t) {
      const had = !!m.material.map;
      m.material.map = q.t;
      if (!had) m.material.needsUpdate = true;
    }
    q.t.needsUpdate = true;
  }
  const muscle = op.muscle > 0,
    skin = op.skin > 0 && (muscle || op.skin >= 40);
  U.skin.visible = skin;
  U.core.visible = muscle;
  for (const x of cutG.children) if ('core' in x.userData) x.visible = x.userData.core ? muscle : skin;
  const n = [0, 0, 0];
  n[k] = off;
  cutPlane.normal.set(...n);
  cutPlane.constant = -c * off;
  state.dirty = true;
}
export function cutShow(rough) {
  const on = !!cut.ax && !state.solo && !state.trail;
  if (!cutG) {
    if (!on) return;
    cutInit();
  }
  cutG.visible = on;
  renderer.clippingPlanes = on ? [cutPlane] : [];
  if (on) cutPaint(rough);
  else cutS = null;
  state.dirty = true;
}
export function cutOff() {
  if (!cut.ax) return;
  cut.ax = '';
  cutUI();
  cutShow();
}
export const CUTV = {
  z: ['cutf', [0, 0.02, 1], [0, 0.02, -1]],
  x: ['cutl', [1, 0.02, 0], [-1, 0.02, 0]],
  y: ['cuta', [0, 1, 0.1], [0, -1, 0.1]],
};
export function cutCam() {
  const v = CUTV[cut.ax][cut.flip ? 2 : 1],
    flat = cut.ax === 'y',
    d = flat ? Math.max(0.24, 0.5 / camera.aspect) / Math.tan(rad(15)) : HOME[2];
  glide(new THREE.Vector3(0, flat ? cut.pos.y : HOME[1], 0), v, d);
}
export function cutSet(ax) {
  if (cut.ax === ax) return cutOff();
  state.solo = null;
  if (state.trail) setOps(PRESET.pAll);
  cut.ax = ax;
  cut.flip = false;
  setHover(null);
  cutUI();
  applyOpacity();
  cutCam();
}
function cutUI() {
  const on = !!cut.ax;
  for (const b of $('cutax').children) b.setAttribute('aria-pressed', b.dataset.x === cut.ax);
  $('cutrow').hidden = !on;
  if (on) {
    const [a, b] = CUTR[cut.ax],
      i = $('cutpos');
    i.min = 0;
    i.max = 1000;
    i.value = Math.round(((cut.pos[cut.ax] - a) / (b - a)) * 1000);
  }
}
/** The structure under the ray on the cut face. inside: the face was hit, even if nothing is modelled there. */
export function cutHit() {
  if (!cutS) return null;
  const q = new THREE.Vector3();
  if (!ray.ray.intersectPlane(cutPlane, q)) return null;
  const p = q.toArray(),
    S = cutS,
    x = Math.floor((p[S.iu] - S.u0) / S.h),
    y = Math.floor((S.v1 - p[S.iv]) / S.h);
  if (x < 0 || y < 0 || x >= S.W || y >= S.H) return null;
  const b = fromBody(p, 'skin'),
    d = body(...b);
  if (d > 0) return null;
  const m = S.ids[S.lab[y * S.W + x]],
    distance = q.distanceTo(ray.ray.origin),
    n = cutPlane.normal.clone().negate(),
    deep = d < -0.0028 * thick(...b);
  return { cut: true, inside: true, distance, point: q, face: { normal: n }, object: m && deep ? m : null };
}
