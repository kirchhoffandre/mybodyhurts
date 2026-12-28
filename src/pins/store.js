import { state } from '../state.ts';
import { ui } from '../data/texts.js';
import { has } from '../data/names.js';
import { clamp } from '../geometry/math.js';
import { TRAILS } from '../data/chains.js';
import { op } from '../scene/structs.js';
import { peel, setPeel } from '../scene/layers.js';
import { STOPS, cleanGen, cleanHist, cleanPins, okTime } from './clean.js';
import { toast } from '../ui/panel.js';

const KEY = 'bodyPainMap.v1';
let store = true;
export const objs = new Map();
const rgb = (v) => {
  v = Math.max(1, v);
  for (let i = 1; i < STOPS.length; i++)
    if (v <= STOPS[i][0]) {
      const a = STOPS[i - 1],
        b = STOPS[i],
        t = (v - a[0]) / (b[0] - a[0]);
      return [1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * t));
    }
  return STOPS[3].slice(1);
};
/** Colour of a pain value; grey if none was given. */
export const css = (v) => (v == null ? '#dbe4e3' : `rgb(${rgb(v)})`);
export function persist() {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        pins: state.pins,
        gen: state.gen,
        hist: state.hist,
        lang: state.lang,
        names: state.nameIn,
        op,
        peel,
        sex: state.sex,
        bak: state.bak,
        tv: state.tendV,
        nv: state.nervV,
        fv: state.fascV,
        jv: state.jointV,
        vv: state.vessV,
        tr: state.trail,
        ts: state.trailS,
      }),
    );
  } catch {
    if (store) {
      store = false;
      toast(ui('nostore'));
    }
  }
}
export function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (['en', 'de'].includes(d.lang)) state.lang = d.lang;
    if (['own', 'la', 'all'].includes(d.names)) state.nameIn = d.names;
    else if (['la', 'all'].includes(d.lang)) state.nameIn = d.lang; // before, this was one setting with the language
    if (d.sex === 'f') state.sex = 'f';
    state.tendV = d.tv === true;
    state.nervV = !state.tendV && d.nv === true;
    state.fascV = !state.tendV && !state.nervV && d.fv === true;
    state.jointV = !state.tendV && !state.nervV && !state.fascV && d.jv === true;
    state.vessV = !state.tendV && !state.nervV && !state.fascV && !state.jointV && d.vv === true;
    if (!state.tendV && !state.nervV && !state.fascV && !state.jointV && !state.vessV && has(TRAILS, d.tr))
      state.trail = state.lastTrail = d.tr;
    if (['b', 'l', 'r'].includes(d.ts)) state.trailS = d.ts;
    for (const k in op) if (Number.isFinite(d.op?.[k])) op[k] = clamp(Math.round(d.op[k]), 0, 100);
    if (!op.skin && !op.muscle && !op.bone && !op.lig)
      Object.assign(op, { skin: 30, muscle: 100, bone: 100, lig: 100 });
    setPeel(
      op.muscle < 40
        ? 3
        : Number.isFinite(d.peel)
          ? clamp(Math.round(d.peel * 20) / 20, 0, 3)
          : [1, 2, 3].includes(d.depth)
            ? d.depth - 1
            : d.deep === true
              ? 1
              : 0,
    );
    state.gen = cleanGen(d.gen);
    state.hist = cleanHist(d.hist);
    state.pins = cleanPins(d.pins);
    state.bak = okTime(d.bak);
  } catch {}
}
