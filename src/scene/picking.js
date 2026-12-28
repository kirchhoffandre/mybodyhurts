import * as THREE from 'three';
import { nameLang, state } from '../state.ts';
import { score } from '../data/texts.js';
import { isCaps, isFasc, isInner, isJoint, isMark, isNerve, isVeil, isVess } from '../data/kinds.js';
import { DICT } from '../data/terms.js';
import { LI, has, names } from '../data/names.js';
import { fromBody } from '../geometry/figure.js';
import { mats, op, structs } from './structs.js';
import { region } from '../geometry/regions.js';
import { $, camera, ray, renderer, view } from './view.js';
import { level, ligView, matOf, shown, solid } from './layers.js';
import { cut, cutHit, kept } from './cut.js';
import { objs } from '../pins/store.js';
import { tv } from '../pins/markers.js';

export let hovered = null;
const ndc = () => tv.n || (tv.n = new THREE.Vector2());
const aim = (e) => {
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(
    ndc().set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
    camera,
  );
  ray.near = 0;
  ray.far = Infinity;
};
export function pickPin(e) {
  aim(e);
  let best = null,
    bd = 18;
  const r = renderer.domElement.getBoundingClientRect(),
    q = tv.q || (tv.q = new THREE.Vector3());
  for (const p of state.pins) {
    if (objs.get(p.key).num.material.opacity < 0.5 || !kept(objs.get(p.key).g.position)) continue;
    q.copy(objs.get(p.key).g.position).project(camera);
    const d = Math.hypot(
      ((q.x + 1) / 2) * r.width + r.left - e.clientX,
      ((1 - q.y) / 2) * r.height + r.top - e.clientY,
    );
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}
/** First solid layer under the pointer; faint layers only count when nothing solid is behind them. */
export function pick(e) {
  if ((state.nervV || state.vessV) && !state.solo && !cut.ax) {
    const L = structs.filter((m) => (isNerve(m.userData.id) || isVess(m.userData.id)) && shown(m)),
      R = e.pointerType === 'touch' ? 12 : 7;
    if (L.length && op.lig > 0)
      for (const f of [0, 0.35, 0.7, 1])
        for (let i = 0; i < (f ? 8 : 1); i++) {
          aim({
            clientX: e.clientX + Math.cos((i * Math.PI) / 4) * R * f,
            clientY: e.clientY + Math.sin((i * Math.PI) / 4) * R * f,
          });
          const n = ray.intersectObjects(L, false)[0];
          if (n) return n;
        }
  }
  const h = pickAt(e),
    u = h?.object.userData;
  if (state.trail && !state.solo && !h) {
    // thin parts of a chain: accept a near miss
    const R = e.pointerType === 'touch' ? 11 : 5;
    for (const f of [0.5, 1])
      for (let i = 0; i < 8; i++) {
        const n = pickAt({
          clientX: e.clientX + Math.cos((i * Math.PI) / 4) * R * f,
          clientY: e.clientY + Math.sin((i * Math.PI) / 4) * R * f,
        });
        if (n) return n;
      }
    return null;
  }
  // ligaments, and muscles seen between others or on bone, can be a few pixels wide: accept a near miss, if nothing solid covers them there
  const want = ligView()
      ? 'lig'
      : state.tendV && u?.layer === 'bone'
        ? 'muscle'
        : u && (u.kind === 'fascia' || (u.layer === 'bone' && level() > 1 && op.muscle && !state.solo))
          ? 'muscle'
          : null,
    good = (v) => v && v.layer === want && v.kind !== 'fascia' && v.id;
  if (!want || good(u)) return h;
  const R = (e.pointerType === 'touch' ? 11 : 5) * (u?.kind === 'fascia' ? 1.5 : 1),
    L = structs.filter((m) => good(m.userData) && shown(m) && solid(m) >= 40);
  for (const f of [0.5, 1])
    for (let i = 0; i < 8; i++) {
      const q = {
        clientX: e.clientX + Math.cos((i * Math.PI) / 4) * R * f,
        clientY: e.clientY + Math.sin((i * Math.PI) / 4) * R * f,
      };
      aim(q);
      if (!ray.intersectObjects(L, false).length) continue;
      const n = pickAt(q);
      if (good(n?.object.userData)) return n;
    }
  return h;
}
export function pickAt(e) {
  aim(e);
  const on = structs.filter(shown),
    hits = ray
      .intersectObjects(on, false)
      .filter((h) => kept(h.point) && (!state.tendV || h.object.userData.layer !== 'muscle' || onTen(h)));
  if (cut.ax) {
    const C = cutHit();
    if (C && !hits.some((h) => h.distance < C.distance - 1e-4 && solid(h.object) >= 40)) return C.object ? C : null;
  }
  if (!hits.length) return null;
  // a deep sheet or a wall shows through the wrapping: take it, unless something solid covers it
  // cartilage shows through the capsule: take it when it is the first solid thing behind it
  if (state.jointV) {
    const h = hits.find((h) => !isCaps(h.object.userData.id) && solid(h.object) >= 40);
    if (h && h.object.userData.layer === 'lig') return h;
  }
  if (state.fascV)
    for (const h of hits) {
      const u = h.object.userData;
      if (isInner(u.id)) return h;
      if (!isFasc(u.id) && solid(h.object) >= 40) break;
    }
  return hits.find((h) => solid(h.object) >= 40) || hits.reduce((a, b) => (solid(b.object) > solid(a.object) ? b : a));
}
/** Tendon is the pale part of a muscle: is this vertex, or this hit, on it? */
export const pale = (c, i) => c.getY(i) > 0.5 * c.getX(i),
  onTen = (h) => {
    const u = h.object.userData;
    if (h.cut || u.layer !== 'muscle' || u.kind !== 'muscle') return false;
    const c = h.object.geometry.attributes.color,
      f = h.face;
    return pale(c, f.a) + pale(c, f.b) + pale(c, f.c) > 1;
  };
export const identify = (h) => {
  const u = h.object.userData;
  return u.id && u.id !== 'fascia'
    ? [onTen(h) && has(DICT, u.id + '~') ? u.id + '~' : u.id, u.side]
    : region(...fromBody(h.point.toArray(), u.layer));
};
/** Muscle and bone lying straight beneath a point. */
export function beneath(p, n, layer, own) {
  if (layer === 'bone') return [];
  const O = new THREE.Vector3(...p).addScaledVector(new THREE.Vector3(...n), 0.004),
    D = new THREE.Vector3(...n).negate();
  ray.set(O, D);
  ray.near = 0;
  ray.far = 0.13;
  const X = new THREE.Vector3(0, 1, 0).cross(D).normalize(),
    Y = new THREE.Vector3().crossVectors(D, X);
  const probe = (on, max) => {
    for (const [u, v] of [
      [0, 0],
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      ray.ray.origin
        .copy(O)
        .addScaledVector(X, u * 0.011)
        .addScaledVector(Y, v * 0.011);
      const got = [];
      for (const h of ray.intersectObjects(on, false)) {
        const q = h.object.userData;
        if (!got.some((g) => g[0] === q.id)) got.push([q.id, q.side, h.distance]);
      }
      if (got.length) return got.slice(0, max);
    }
    return [];
  };
  const bone =
      layer === 'lig' || layer === 'muscle' || layer === 'skin'
        ? probe(
            structs.filter((m) => m.userData.layer === 'bone' && !isMark(m.userData.id)),
            1,
          )
        : [],
    stop = bone[0]?.[2] ?? 0.13;
  const near = (on, max) =>
      probe(on, 9)
        .filter((g) => g[2] < stop + 0.004)
        .slice(0, max),
    mus =
      layer === 'lig'
        ? []
        : near(
            structs.filter(
              ({ userData: u }) =>
                u.layer === 'muscle' &&
                u.id !== 'fascia' &&
                !(state.sex === 'f' && u.id === 'cremaster') &&
                (layer === 'skin' || u.depth === 0 || (u.depth ?? 1) > own),
            ),
            3,
          ),
    lig =
      layer === 'lig'
        ? []
        : near(
            structs.filter(
              (m) =>
                m.userData.layer === 'lig' &&
                !isVeil(m.userData.id) &&
                !isNerve(m.userData.id) &&
                !isVess(m.userData.id) &&
                !isFasc(m.userData.id) &&
                !isJoint(m.userData.id),
            ),
            1,
          );
  ray.far = Infinity;
  return [...mus, ...lig, ...bone].map((g) => g.slice(0, 2));
}
export function setHover(m) {
  if (m === hovered) return;
  const old = hovered;
  hovered = m && m.userData.id && m.userData.kind !== 'fascia' ? m : null;
  for (const x of [old, hovered]) if (x && x.material !== mats.guide) x.material = matOf(x);
  state.dirty = true;
}
function nameLines(el, id, side) {
  const n = names(id, side);
  el.replaceChildren();
  const L = nameLang() === 'all' ? [...new Set(n)] : [n[LI[nameLang()]]];
  L.forEach((t, i) => {
    const x = document.createElement(i ? 'span' : 'b');
    x.textContent = t;
    el.append(x);
  });
}
export function hover(e) {
  const tip = $('hover'),
    p = pickPin(e),
    h = p ? null : pick(e);
  setHover(h ? h.object : null);
  renderer.domElement.style.cursor = p ? 'pointer' : h ? 'crosshair' : 'grab';
  if (!p && !h) {
    tip.hidden = true;
    return;
  }
  const [id, side] = p ? [p.id, p.side] : identify(h);
  nameLines(tip, id, side);
  if (p) {
    const s = document.createElement('span');
    s.textContent = `#${state.pins.indexOf(p) + 1} · ${score(p.v)}`;
    tip.append(s);
  }
  tip.hidden = false;
  const r = view.getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top;
  tip.style.transform = `translate(${Math.min(x + 16, r.width - tip.offsetWidth - 8)}px,${y + 20 + tip.offsetHeight > r.height ? y - tip.offsetHeight - 12 : y + 20}px)`;
}
