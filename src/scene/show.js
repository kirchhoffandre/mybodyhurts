import * as THREE from 'three';
import { state } from '../state.ts';
import {
  isBursa,
  isCa,
  isCaps,
  isFasc,
  isInner,
  isJoint,
  isMark,
  isNerve,
  isSes,
  isVeil,
  isVess,
} from '../data/kinds.js';
import { DICT } from '../data/terms.js';
import { SIDE, ui } from '../data/texts.js';
import { has, label } from '../data/names.js';
import { clamp } from '../geometry/math.js';
import { fits, toBody } from '../geometry/figure.js';
import { PADC, TEND } from '../data/tendons.js';
import { INJ, injName } from '../data/conditions.js';
import { structs } from './structs.js';
import { $, ray } from './view.js';
import { HOME, PRESET, absent, applyOpacity, setOps, setPeel, shown } from './layers.js';
import { cutOff } from './cut.js';
import { glide } from './camera.js';
import { persist } from '../pins/store.js';
import { onTen, pale, setHover } from './picking.js';
import { drop } from '../pins/place.js';
import { injMeshes, injSide } from '../ui/find.js';
import { shut } from '../ui/panel.js';

/** Show a structure by name: reveal its layer, turn to the side it is best seen from, offer to mark it. */
export function reveal(m) {
  cutOff();
  const u = m.userData;
  state.solo = null;
  state.tendV = isVeil(u.id);
  state.nervV = isNerve(u.id);
  state.fascV = isFasc(u.id);
  state.jointV = isJoint(u.id);
  state.vessV = isVess(u.id);
  if (state.tendV) setOps(PRESET.pTend);
  else if (state.jointV) setOps(PRESET.pJoint);
  else if (state.fascV) {
    setOps(PRESET.pFasc);
    if (isInner(u.id)) setPeel(3);
  } else if (state.nervV) setOps(PRESET.pNerv);
  else if (state.vessV) setOps(PRESET.pVess);
  else if (u.layer === 'skin') setOps(PRESET.pSkin);
  else if (u.layer === 'bone') setOps(PRESET.pXray);
  else if (u.layer === 'lig') setOps(PRESET.pLig);
  else {
    setOps(PRESET.pAll);
    if (u.depth === 0) state.solo = m;
    else setPeel((u.depth ?? 1) - 1);
  }
  applyOpacity();
  persist();
}
export const hasTen = (m) => {
  const u = m.userData;
  if (u.layer !== 'muscle' || !has(DICT, u.id + '~')) return false;
  if (u.ten === undefined) {
    const c = m.geometry.attributes.color;
    let n = 0;
    for (let i = 0; i < c.count && n < 12; i++) n += pale(c, i);
    u.ten = n >= 12;
  }
  return u.ten;
};
/** The tendon end to show: the one away from the trunk in arms and legs, where most trouble is, else the larger. Its vertices, middle and size. */
const s_ = (b, k) => (b.min.getComponent(k) + b.max.getComponent(k)) / 2;
function tenEnd(m) {
  const c = m.geometry.attributes.color,
    P = m.geometry.attributes.position,
    I = [],
    b = new THREE.Box3(),
    v = new THREE.Vector3();
  for (let i = 0; i < c.count; i++)
    if (pale(c, i)) {
      I.push(i);
      b.expandByPoint(v.fromBufferAttribute(P, i));
    }
  const s = b.getSize(new THREE.Vector3()),
    k = s.x > s.y && s.x > s.z ? 0 : s.y > s.z ? 1 : 2,
    mid = b.getCenter(new THREE.Vector3()).getComponent(k),
    lo = I.filter((i) => P.getComponent(i, k) < mid),
    hi = I.filter((i) => P.getComponent(i, k) >= mid),
    far =
      k === 0 && m.userData.side
        ? m.userData.side === 'r'
          ? lo
          : hi
        : k === 1 && (Math.abs(s_(b, 0)) > 0.15 || s_(b, 1) < 0.97)
          ? lo
          : null,
    A = far?.length >= 12 ? far : lo.length >= hi.length ? lo : hi,
    q = new THREE.Box3();
  for (const i of A) q.expandByPoint(v.fromBufferAttribute(P, i));
  return { I: A, c: q.getCenter(new THREE.Vector3()), r: q.getSize(v).length() / 2 };
}
/** The part that was looked up, with a button to mark it. It stays until it is marked, replaced or closed. */
let offer = null;
export function shownUI() {
  const on = !!offer && !state.sel;
  $('shown').hidden = !on;
  $('hint').hidden = on || !!state.sel || state.pins.length > 0;
  const t = on ? offer.name() : '';
  if ($('shownt').textContent !== t) $('shownt').textContent = t;
}
export function markShown() {
  offer?.mark();
}
export function dropOffer() {
  offer = null;
  shownUI();
}
export const tenName = (id) => (TEND.includes(id) ? id : id + '~');
export function show(m, inj, ten = false) {
  const u = m.userData;
  reveal(m);
  ten ||= (/^ts/.test(u.id) || isVeil(u.id)) && !inj;
  if (ten) {
    state.solo = null;
    state.nervV = state.vessV = state.fascV = state.jointV = false;
    state.tendV = true;
    setOps(PRESET.pTend);
    applyOpacity();
    persist();
  }
  m.geometry.computeBoundingBox();
  const P = m.geometry.attributes.position,
    c = m.geometry.boundingBox.getCenter(new THREE.Vector3()),
    E = ten && !TEND.includes(u.id) ? tenEnd(m) : null;
  let I = m.geometry.index.array;
  if (E) {
    I = E.I;
    c.copy(E.c);
  }
  if (inj) {
    const a = INJ[inj].at;
    c.set(...toBody([u.side === 'r' ? -a[0] : a[0], a[1], a[2]], u.layer));
    const d = (i) => (P.getX(i) - c.x) ** 2 + (P.getY(i) - c.y) ** 2 + (P.getZ(i) - c.z) ** 2;
    I = Array.from({ length: P.count }, (_, i) => [d(i), i])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 240)
      .map((e) => e[1]);
  }
  const w1 = u.side === 'r' ? -1 : 1,
    D = /^(nv(Sci|Rad|Tib|Occ|Sur|PlexL|Pud|Cord|Cauda|SupS)|v[av](Pop|TibP)|vvSaphP)$/.test(u.id)
      ? [
          [0, 0.05, -1],
          [w1, 0.05, -0.8],
          [w1, 0.05, 0.15],
          [0, -1, 0.35],
          [w1, 0.05, 0.8],
          [0, 0.05, 1],
        ]
      : /^nvPl[ML]$/.test(u.id)
        ? [
            [0, -1, 0.35],
            [-w1, 0.05, 0.3],
            [w1, 0.05, 0.15],
            [0, -1, 0.35],
            [w1, 0.05, 0.8],
            [0, 0.05, 1],
          ]
        : [
            [0, 0.05, 1],
            [0, 0.05, -1],
            [w1, 0.05, 0.15],
            [0, -1, 0.35],
            [w1, 0.05, 0.8],
            [w1, 0.05, -0.8],
          ],
    v = new THREE.Vector3();
  let inside = false;
  const nv = isNerve(u.id) || isVess(u.id),
    look = () => {
      const on =
        nv && inside
          ? [m]
          : structs.filter(
              (q) =>
                shown(q) &&
                (q === m ||
                  (!isVeil(q.userData.id) &&
                    !isMark(q.userData.id) &&
                    !isFasc(q.userData.id) &&
                    !isCaps(q.userData.id))) &&
                (q.userData.layer === 'skin') === (u.layer === 'skin'),
            );
      let best = { n: -1 };
      for (const d of u.id === 'itb' && !inj ? [D[4]] : u.id === 'tsAlba' ? [D[0]] : D) {
        if (d === D[3] && !E && !inj && c.y > 0.15 && !/^nvPl[ML]$/.test(u.id)) continue; // from below only for the sole itself
        const w = new THREE.Vector3(...d).normalize();
        let n = 0,
          near = null,
          nd = 9;
        for (let i = 0; i < 12; i++) {
          v.fromBufferAttribute(P, I[Math.floor(((i + 0.5) / 12) * I.length)]);
          ray.set(v.clone().addScaledVector(w, 1.5), w.clone().negate());
          ray.near = 0;
          ray.far = 3;
          const h = ray
            .intersectObjects(on, false)
            .find((h) => !state.tendV || h.object.userData.layer !== 'muscle' || onTen(h));
          if (h && h.object === m) {
            n++;
            const e = h.point.distanceTo(c) + (has(DICT, u.id + '~') && onTen(h) !== !!E && !inj ? 1 : 0);
            if (e < nd) {
              nd = e;
              near = h;
            }
          }
        }
        if (n > best.n + (d === D[4] || d === D[5] ? 2 : 0)) best = { n, h: near, d };
      }
      return best;
    };
  let best = look();
  if (nv && best.n < 1) {
    inside = true;
    best = look();
  }
  if (!nv && best.n < (isVeil(u.id) ? 7 : 4) && u.layer !== 'skin') {
    state.solo = m;
    applyOpacity();
    best = look();
  }
  const front = u.layer === 'skin';
  if (front) {
    ray.set(new THREE.Vector3(c.x || 0.001 * (u.side === 'r' ? -1 : 1), c.y, c.z + 0.2), new THREE.Vector3(0, 0, -1));
    ray.near = 0;
    ray.far = 1;
    best = { n: 9, h: ray.intersectObject(m, false)[0] || best.h, d: [0, 0.05, 1] };
  }
  const size = front
    ? 0.22
    : inj
      ? Math.min(m.geometry.boundingSphere.radius, INJ[inj].reach)
      : E
        ? E.r
        : m.geometry.boundingSphere.radius;
  glide(c, best.d, clamp(size * 6, 0.24, HOME[2]));
  setHover(state.solo ? null : m);
  offer = best.h && {
    name: () => (inj ? injName(inj, injSide(inj, m)) : label(E ? tenName(u.id) : u.id, u.side)),
    mark: () => drop(best.h, inj, true),
  };
  shownUI();
  // the button that was pressed may be gone, as in the search; one in the full list keeps its place
  const at = document.activeElement;
  if (offer && (!at || at === document.body || at === $('find') || !at.getClientRects().length))
    $('markit').focus({ preventScroll: true });
  return best.n;
}
/** Every structure in the model, grouped, with counts. */
export function browse(on) {
  const box = $('list');
  box.hidden = !on;
  $('all').setAttribute('aria-expanded', on);
  box.replaceChildren();
  if (!on) return;
  const G = [
    ['muscle', (m) => m.userData.layer === 'muscle' && m.userData.id !== 'fascia' && !TEND.includes(m.userData.id)],
    ['bone', (m) => m.userData.layer === 'bone' && !m.userData.cart && !isMark(m.userData.id)],
    ['marks', (m) => isMark(m.userData.id)],
    ['cart', (m) => m.userData.cart || PADC.includes(m.userData.id) || isCa(m.userData.id)],
    ['caps', (m) => isCaps(m.userData.id)],
    ['tend', (m) => TEND.includes(m.userData.id) || hasTen(m)],
    [
      'ligs',
      (m) =>
        m.userData.layer === 'lig' &&
        !isNerve(m.userData.id) &&
        !isVess(m.userData.id) &&
        !isFasc(m.userData.id) &&
        !isJoint(m.userData.id) &&
        !isBursa(m.userData.id) &&
        !PADC.includes(m.userData.id) &&
        !TEND.includes(m.userData.id),
    ],
    ['burs', (m) => isBursa(m.userData.id)],
    ['fasc', (m) => isFasc(m.userData.id)],
    ['nerv', (m) => isNerve(m.userData.id)],
    ['vess', (m) => isVess(m.userData.id)],
  ];
  for (const [k, f] of G) {
    const d = document.createElement('details'),
      h = document.createElement('summary'),
      by = new Map();
    for (const m of structs)
      if (f(m) && !absent(m)) by.has(m.userData.id) ? by.get(m.userData.id).push(m) : by.set(m.userData.id, [m]);
    const T = k === 'tend',
      nm = (id) => (T ? tenName(id) : id),
      all = [...by.values()].sort((a, b) =>
        label(nm(a[0].userData.id)).localeCompare(label(nm(b[0].userData.id)), state.lang === 'de' ? 'de' : 'en', {
          numeric: true,
        }),
      );
    const ses = k === 'bone' ? all.filter((a) => isSes(a[0].userData.id)).length * 2 : 0;
    h.textContent = `${ui(k)} (${k === 'bone' ? all.reduce((a, b) => a + b.length, 0) - ses + ' + ' + ses + ' ' + ui('sesa') : all.length})`;
    d.append(h);
    for (const ms of all) {
      const r = document.createElement('div'),
        t = document.createElement('span');
      r.className = 'it';
      t.textContent = label(nm(ms[0].userData.id));
      r.append(t);
      for (const m of ms) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = m.userData.side ? SIDE[m.userData.side][state.lang === 'de' ? 2 : 1] : ui('see');
        b.setAttribute('aria-label', label(nm(m.userData.id), m.userData.side));
        b.onclick = () => {
          if (state.sel) shut();
          show(m, null, T);
        };
        r.append(b);
      }
      d.append(r);
    }
    box.append(d);
  }
  for (const k of ['i', 'c']) {
    const d = document.createElement('details'),
      h = document.createElement('summary'),
      ids = Object.keys(INJ)
        .filter((id) => !INJ[id].basic && INJ[id].k === k && fits(INJ[id]))
        .sort((a, b) => injName(a).localeCompare(injName(b), state.lang === 'de' ? 'de' : 'en'));
    h.textContent = `${ui('a' + k)} (${ids.length})`;
    d.append(h);
    for (const id of ids) {
      const r = document.createElement('div'),
        t = document.createElement('span');
      r.className = 'it';
      t.textContent = injName(id);
      r.append(t);
      for (const m of injMeshes(id)) {
        const b = document.createElement('button'),
          sd = injSide(id, m);
        b.type = 'button';
        b.textContent = sd ? SIDE[sd][state.lang === 'de' ? 2 : 1] : ui('see');
        b.setAttribute('aria-label', injName(id, sd));
        b.onclick = () => {
          if (state.sel) shut();
          show(m, id);
        };
        r.append(b);
      }
      d.append(r);
    }
    box.append(d);
  }
}
