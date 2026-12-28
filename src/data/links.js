import { nameLang, state } from '../state.ts';
import { bare, isMark } from './kinds.js';
import { DICT } from './terms.js';
import { MARK } from './marks.js';
import { ui } from './texts.js';
import { CONN, LINKED, LINKS, SPOTS } from './connections.js';
import { BRANCH, STEM, VFROM, VTO } from './vessels.js';
import { NERVE, NX, SUPPLIED } from './nerve-supply.js';
import { WRAPPED, WRAPS } from './fascia.js';

/** Groups of parts to show for one structure: [heading, ids]. */
export const linksOf = (id) => {
  id = bare(id);
  const L = LINKS[id],
    K = MARK[id] || LINKED[id];
  return [
    ...(L
      ? L.m
        ? [
            ['rs', L.ids[0]],
            ['re', L.ids[1]],
          ]
        : [[joins(id) ? 'conn' : 'rl', L.ids[0]]]
      : []),
    ['exact', SPOTS[id] || []],
    ...(WRAPS[id]?.length > 1
      ? [
          ['fs1', WRAPS[id][0]],
          ['fs2', WRAPS[id][1]],
        ]
      : [['fcov', WRAPS[id]?.[0] || []]]),
    ['fby', WRAPPED[id] || []],
    ['nvc', (NERVE[id]?.n || []).filter((k) => !NX[k])],
    ['nvf', STEM[id] || []],
    ['nvb', BRANCH[id] || []],
    ['vto', VTO[id] || []],
    ['vfr', VFROM[id] || []],
    ['nvs', SUPPLIED[id] || []],
    ...(K
      ? [
          ['ims', K.s],
          ['ime', K.e],
          ['imp', K.l.filter(isMark)],
          ['iml', K.l.filter((t) => !isMark(t))],
        ]
      : []),
  ].filter((g) => g[1].length);
};
const joins = (id) => {
  const L = LINKS[id];
  return !!L && !L.m && L.ids[0].length > 1 && !/^(bu|lb|sh|ap|ts)[A-Z]/.test(id);
};
export const connWord = (id) => ui(CONN[bare(id)] || joins(bare(id)) ? 'conn' : 'liesat');
export const connects = (id) => {
  id = bare(id);
  const c = CONN[id];
  if (c) return nameLang() === 'all' ? `${c.en} / ${c.de}` : c[state.lang === 'de' ? 'de' : 'en'];
  const L = LINKS[id];
  if (!L || L.m || !L.raw[0].length) return '';
  const one = (i) =>
    L.raw[0]
      .map((t) =>
        t
          .split('-')
          .map((k) => DICT[k][i])
          .join(i === 2 ? ' bis ' : ' to '),
      )
      .join(joins(id) ? ' ↔ ' : ', ');
  return nameLang() === 'all' ? `${one(1)} / ${one(2)}` : one(state.lang === 'de' ? 2 : 1);
};
