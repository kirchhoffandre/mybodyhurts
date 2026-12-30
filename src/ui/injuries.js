import { suggestButton } from './suggest.js';
import { state } from '../state.ts';
import { ui } from '../data/texts.js';
import { INJ, injName } from '../data/conditions.js';
import { INFO, WARN } from '../data/condition-info.js';
import { AID } from '../data/condition-help.js';
import { common } from '../data/lookup.js';
import { region } from '../geometry/regions.js';
import { $ } from '../scene/view.js';
import { cleanInj } from '../pins/clean.js';
import { injHits } from './find.js';
import { draft, wide } from './panel.js';
import { logUI } from './log.js';

/** One line describing the injury entry of a pin. */
export function injLine(j) {
  return [j.id ? injName(j.id) : j.own, ui(j.by), ui(j.when), j.g ? `${ui('gr')} ${j.g}` : '', j.date, j.how]
    .filter(Boolean)
    .join(' · ');
}
export function chip(text, on, click, cls) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  if (on != null) b.setAttribute('aria-pressed', on);
  if (cls) b.className = cls;
  b.onclick = click;
  return b;
}
export function infoBox(id) {
  const e = INFO[id],
    L = state.lang === 'de' ? 'de' : 'en',
    d = document.createElement('div');
  d.className = 'info';
  const add = (b, t, c) => {
    const p = document.createElement('p');
    if (c) p.className = c;
    if (b) {
      const x = document.createElement('b');
      x.textContent = b + ' ';
      p.append(x);
    }
    p.append(t);
    d.append(p);
  };
  add('', e[L][0]);
  add(ui('signs'), e[L][1]);
  const tone = (u) => (u === 'E' ? 'now' : u === 'U' ? 'soon' : '');
  add(ui('help'), ui('h' + e.u), tone(e.u));
  for (const k of [...e.x].sort((a, b) => 'EUST'.indexOf(WARN[a].u) - 'EUST'.indexOf(WARN[b].u)))
    if (!WARN[k].sx || WARN[k].sx === (INJ[id].sx || state.sex)) add(ui('x' + WARN[k].u), WARN[k][L], tone(WARN[k].u));
  add(ui('aid'), AID[id][L]);
  d.append(...suggestButton(injName(id)));
  return d;
}
function suggestion(id) {
  const d = document.createElement('div'),
    on = state.reading === id,
    n = chip(
      injName(id),
      null,
      () => {
        state.reading = on ? '' : id;
        injUI();
        const q = document.querySelector(`#injpick .nm[data-id="${id}"]`);
        q?.focus({ preventScroll: true });
        q?.parentElement.scrollIntoView({ block: 'nearest' });
      },
      'nm',
    ),
    kind = document.createElement('span'),
    a = chip(ui('add'), null, () => choose({ id }), 'add');
  d.className = 'sug';
  n.dataset.id = id;
  n.setAttribute('aria-expanded', on);
  a.setAttribute('aria-label', `${ui('add')}: ${injName(id)}`);
  kind.className = 'kind';
  kind.textContent = ui('k' + INJ[id].k);
  d.append(n, kind, a);
  if (on) d.append(infoBox(id));
  return d;
}
function choose(v) {
  draft.inj = cleanInj(v);
  $('injfind').value = '';
  injUI();
  logUI();
  $('injname').scrollIntoView({ block: 'nearest' });
}
/** Text of an emergency warning, its first sentence bold. Left alone if unchanged, so that it is read out only once. */
export function alarm(id, text) {
  if ($(id).textContent === text) return;
  const b = document.createElement('b'),
    i = text.search(/[.:] /) + 1 || text.length;
  b.textContent = text.slice(0, i);
  $(id).replaceChildren(b, text.slice(i));
}
/** Emergency notes by area. Pain in the chest or the belly can be an emergency: said at the top, whatever else is filled in. */
const notes = (R, sex) => {
  const f = sex === 'f';
  if (['rChest', 'rBreast', 'rStern', 'rSideT'].includes(R)) return f ? ['chest', 'chestf'] : ['chest'];
  if (R === 'rEpi') return f ? ['chest', 'chestf', 'belly'] : ['chest', 'belly'];
  if (R === 'rUmb') return ['belly', 'bellyU'];
  if (R === 'rFlank') return ['belly', 'bellyU', 'flank'];
  if (R === 'rHypo') return f ? ['lowf', 'bellyU'] : ['belly', 'bellyU', 'lowm'];
  return ['rGroin', 'rUro'].includes(R) ? ['low' + sex] : [];
};
export function warnUI() {
  const L = notes(region(...state.sel.p)[0], state.sex);
  $('chest').hidden = !L.length;
  if (L.length) alarm('chest', L.map((k) => ui(k)).join(' '));
}
export function injUI() {
  if (!state.sel) return;
  const j = draft.inj;
  $('injset').hidden = !j;
  $('injpick').hidden = !!j;
  if (j) {
    $('injname').textContent = j.id ? injName(j.id) : j.own;
    $('injinfo').replaceChildren(...(j.id ? [infoBox(j.id)] : []));
    const set = (box, key, L) => {
      const at = [...$(box).children].indexOf(document.activeElement);
      $(box).replaceChildren(
        ...L.map(([v, t]) =>
          chip(t, j[key] === v, () => {
            j[key] = key === 'g' && j.g === v ? 0 : v;
            injUI();
            logUI();
          }),
        ),
      );
      $(box).children[at]?.focus();
    };
    set('injby', 'by', [
      ['dx', ui('dx')],
      ['sus', ui('sus')],
    ]);
    set('injwhen', 'when', [
      ['now', ui('now')],
      ['past', ui('past')],
    ]);
    $('injgw').hidden = !(j.own || INJ[j.id].g);
    set(
      'injgrade',
      'g',
      [1, 2, 3].map((g) => [g, ui('g' + g)]),
    );
    for (const [id, k] of [
      ['injdate', 'date'],
      ['injhow', 'how'],
    ]) {
      if ($(id).value !== j[k]) $(id).value = j[k];
      $(id).placeholder = ui(k === 'date' ? 'sinceph' : 'howph');
    }
    return;
  }
  const C = common(state.sel).all,
    all = wide.inj || C.length <= 7,
    h = document.createElement('div'),
    d = document.createElement('div');
  h.className = 'f';
  h.textContent = ui('cic');
  d.append(...(all ? C : C.slice(0, 6)).map(suggestion));
  if (!all)
    d.append(
      chip(
        ui('showmore'),
        null,
        () => {
          wide.inj = true;
          injUI();
        },
        'more',
      ),
    );
  $('injlist').replaceChildren(h, d);
  const t = $('injfind').value.trim(),
    q = t.toLowerCase();
  $('injfound').replaceChildren(
    ...(q.length < 2
      ? []
      : [...injHits(q).slice(0, 8).map(suggestion), chip(`${ui('own')} “${t}”`, null, () => choose({ own: t }))]),
  );
}
