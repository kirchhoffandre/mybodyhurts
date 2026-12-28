import { state } from '../state.ts';
import { ui } from '../data/texts.js';
import { V } from '../geometry/math.js';
import { cof, female, jac } from '../geometry/figure.js';
import { structs } from './structs.js';
import { region } from '../geometry/regions.js';
import { $ } from './view.js';
import { applyOpacity, skinCol } from './layers.js';
import { objs, persist } from '../pins/store.js';
import { setTracing, unmount } from '../pins/spread.js';
import { setHover } from './picking.js';
import { moving, setMoving } from '../pins/place.js';
import { browse, dropOffer } from './show.js';
import { findUI } from '../ui/find.js';
import { commit } from '../ui/panel.js';
import { genUI } from '../ui/health.js';
import { refresh } from '../ui/log.js';

/** Give every mesh the chosen body shape. */
export function dress() {
  for (const m of structs) {
    const g = m.geometry,
      P = g.attributes.position,
      N = g.attributes.normal,
      k = m.userData.layer === 'skin',
      R = (g.userData.rest ??= { p: P.array.slice(), n: N.array.slice() }),
      a = R.p,
      b = R.n;
    if (state.sex === 'f')
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i],
          y = a[i + 1],
          z = a[i + 2],
          o = female(x, y, z, k),
          C = cof(jac(x, y, z, k, o)),
          n = V.norm([0, 1, 2].map((j) => C[0][j] * b[i] + C[1][j] * b[i + 1] + C[2][j] * b[i + 2]));
        P.array.set(o, i);
        N.array.set(n, i);
      }
    else {
      P.array.set(a);
      N.array.set(b);
    }
    P.needsUpdate = N.needsUpdate = true;
    g.computeBoundingSphere();
    g.computeBoundingBox();
    if (k) {
      const c = g.attributes.color;
      for (let i = 0; i < a.length; i += 3) c.array.set(skinCol(Math.abs(a[i]), a[i + 1], a[i + 2]), i);
      c.needsUpdate = true;
    }
  }
}
/** Switch between the male and the female body; pins and everything written stay. */
export function setSex(v) {
  if (v === state.sex) return;
  commit();
  setTracing(false);
  if (moving) setMoving(false);
  state.solo = null;
  setHover(null);
  state.sex = v;
  dress();
  objs.forEach(unmount);
  objs.clear();
  for (const p of state.pins) if (p.id === 'rChest' || p.id === 'rBreast') [p.id, p.side] = region(...p.p);
  dropOffer(); // its place was on the other body
  sexUI();
  applyOpacity();
  persist();
  findUI();
  if (!$('list').hidden) browse(true);
  genUI();
  refresh();
}
export const sexUI = () => {
  for (const b of $('sex').children) b.setAttribute('aria-pressed', b.dataset.s === state.sex);
  const n = document.createElement('span'),
    l = document.createElement('span'),
    c = document.createElement('span'); // the short form on phones, where the bar is narrow
  n.className = 'sx';
  n.textContent = ui(state.sex);
  l.className = 'long';
  l.textContent = `, ${ui('l_' + state.lang)}`;
  c.className = 'short';
  c.textContent = state.lang.toUpperCase();
  $('who').replaceChildren(n, l, c);
  $('who').setAttribute('aria-label', ui(state.sex) + l.textContent);
};
