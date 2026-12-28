import { state } from '../state.ts';
import { DICT } from '../data/terms.js';
import { ASK, SIDE, TYPES } from '../data/texts.js';
import { has } from '../data/names.js';
import { V, clamp } from '../geometry/math.js';
import { FING } from '../geometry/body.js';
import { VERT } from '../geometry/skeleton.js';
import { INJ } from '../data/conditions.js';
import { GEN } from '../data/general.js';
import { layers } from '../scene/structs.js';

export const STOPS = [
  [1, 53, 181, 88],
  [4.2, 242, 208, 34],
  [7, 245, 137, 29],
  [10, 221, 37, 37],
];
export const okTime = (t) => (Number.isFinite(+t) && +t > 9e11 && +t < 4e12 ? +t : 0),
  sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
/** Pain values of a spot over time, at most one a day: the last one of the day counts. Empty while no value (null) was given. */
export function cleanSer(a, v, at) {
  const o = [];
  for (const e of (Array.isArray(a) ? a : [])
    .filter((e) => e && okTime(e.t) && Number.isFinite(e.v))
    .map((e) => ({ t: +e.t, v: clamp(Math.round(e.v), 0, 10) }))
    .sort((x, y) => x.t - y.t)) {
    if (o.length && sameDay(o[o.length - 1].t, e.t)) o.pop();
    o.push(e);
  }
  return o.length ? o.slice(-1500) : v == null ? [] : [{ t: at, v }];
}
export function record(p, v, t = Date.now()) {
  p.ser = cleanSer([...p.ser, { t, v }], v, t);
  p.v = v;
}
/** Answers to the questions of a spot. */
export function cleanAsk(q) {
  q = q && typeof q === 'object' ? q : {};
  const o = {
    since: String(q.since || '')
      .trim()
      .slice(0, 80),
  };
  for (const k in ASK) {
    const a = (Array.isArray(q[k]) ? q[k] : []).filter((x, i, L) => has(ASK[k].o, x) && L.indexOf(x) === i);
    o[k] = ASK[k].m ? a : a.slice(0, 1);
  }
  return o;
}
/** The disc nearest to a height; earlier versions had all discs as one structure. */
const discAt = (y) =>
  'd' + VERT.slice(1).reduce((a, v) => (Math.abs(v.y - v.h / 2 - y) < Math.abs(a.y - a.h / 2 - y) ? v : a)).id;
const pullAt = ([x, y, z]) => {
  let b = 'tsA2',
    m = 9;
  for (const f of FING)
    for (const j of [0, 1]) {
      const d = V.len(V.sub(V.mix(f[j], f[j + 1], 0.5), [Math.abs(x), y, z]));
      if (d < m) {
        m = d;
        b = j ? 'tsA4' : 'tsA2';
      }
    }
  return b;
};
export function cleanPins(a) {
  const seen = new Set(),
    v3 = (a) => Array.isArray(a) && a.length === 3 && a.every((x) => Number.isFinite(x) && Math.abs(x) < 9);
  return (Array.isArray(a) ? a : [])
    .filter(
      (p) =>
        p && v3(p.p) && v3(p.n) && (p.id === 'gastroc' || p.id === 'disc' || p.id === 'tsPulley' || has(DICT, p.id)),
    )
    .map((p) => {
      const at = okTime(p.at) || Date.now(),
        ser = cleanSer(p.ser, Number.isFinite(+p.v) && p.v != null ? clamp(Math.round(+p.v), 0, 10) : null, at);
      const calf = (i) =>
        i === 'gastroc'
          ? Math.abs(p.p[0]) > 0.1
            ? 'gastrocL'
            : 'gastrocM'
          : i === 'disc'
            ? discAt(p.p[1])
            : i === 'tsPulley'
              ? pullAt(p.p)
              : i;
      return {
        key: String(p.key || newKey()).slice(0, 40),
        p: p.p,
        n: p.n,
        id: calf(p.id),
        side: has(SIDE, p.side) ? p.side : null,
        layer: has(layers, p.layer) ? p.layer : 'skin',
        under: (Array.isArray(p.under) ? p.under : [])
          .filter((u) => u && (u[0] === 'gastroc' || u[0] === 'disc' || u[0] === 'tsPulley' || has(DICT, u[0])))
          .map((u) => [calf(u[0]), has(SIDE, u[1]) ? u[1] : null]),
        v: ser.at(-1)?.v ?? null,
        ser,
        ask: cleanAsk(p.ask),
        spread: (Array.isArray(p.spread) ? p.spread : []).filter(v3).slice(0, SPRMAX),
        types: (Array.isArray(p.types) ? p.types : []).filter((t) => has(TYPES, t)),
        notes: String(p.notes || '').slice(0, 2000),
        inj: cleanInj(p.inj),
        at,
        ed: okTime(p.ed) || at,
      };
    })
    .filter((p) => !seen.has(p.key) && seen.add(p.key))
    .slice(0, 500);
}
export const SPRMAX = 12;
export const newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/* Medicines, allergies, operations: a = what, b = detail; none = the person said there are none, which differs from not answered. */
export const HK = ['med', 'alg', 'ops'];
state.hist = cleanHist();
export function cleanHist(h) {
  const o = {};
  for (const k of HK) {
    const s = (h && typeof h === 'object' && h[k]) || {},
      t = (v) => (typeof v === 'string' ? v.trim().slice(0, 120) : ''),
      items = (Array.isArray(s.items) ? s.items : [])
        .filter((j) => j && t(j.a))
        .slice(0, 40)
        .map((j) => ({ a: t(j.a), b: t(j.b) }));
    o[k] = { none: !items.length && s.none === true, items };
  }
  return o;
}
/** General conditions read back from storage: known ids or own words, no repeats. */
export function cleanGen(a) {
  const seen = new Set(),
    o = [];
  for (const j of Array.isArray(a) ? a : []) {
    if (!j || typeof j !== 'object') continue;
    const id = Object.hasOwn(GEN, j.id) ? j.id : '',
      own = id
        ? ''
        : String(j.own || '')
            .trim()
            .slice(0, 120),
      k = id || own.toLowerCase();
    if (!k || seen.has(k) || o.length >= 30) continue;
    seen.add(k);
    o.push({ id, own, by: j.by === 'dx' ? 'dx' : 'sus' });
  }
  return o;
}
/** An injury entry read back from storage or a draft, cleaned up; null if there is none. */
export function cleanInj(j) {
  if (!j || typeof j !== 'object') return null;
  const id = Object.hasOwn(INJ, j.id) ? j.id : '',
    own = id
      ? ''
      : String(j.own || '')
          .trim()
          .slice(0, 120);
  if (!id && !own) return null;
  return {
    id,
    own,
    by: j.by === 'dx' ? 'dx' : 'sus',
    when: j.when === 'past' ? 'past' : 'now',
    g: [1, 2, 3].includes(j.g) && (!id || INJ[id].g) ? j.g : 0,
    date: String(j.date || '')
      .trim()
      .slice(0, 60),
    how: String(j.how || '')
      .trim()
      .slice(0, 300),
  };
}
