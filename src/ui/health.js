import { state } from '../state.ts';
import { ui } from '../data/texts.js';
import { fits } from '../geometry/figure.js';
import { GEN, genName } from '../data/general.js';
import { GENAID } from '../data/condition-help.js';
import { $ } from '../scene/view.js';
import { HK, cleanGen, cleanHist } from '../pins/clean.js';
import { persist } from '../pins/store.js';
import { toast } from './panel.js';
import { chip } from './injuries.js';

export const genLine = (j) => `${genName(j)} (${ui(j.by)})`;
export const histLine = (k, j) => (j.b ? `${j.a} (${j.b})` : j.a);
/** Sections of the reports that concern the person: [heading, lines]. Unanswered ones are left out. */
export const about = () => [
  ...(state.gen.length ? [[ui('gen'), state.gen.map(genLine)]] : []),
  ...HK.filter((k) => state.hist[k].none || state.hist[k].items.length).map((k) => [
    ui(k),
    state.hist[k].none ? [ui(k + 'r')] : state.hist[k].items.map((j) => histLine(k, j)),
  ]),
];
function setHist(k, v) {
  state.hist = cleanHist({ ...state.hist, [k]: v });
  persist();
  histUI();
}
export function addHist(k) {
  const a = $('a_' + k),
    b = $('b_' + k),
    x = a.value.trim(),
    y = b.value.trim(),
    I = state.hist[k].items;
  if (!x) {
    if (y) a.focus();
    return;
  }
  if (I.length >= 40) {
    toast(ui('gfull').replace('30', '40'));
    return;
  }
  a.value = b.value = '';
  if (!I.some((j) => j.a.toLowerCase() === x.toLowerCase() && j.b.toLowerCase() === y.toLowerCase()))
    setHist(k, { items: [...I, { a: x, b: y }] });
}
/** Typed but not added yet: take it along, so it is not missing from a report. */
export function flush() {
  $('genadd').onclick();
  HK.forEach(addHist);
}
const histCount = () => HK.reduce((s, k) => s + state.hist[k].items.length, 0);
/** The closed section says how much is in it, so that nothing written there is forgotten. */
function extraUI() {
  const n = state.gen.length + histCount();
  $('extrah').textContent = ui('extra') + (n ? ` (${n})` : '');
}
export function histUI() {
  const n = histCount();
  extraUI();
  $('histh').textContent = ui('hist') + (n ? ` (${n})` : '');
  for (const k of HK) {
    const I = state.hist[k].items;
    $('l_' + k).replaceChildren(
      ...I.map((j, i) => {
        const d = document.createElement('div'),
          t = document.createElement('span'),
          x = chip(ui('injx'), null, () => {
            setHist(k, { items: I.filter((_, n) => n !== i) });
            toast(histLine(k, j), () => {
              const L = [...state.hist[k].items];
              L.splice(i, 0, j);
              setHist(k, { items: L });
            });
            $('a_' + k).focus();
          });
        d.className = 'row1';
        t.textContent = histLine(k, j);
        x.setAttribute('aria-label', `${ui('injx')}: ${histLine(k, j)}`);
        d.append(t, x);
        return d;
      }),
    );
    if (!I.length) {
      const d = document.createElement('div');
      d.className = 'chips';
      d.append(
        chip(ui(k + 'n'), state.hist[k].none, () => {
          setHist(k, { none: !state.hist[k].none, items: [] });
          $('l_' + k)
            .querySelector('button')
            .focus();
        }),
      );
      $('l_' + k).append(d);
    }
  }
}
function setGen(a) {
  state.gen = cleanGen(a);
  persist();
  genUI();
}
export function addGen(v) {
  if (state.gen.length >= 30) toast(ui('gfull'));
  else setGen([...state.gen, { by: 'sus', ...v }]);
}
export function genUI() {
  extraUI();
  $('genh').textContent = ui('gen') + (state.gen.length ? ` (${state.gen.length})` : '');
  $('genset').replaceChildren(
    ...state.gen.map((j, i) => {
      const d = document.createElement('div'),
        b = document.createElement('b'),
        c = document.createElement('div');
      d.className = 'gen';
      b.textContent = genName(j);
      c.className = 'chips';
      c.append(
        ...['dx', 'sus'].map((v, n) =>
          chip(ui(v), j.by === v, () => {
            setGen(state.gen.map((g, k) => (k === i ? { ...g, by: v } : g)));
            $('genset').children[i].querySelectorAll('button')[n].focus();
          }),
        ),
        chip(
          ui('injx'),
          null,
          () => {
            const old = state.gen;
            setGen(state.gen.filter((_, k) => k !== i));
            toast(genName(j), () => setGen(old));
            $('genh').focus();
          },
          'rm',
        ),
      );
      c.lastChild.setAttribute('aria-label', `${ui('injx')}: ${genName(j)}`);
      d.append(b, c);
      if (j.id) {
        const h = document.createElement('p'),
          x = document.createElement('b');
        h.className = 'aid';
        x.textContent = ui('aid') + ' ';
        h.append(x, GENAID[j.id][state.lang === 'de' ? 'de' : 'en']);
        d.append(h);
      }
      return d;
    }),
  );
  $('genlist').replaceChildren(
    ...['m', 'o'].flatMap((k) => {
      const L = Object.keys(GEN).filter(
          (id) => GEN[id].k === k && fits(GEN[id]) && !state.gen.some((g) => g.id === id),
        ),
        h = document.createElement('div'),
        d = document.createElement('div');
      if (!L.length) return [];
      h.className = 'f';
      h.textContent = ui('g' + k);
      d.className = 'chips';
      d.append(...L.map((id) => chip(genName({ id }), null, () => addGen({ id }))));
      return [h, d];
    }),
  );
}
