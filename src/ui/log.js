import { state } from '../state.ts';
import { ui, score } from '../data/texts.js';
import { label } from '../data/names.js';
import { injName } from '../data/conditions.js';
import { $ } from '../scene/view.js';
import { peelUI } from '../scene/layers.js';
import { sexUI } from '../scene/figure.js';
import { css } from '../pins/store.js';
import { lineText } from '../pins/spread.js';
import { syncPins } from '../pins/markers.js';
import { browse, shownUI } from '../scene/show.js';
import { findUI } from './find.js';
import { draft, entryUI, trailUI, typeList } from './panel.js';
import { dayOf, todayUI } from './trend.js';
import { genUI, histUI } from './health.js';

export function logUI() {
  $('logt').textContent = `${ui('log')}${state.pins.length ? ` (${state.pins.length})` : ''}`;
  $('spots').hidden = !state.pins.length;
  $('log').replaceChildren(
    ...state.pins.map((p, i) => {
      const li = document.createElement('li'),
        n = document.createElement('span'),
        d = document.createElement('div'),
        b = document.createElement('b'),
        m = document.createElement('small');
      li.tabIndex = 0;
      li.dataset.key = p.key;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-current', p === state.sel);
      n.className = 'n';
      const v = p === state.sel ? draft.v : p.v;
      n.textContent = i + 1;
      n.style.background = css(v);
      b.textContent = label(p.id, p.side);
      m.textContent = [
        p.ser.length > 1 && p !== state.sel
          ? `${p.ser[p.ser.length - 2].v} → ${v}/10 (${dayOf(p.ser[p.ser.length - 1].t)})`
          : score(v),
        typeList(p),
      ]
        .filter(Boolean)
        .join(' · ');
      d.append(b, m);
      const j = p === state.sel ? draft.inj : p.inj;
      if (j) {
        const s = document.createElement('small');
        s.textContent = `${j.id ? injName(j.id) : j.own} · ${ui(j.by)}`;
        d.append(s);
      }
      if (p.spread.length) {
        const s = document.createElement('small');
        s.textContent = `${ui('sprl')}: ${lineText(p)}`;
        d.append(s);
      }
      if (p.notes) {
        const s = document.createElement('small');
        s.textContent = p.notes;
        d.append(s);
      }
      li.append(n, d);
      return li;
    }),
  );
}
export function refresh() {
  entryUI();
  todayUI();
  logUI();
  $('bakon').textContent = state.bak ? `${ui('bakat')} ${when(state.bak)}` : ui('bakno');
  if (state.pinGroup) syncPins();
}
/** Language of the app and which names are shown. */
export function setLang(l, n = state.nameIn) {
  state.lang = l;
  state.nameIn = n;
  document.documentElement.lang = l;
  document.title = ui('title');
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = ui(e.dataset.t);
  for (const e of document.querySelectorAll('[data-a]')) e.setAttribute('aria-label', ui(e.dataset.a));
  for (const b of $('lang').children) b.setAttribute('aria-pressed', b.dataset.l === l);
  for (const b of $('namesin').children) b.setAttribute('aria-pressed', b.dataset.n === n);
  shownUI();
  $('hover').hidden = true;
  $('sex').setAttribute('aria-label', ui('body'));
  sexUI();
  peelUI();
  findUI();
  if (!$('list').hidden) browse(true);
  trailUI();
  genUI();
  histUI();
  refresh();
}
export const locale = () => (state.lang === 'de' ? 'de-DE' : undefined);
export const when = (t, o = { dateStyle: 'medium', timeStyle: 'short' }) => new Date(t).toLocaleString(locale(), o);
