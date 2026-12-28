import * as THREE from 'three';
import { nameLang, state } from '../state.ts';
import { ui } from '../data/texts.js';
import { LI, label, names } from '../data/names.js';
import { V, clamp } from '../geometry/math.js';
import { grad } from '../geometry/shape.js';
import { S, armD, body, legD, torsoD } from '../geometry/body.js';
import { G, fromBody, toBody, toBodyN } from '../geometry/figure.js';
import { cast } from '../geometry/muscles.js';
import { WARN } from '../data/condition-info.js';
import { region } from '../geometry/regions.js';
import { $ } from '../scene/view.js';
import { SPRMAX } from './clean.js';
import { persist } from './store.js';
import { pick } from '../scene/picking.js';
import { moving, setMoving } from './place.js';
import { toast, roomUI } from '../ui/panel.js';
import { alarm } from '../ui/injuries.js';
import { refresh } from '../ui/log.js';
import { closeSheet, sheet } from '../ui/sheet.js';

/* ---- Pain that spreads: a line over the skin from the pin through the points tapped. Points are kept in build space, on the surface. */
const armS = (x, y, z) => armD(Math.abs(x), y, z);
export const onSkin = (p, f = body, k = 4) => {
  for (let i = 0; i < k; i++) {
    const d = f(...p);
    if (Math.abs(d) < 0.0003) break;
    p = V.add(p, grad(f, ...p), -d * 0.95);
  }
  return p;
};
const onArm = (p) =>
  Math.abs(p[0]) > 0.09 &&
  p[1] > 0.6 &&
  armS(...p) < Math.min(torsoD(Math.abs(p[0]), p[1], p[2]), p[1] < 1.08 ? legD(Math.abs(p[0]), p[1], p[2]) : 9);
/** Shortest-looking way over the skin between two points that lie on the same arm, or both elsewhere. */
function hop(A, B, f) {
  const a = grad(f, ...A),
    b = grad(f, ...B),
    n = clamp(Math.ceil(V.len(V.sub(A, B)) / 0.01), 4, 70),
    P = [A];
  for (let i = 1; i < n; i++) {
    const t = i / n,
      c = V.mix(A, B, t);
    let d = V.mix(a, b, t);
    if (V.len(d) < 0.35) d = V.add(d, [Math.sign(c[0] || 1), 0, 0], 0.5);
    P.push(cast(c, V.norm(d), f, 0.22));
  }
  P.push(B);
  for (let k = 0; k < 24; k++) for (let i = 1; i < n; i++) P[i] = onSkin(V.mix(P[i - 1], P[i + 1], 0.5), f, 2);
  return P;
}
function route(p) {
  const W = [onSkin([...p.p], body, 12), ...p.spread],
    o = [W[0]];
  for (let i = 1; i < W.length; i++) {
    const A = W[i - 1],
      B = W[i],
      a = onArm(A),
      b = onArm(B),
      side = (q) => Math.sign(q[0]);
    if (a === b && (!a || side(A) === side(B))) o.push(...hop(A, B, a ? armS : G.trunk).slice(1));
    else {
      // between arm and body the way leads over the shoulder, never through the air
      const via = (q) => {
        const n = V.add(grad(body, ...A), grad(body, ...B)),
          m = [side(q) * S[0] * 0.93, S[1] + 0.004, S[2]];
        return onSkin(cast(m, V.norm(V.add([n[0] * 0.3, 0.55, n[2]], [0, 0, 0])), body, 0.12), body, 6);
      };
      let at = A;
      if (a) {
        const v = via(A);
        o.push(...hop(at, v, armS).slice(1));
        at = v;
      }
      if (b) {
        const v = via(B);
        if (V.len(V.sub(at, v)) > 0.01) o.push(...hop(at, v, G.trunk).slice(1));
        o.push(...hop(v, B, armS).slice(1));
      } else o.push(...hop(at, B, G.trunk).slice(1));
    }
  }
  return o.map((q) => onSkin(q, body, 3));
}
export const routes = new Map();
/** The line of a pin with the body regions it passes, worked out once per shape. */
export function lineOf(p) {
  if (!p.spread.length) return null;
  const k = JSON.stringify([state.sex, p.p, p.spread]);
  let L = routes.get(k);
  if (!L) {
    const P = route(p),
      R = [];
    for (const q of P) {
      const [id, side] = region(...q),
        l = R[R.length - 1];
      if (l && l.id === id && l.side === side) l.n++;
      else R.push({ id, side, n: 1 });
    }
    const keep = R.filter((e, i) => e.n > 2 || !i || i === R.length - 1).filter(
      (e, i, a) => !i || e.id !== a[i - 1].id || e.side !== a[i - 1].side,
    );
    if (routes.size > 200) routes.clear();
    routes.set(k, (L = { k, P, R: keep }));
  }
  return L;
}
export const lineText = (p) => {
  const L = lineOf(p);
  return L
    ? L.R.map((e) => (nameLang() === 'all' ? names(e.id, e.side)[LI[state.lang]] : label(e.id, e.side))).join(' → ')
    : '';
};
const HEART0 = ['rChest', 'rBreast', 'rStern'],
  HEART1 = /^r(Should|Arm|Elb|For|Wrist|Palm|HandB|Fing|Thumb|Neck|Jaw|Epi|Umb|Scap|Vert|Lumb)/,
  BACK0 = ['rVert', 'rLumb', 'rSac', 'rGlut'],
  LEG = /^r(Th[FB]|Knee|Calf|Shin|Ankle|Heel|Foot|Sole|Toes)/;
/** A warning that belongs to the way the pain takes, if any. */
export function lineWarn(p) {
  const L = lineOf(p);
  if (!L) return '';
  const id = L.R.map((e) => e.id);
  if (id.some((i) => HEART0.includes(i)) && id.some((i) => HEART1.test(i))) return ui('sprheart');
  if (id.some((i) => BACK0.includes(i)) && id.some((i) => LEG.test(i)))
    return `${ui('sprback2')} ${WARN.cauda[state.lang === 'de' ? 'de' : 'en']}`;
  return '';
}
export const wide_ = { value: 0.002 },
  rim = { value: 0.003 },
  fat = (o, w = wide_) => {
    const m = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, ...o });
    m.onBeforeCompile = (q) => {
      q.uniforms.uW = w;
      q.vertexShader =
        'uniform float uW;\n' +
        q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=normal*uW;');
    };
    return m;
  };
export function lineMesh(L) {
  const P = L.P.map(
      (q) => new THREE.Vector3(...V.add(toBody(q, 'skin'), toBodyN(q, grad(body, ...q), 'skin'), 0.0022)),
    ),
    n = P.length,
    geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n * 2, 0.0004, 8),
    g = new THREE.Group(),
    main = new THREE.Mesh(geo, fat({})),
    ghost = new THREE.Mesh(geo, fat({ opacity: 0.3, depthTest: false, depthWrite: false })),
    edge = new THREE.Mesh(geo, fat({ color: 0xffffff, side: THREE.BackSide }, rim)),
    tip = new THREE.Mesh(
      new THREE.ConeGeometry(1, 2.2, 18),
      new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }),
    );
  tip.position.copy(P[n - 1]);
  tip.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    P[n - 1]
      .clone()
      .sub(P[Math.max(0, n - 4)])
      .normalize(),
  );
  ghost.renderOrder = 36;
  main.renderOrder = 37;
  tip.renderOrder = 37;
  edge.renderOrder = 36.5;
  edge.userData.rim = true;
  edge.raycast = main.raycast = ghost.raycast = tip.raycast = () => {};
  g.add(ghost, edge, main, tip);
  return { g, main, ghost, tip, geo, k: L.k };
}
export function dropLine(o) {
  if (!o.line) return;
  state.pinGroup.remove(o.line.g);
  o.line.geo.dispose();
  o.line.tip.geometry.dispose();
  for (const m of o.line.g.children) m.material.dispose();
  o.line = null;
}
export function unmount(o) {
  state.pinGroup.remove(o.g);
  o.num.material.map.dispose();
  dropLine(o);
}
export let tracing = false;
/** While drawing, a tap just beside a thin arm or leg takes the closest spot on the body. */
export function near(e) {
  for (const d of [5, 10, 15])
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        h = pick({ clientX: e.clientX + d * Math.cos(a), clientY: e.clientY + d * Math.sin(a) });
      if (h) return h;
    }
  return null;
}
export function setTracing(v) {
  tracing = v && !!state.sel;
  if (tracing && moving) setMoving(false);
  $('tracebar').hidden = !tracing;
  roomUI();
  if (tracing) {
    closeSheet();
    sheet();
  }
  spreadUI();
}
export function addSpread(h) {
  if (state.sel.spread.length >= SPRMAX) return toast(ui('sprfull'));
  const u = h.object.userData,
    q = onSkin(fromBody(h.point.toArray(), u.layer), body, 12).map((v) => +v.toFixed(5)),
    last = state.sel.spread[state.sel.spread.length - 1] || onSkin([...state.sel.p], body, 12);
  if (V.len(V.sub(q, last)) < 0.008) return;
  setSpread([...state.sel.spread, q]);
}
export function setSpread(a) {
  state.sel.spread = a;
  state.sel.ed = Date.now();
  persist();
  refresh();
  if (!$('sprw').hidden) $('sprw').scrollIntoView({ block: 'nearest' });
}
export function spreadUI() {
  if (!state.sel) return;
  const n = state.sel.spread.length,
    t = lineText(state.sel),
    w = lineWarn(state.sel);
  $('sprl').hidden = !n;
  $('sprl').textContent = `${ui('sprl')}: ${t}`;
  $('sprgo').textContent = ui(tracing ? 'sprdone' : n ? 'sprmore' : 'sprgo');
  $('sprgo').setAttribute('aria-pressed', tracing);
  $('sprx').hidden = !n;
  $('sprw').hidden = !w;
  alarm('sprw', w);
  $('tracet').textContent = ui(n ? 'sprt2' : 'sprt1');
  $('traceu').hidden = !n;
}
