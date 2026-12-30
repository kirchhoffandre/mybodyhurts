import { state } from '../state.ts';
import { ui } from '../data/texts.js';
import { label, match, names } from '../data/names.js';
import { fits } from '../geometry/figure.js';
import { INJ, injName } from '../data/conditions.js';
import { GEN, genName } from '../data/general.js';
import { TRAILS, trailName } from '../data/chains.js';
import { structs } from '../scene/structs.js';
import { $ } from '../scene/view.js';
import { absent } from '../scene/layers.js';
import { hasTen, show } from '../scene/show.js';
import { setTrail, shut } from './panel.js';
import { addGen } from './health.js';

/** What to show for an entry: its main structure, or the skin over it for organs that are not modelled. */
export const injMeshes = (id) => {
  const e = INJ[id];
  return e.st[0] === 'skin'
    ? structs.filter(
        (m) => m.userData.layer === 'skin' && m.userData.part === 0 && (m.userData.side === 'l' || e.at[0] > 0.02),
      )
    : structs.filter((m) => m.userData.id === e.st[0]);
};
export const injSide = (id, m) => (INJ[id].st[0] === 'skin' && INJ[id].at[0] <= 0.02 ? null : m.userData.side);
export const injHits = (q) =>
  Object.keys(INJ)
    .filter((id) => fits(INJ[id]))
    .map((id) => [
      id,
      INJ[id].n.some(
        (n) => n.toLowerCase().startsWith(q) || n.toLowerCase().includes(' ' + q) || n.toLowerCase().includes('(' + q),
      )
        ? 0
        : INJ[id].n.some((n) => n.toLowerCase().includes(q))
          ? 1
          : 9,
    ])
    .filter((e) => e[1] < 9)
    .sort((a, b) => a[1] - b[1])
    .map((e) => e[0]);
export function findUI() {
  const q = $('find').value.trim().toLowerCase(),
    box = $('found');
  box.replaceChildren();
  if (q.length < 2) return;
  const seen = structs.filter((m) => m.userData.id && m.userData.id !== 'fascia' && !absent(m)),
    L = [
      ...seen.map((m) => ({ m, id: m.userData.id })),
      ...seen.filter(hasTen).map((m) => ({ m, id: m.userData.id + '~', t: true })),
    ]
      .map((e) => ({ ...e, k: match(e.id, q) - (e.t ? 0.1 : 0) }))
      .filter((e) => e.k >= -0.1 || names(e.id, e.m.userData.side).some((n) => n.toLowerCase().includes(q)))
      .sort((a, b) => b.k - a.k)
      .slice(0, 12);
  box.append(
    ...L.map(({ m, id, t }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label(id, m.userData.side);
      b.onclick = () => {
        $('find').value = '';
        box.replaceChildren();
        if (state.sel) shut();
        show(m, null, !!t);
      };
      return b;
    }),
  );
  const J = injHits(q)
    .filter((id) => !INJ[id].basic)
    .slice(0, 6)
    .flatMap((id) => injMeshes(id).map((m) => [id, m]));
  box.append(
    ...J.map(([id, m]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = injName(id, injSide(id, m));
      b.onclick = () => {
        $('find').value = '';
        box.replaceChildren();
        if (state.sel) shut();
        show(m, id);
      };
      return b;
    }),
  );
  const C = Object.keys(TRAILS).filter((k) =>
    `${TRAILS[k].en} ${TRAILS[k].de} ${ui('trword')}`.toLowerCase().includes(q),
  );
  box.append(
    ...C.map((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${ui('pLine')}: ${trailName(k)}`;
      b.onclick = () => {
        $('find').value = '';
        box.replaceChildren();
        if (state.sel) shut();
        setTrail(k);
      };
      return b;
    }),
  );
  const Q = Object.keys(GEN)
    .filter((id) => fits(GEN[id]) && GEN[id].n.some((n) => n.toLowerCase().includes(q)))
    .slice(0, 4);
  box.append(
    ...Q.map((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${ui('gen')}: ${genName({ id })}`;
      b.onclick = () => {
        $('find').value = '';
        box.replaceChildren();
        $('extra').open = $('general').open = true;
        if (!state.gen.some((g) => g.id === id)) addGen({ id });
        $('general').scrollIntoView({ block: 'start' });
      };
      return b;
    }),
  );
  if (!L.length && !J.length && !Q.length && !C.length) {
    const e = document.createElement('p');
    e.className = 'tip';
    e.textContent = ui('nofind');
    box.append(e);
  }
}
