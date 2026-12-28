import { nameLang, state } from '../state.ts';
import { bare, isNerve, isVess } from '../data/kinds.js';
import { ASK, SIDE, typeName, ui } from '../data/texts.js';
import { LI, label, names } from '../data/names.js';
import { supplies } from '../data/vessels.js';
import { nerveLine } from '../data/nerve-supply.js';
import { DOES, MOVES } from '../data/movements.js';
import { TRAILS, trailName } from '../data/chains.js';
import { connWord, connects, linksOf } from '../data/links.js';
import { op, structs } from '../scene/structs.js';
import { $, reduced } from '../scene/view.js';
import { PRESET, absent, applyOpacity, below, setOps, shown, solid } from '../scene/layers.js';
import { cutOff } from '../scene/cut.js';
import { cam, goBack, refit } from '../scene/camera.js';
import { cleanAsk, cleanInj, record } from '../pins/clean.js';
import { css, persist } from '../pins/store.js';
import { setTracing, spreadUI, tracing } from '../pins/spread.js';
import { setHover } from '../scene/picking.js';
import { moving, setMoving } from '../pins/place.js';
import { dropOffer, reveal, show, shownUI } from '../scene/show.js';
import { trendUI } from './trend.js';
import { chip, injUI, warnUI } from './injuries.js';
import { refresh } from './log.js';
import { closeSheet } from './sheet.js';

export let draft = { v: null, types: [], notes: '', inj: null, ask: cleanAsk() },
  wide = {},
  toastT;
export function toast(t, undo) {
  const el = $('toast');
  el.firstElementChild.textContent = t;
  el.lastElementChild.hidden = !undo;
  el.lastElementChild.textContent = ui('undo');
  el.lastElementChild.onclick = () => {
    undo();
    el.hidden = true;
  };
  el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (el.hidden = true), undo ? 7000 : 3500);
}
/** Edits are never lost: leaving a pin stores what was typed. */
export function commit() {
  if (!state.sel) return;
  const face = () => JSON.stringify([state.sel.v, state.sel.types, state.sel.notes, state.sel.inj, state.sel.ask]),
    was = face();
  if (draft.v !== state.sel.v) record(state.sel, draft.v);
  Object.assign(state.sel, {
    types: [...draft.types],
    notes: draft.notes.trim(),
    inj: cleanInj(draft.inj),
    ask: cleanAsk(draft.ask),
  });
  if (face() !== was) state.sel.ed = Date.now();
  persist();
}
/** On a phone the form gets most of the screen while it is filled in; drawing and moving need the body. */
export function roomUI() {
  const c = document.body.classList,
    on = !!state.sel && !tracing && !moving;
  if (c.contains('form') !== on) {
    c.toggle('form', on);
    refit(); // at once: the next tap may come before the browser reports the new size
  }
  if (!state.sel || tracing) goBack();
}
/** After the form is closed by hand: show the list, with the focus on its spot. */
export function toList(p) {
  const a = document.querySelector('aside'),
    li = p && $('log').querySelector(`[data-key="${p.key}"]`);
  a.scrollTop = 0;
  (li || a).focus({ preventScroll: true });
  li?.scrollIntoView({ block: 'nearest' });
}
let named = false;
export function open(p, fresh = false, byName = false) {
  named = byName;
  if (moving) setMoving(false);
  if (tracing) setTracing(false);
  closeSheet();
  const m =
    !fresh && p.layer !== 'skin' && structs.find((q) => q.userData.id === bare(p.id) && q.userData.side === p.side);
  if (m && (!shown(m) || solid(m) < 40 || (op.skin > 60 && !state.solo))) reveal(m);
  if (state.sel && state.sel !== p) commit();
  dropOffer();
  state.sel = p;
  state.isNew = fresh;
  draft = { v: p.v, types: [...p.types], notes: p.notes, inj: p.inj ? { ...p.inj } : null, ask: cleanAsk(p.ask) };
  wide = {};
  $('since').value = p.ask.since;
  $('ask').open = askCount(p.ask) > 0;
  $('hvals').open = false;
  $('notes').value = p.notes;
  $('injfind').value = '';
  $('injury').open = true;
  state.reading = '';
  refresh();
  const a = document.querySelector('aside');
  a.scrollTo?.({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
}
export function shut(save = true) {
  if (moving) setMoving(false);
  if (tracing) setTracing(false);
  if (save) commit();
  state.sel = null;
  state.isNew = false;
  refresh();
}
/** Close: a new spot in which nothing was entered was probably a stray tap and is not kept. */
export function closeEntry() {
  const p = state.sel,
    empty =
      state.isNew &&
      !named &&
      draft.v == null &&
      !draft.types.length &&
      !draft.notes.trim() &&
      !draft.inj &&
      !askCount(draft.ask) &&
      !p.spread.length;
  if (!empty) {
    shut();
    return toList(p);
  }
  if (moving) setMoving(false);
  remove(p, 'dropped');
  toList();
}
export function remove(p, said = 'deleted') {
  if (tracing) setTracing(false);
  delete state.tod[p.key];
  const i = state.pins.indexOf(p);
  if (i < 0) return;
  if (state.sel === p) {
    commit();
    state.sel = null;
  }
  state.pins.splice(i, 1);
  persist();
  refresh();
  toast(ui(said), () => {
    state.pins.splice(Math.min(i, state.pins.length), 0, p);
    persist();
    refresh();
  });
}
export const askCount = (q) => (q.since ? 1 : 0) + Object.keys(ASK).filter((k) => q[k].length).length,
  two = (t) => t[state.lang === 'de' ? 1 : 0];
/** The answered questions of a spot as [question, answer]. */
export const askLines = (q) => [
  ...(q.since ? [[ui('psince'), q.since]] : []),
  ...Object.keys(ASK)
    .filter((k) => q[k].length)
    .map((k) => [two(ASK[k].t), q[k].map((o) => two(ASK[k].o[o])).join(', ')]),
];
function askUI() {
  const n = askCount(draft.ask);
  $('askh').textContent = ui('ask') + (n ? ` · ${n}/5` : '');
  $('since').placeholder = ui('psinceph');
  const at = document.activeElement?.dataset?.ask;
  $('askq').replaceChildren(
    ...Object.keys(ASK).flatMap((k) => {
      const h = document.createElement('div'),
        d = document.createElement('div'),
        A = ASK[k];
      h.className = 'f';
      h.id = 'q_' + k;
      h.textContent = two(A.t);
      d.className = 'chips';
      d.setAttribute('role', 'group');
      d.setAttribute('aria-labelledby', h.id);
      d.append(
        ...Object.keys(A.o).map((o) => {
          const on = draft.ask[k].includes(o),
            lone = ['same', 'none'],
            b = chip(two(A.o[o]), on, () => {
              const L = draft.ask[k];
              draft.ask[k] = on
                ? L.filter((x) => x !== o)
                : !A.m || lone.includes(o)
                  ? [o]
                  : [...L.filter((x) => !lone.includes(x)), o];
              askUI();
            });
          b.dataset.ask = k + o;
          return b;
        }),
      );
      return [h, d];
    }),
  );
  if (at) $('askq').querySelector(`[data-ask="${at}"]`)?.focus();
}
export const typeList = (p) => p.types.map(typeName).join(', ');
/** The parts fixed to the marked one, as buttons that show them in the model. */
function partChips(ids) {
  const c = document.createElement('div');
  c.className = 'chips';
  for (const id of new Set(ids)) {
    const ms = structs.filter((m) => m.userData.id === id && !absent(m)),
      sd = state.sel.side || (state.sel.p[0] < 0 ? 'r' : 'l'),
      m = ms.find((m) => m.userData.side === sd) || ms[0];
    if (!m) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label(id);
    b.onclick = () => {
      shut();
      show(m);
    };
    c.append(b);
  }
  return c;
}
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
function linkUI() {
  const G = linksOf(state.sel.id),
    n = G.reduce((a, g) => a + new Set(g[1]).size, 0),
    box = $('linksb');
  $('links').hidden = !n;
  $('linksh').textContent = `${ui(isNerve(state.sel.id) ? 'nvrel' : isVess(state.sel.id) ? 'vsrel' : 'rel')} (${n})`;
  box.replaceChildren();
  for (const [k, ids] of G) box.append(el('div', ui(k), 'f'), partChips(ids));
  const R = Object.keys(TRAILS).filter((k) => TRAILS[k].has.has(bare(state.sel.id)));
  if (R.length) {
    const c = document.createElement('div');
    c.className = 'chips';
    for (const k of R)
      c.append(
        chip(trailName(k), null, () => {
          shut();
          setTrail(k);
        }),
      );
    $('links').hidden = false;
    box.append(el('div', ui('trin'), 'f'), c);
  }
}
/** Show one chain alone. One that crosses the middle starts with a single side, which is easier to follow. */
export function setTrail(id, side) {
  cutOff();
  const same = state.trail === id;
  side ??= same ? state.trailS : TRAILS[id].x ? 'l' : 'b';
  state.solo = null;
  state.tendV = state.nervV = state.vessV = state.fascV = state.jointV = false;
  setHover(null);
  setOps(PRESET.pLine);
  state.trail = state.lastTrail = id;
  state.trailS = side;
  applyOpacity();
  persist();
  closeSheet();
  if (!same) {
    cam(TRAILS[id].cam);
    $('trail').scrollIntoView({ block: 'nearest' });
  }
}
let trailWas = '';
export function trailUI() {
  const box = $('trail'),
    now = [state.trail, state.trailS, state.lang, state.nameIn, state.sex].join();
  box.hidden = !state.trail;
  if (now === trailWas) return;
  trailWas = now;
  if (!state.trail) return;
  const t = TRAILS[state.trail],
    de = state.lang === 'de',
    tx = (o) => (nameLang() === 'all' ? `${o.en} / ${o.de}` : o[de ? 'de' : 'en']);
  $('trpick').replaceChildren(
    ...Object.keys(TRAILS).map((k) => chip(trailName(k), k === state.trail, () => setTrail(k))),
  );
  $('trsides').replaceChildren(
    ...['b', 'l', 'r'].map((k) =>
      chip(k === 'b' ? ui('trboth') : SIDE[k][de ? 2 : 1], k === state.trailS, () => setTrail(state.trail, k)),
    ),
  );
  $('trev').textContent = `${ui('trev')}: ${tx(t.ev)}${t.x ? ' ' + ui('trx') : ''}`;
  $('trlist').replaceChildren(
    ...t.st.map((q) => {
      const li = document.createElement('li'),
        c = document.createElement('div');
      c.className = 'chips';
      for (const m of q.m) {
        const want = (state.trailS === 'r') !== m.x ? 'r' : 'l',
          s = structs.filter((o) => o.userData.id === m.id),
          o = s.find((o) => o.userData.side === want) || s[0];
        if (o)
          c.append(
            chip(label(m.id), null, () => {
              if (state.sel) shut();
              show(o);
            }),
          );
      }
      li.append(el('b', tx(q)), c);
      return li;
    }),
  );
}
const moveName = (k) =>
  nameLang() === 'all' ? `${MOVES[k].en} / ${MOVES[k].de}` : MOVES[k][state.lang === 'de' ? 'de' : 'en'];
/** For each movement of a muscle, its main one first: who helps and who does the opposite. */
function moveUI() {
  const id = bare(state.sel.id),
    rank = (k) => MOVES[k].m.indexOf(id),
    M = [...(DOES[id] || [])].sort((x, y) => rank(x) - rank(y)),
    box = $('movesb');
  $('moves').hidden = !M.length;
  $('movesh').textContent = `${ui('mov')} (${M.length})`;
  box.replaceChildren();
  for (const k of M) {
    const v = MOVES[k],
      w = v.m.filter((t) => t !== id),
      a = (MOVES[v.opp]?.m || []).filter((t) => t !== id);
    box.append(el('b', moveName(k)));
    if (w.length) box.append(el('div', ui('mwith'), 'f'), partChips(w));
    if (a.length) box.append(el('div', ui('magn'), 'f'), partChips(a));
    if (v.opp === '=') box.append(el('p', ui('mself'), 'tip'));
  }
  if (M.length) box.append(el('p', ui('movtip'), 'tip'));
}
export function entryUI() {
  const f = $('entry');
  f.hidden = !state.sel;
  shownUI();
  roomUI();
  if (!state.sel) return;
  $('etitle').textContent = state.isNew ? ui('newp') : `${ui('editp')} ${state.pins.indexOf(state.sel) + 1}`;
  const n = names(state.sel.id, state.sel.side),
    L = nameLang() === 'all' ? [...new Set(n)] : [n[LI[nameLang()]]];
  $('name').textContent = L[0];
  $('alt').textContent = L.slice(1).join(' / ');
  $('alt').hidden = L.length < 2;
  $('conn').hidden = !connects(state.sel.id);
  $('conn').textContent = `${connWord(state.sel.id)}: ${connects(state.sel.id)}`;
  warnUI();
  linkUI();
  moveUI();
  $('nby').hidden = !nerveLine(state.sel.id);
  $('nby').textContent = `${ui('nby')}: ${nerveLine(state.sel.id)}`;
  $('supp').hidden = !supplies(state.sel.id);
  $('supp').textContent = `${ui('supp')}: ${supplies(state.sel.id)}`;
  $('under').hidden = !below(state.sel).length;
  $('under').textContent = `${ui('beneath')}: ${below(state.sel)
    .map((u) => label(...u))
    .join('; ')}`;
  $('about').hidden = [...$('about').children].slice(1).every((e) => e.hidden);
  $('int').min = state.isNew ? 1 : 0;
  const blank = draft.v == null;
  $('int').value = draft.v ?? 5;
  $('int').setAttribute('aria-valuetext', blank ? ui('pno') : draft.v ? `${draft.v}/10` : ui('nopain'));
  $('int').classList.toggle('blank', blank);
  $('val').classList.toggle('blank', blank);
  $('unset').hidden = !blank;
  $('val').textContent = draft.v ?? '–';
  $('val').style.background = css(draft.v);
  $('int').style.setProperty('--c', css(draft.v));
  $('save').textContent = ui(state.isNew ? 'save' : 'update');
  $('notes').placeholder = ui('ph');
  for (const b of $('types').children) {
    b.textContent = typeName(b.dataset.k);
    b.setAttribute('aria-pressed', draft.types.includes(b.dataset.k));
  }
  spreadUI();
  askUI();
  trendUI();
  injUI();
}
