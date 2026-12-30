import { state } from '../state.ts';
import { bare, isBursa, isCa, isCaps, isFasc, isMark, isNerve, isTen, isVess } from './kinds.js';
import { MARK } from './marks.js';
import { V } from '../geometry/math.js';
import { fits } from '../geometry/figure.js';
import { region } from '../geometry/regions.js';
import { CARTL, TEND } from './tendons.js';
import { BASIC, FELT, INJ, inArm } from './conditions.js';

export const tissue = (id, layer) =>
  isNerve(id)
    ? 'nerve'
    : isVess(id)
      ? 'vess'
      : isFasc(id)
        ? 'fasc'
        : isCaps(id)
          ? 'caps'
          : isCa(id)
            ? 'cart'
            : isBursa(id)
              ? 'bursa'
              : isMark(id)
                ? 'mark'
                : TEND.includes(id) || isTen(id)
                  ? 'tendon'
                  : CARTL.includes(id)
                    ? 'cart'
                    : /^r[A-Z]/.test(id)
                      ? 'skin'
                      : layer in BASIC
                        ? layer
                        : 'skin';
/** What is common around a pin, nearest first: all of it, and split into injuries (i) and conditions (c). */
export function common(p) {
  const q = [Math.abs(p.p[0]), p.p[1], p.p[2]],
    under = p.under.map((u) => u[0]),
    near = [];
  for (const id in INJ) {
    const e = INJ[id];
    if (e.basic || !fits(e)) continue;
    const mk = MARK[p.id],
      own = e.st.includes(bare(p.id)) || (!!mk && [mk.bone, ...mk.s, ...mk.e, ...mk.l].some((t) => e.st.includes(t))),
      d = V.len(V.sub(q, e.at)) / e.reach;
    if (own && (isNerve(p.id) || isVess(p.id)) && d <= 6) {
      near.push([id, Math.min(d, 1) * 0.5 + d * 0.1]);
      continue;
    }
    const by = !own && e.st.some((t) => under.includes(t)),
      s1 = inArm(q),
      s2 = inArm(e.at);
    if (!own && s1 * s2 < 0 && Math.min(Math.abs(s1), Math.abs(s2)) > 0.012) continue;
    if (d <= (own ? (id === 'itbs' ? 5 : 1.6) : by || p.layer === 'skin' ? 1 : 0.75))
      near.push([
        id,
        d * (own ? 0.5 : by ? 0.75 : 1) * (e.rare ? 1.6 : 1) + (id === 'breastlump' && state.sex === 'm' ? 2 : 0),
      ]); // rare in men: last
  }
  if (p.layer === 'skin' || p.layer === 'muscle')
    for (const id of FELT[region(...q)[0]] ?? []) {
      const n = near.find((a) => a[0] === id);
      if (n) n[1] = Math.min(n[1], 0.7);
      else near.push([id, 0.7]);
    }
  near.sort((a, b) => a[1] - b[1]);
  const ids = [...near.map((a) => a[0]), ...BASIC[tissue(p.id, p.layer)]];
  return { all: ids, i: ids.filter((id) => INJ[id].k === 'i'), c: ids.filter((id) => INJ[id].k === 'c') };
}
