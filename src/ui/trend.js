import { nameLang, state } from '../state.ts';
import { ui } from '../data/texts.js';
import { LI, label, names } from '../data/names.js';
import { clamp } from '../geometry/math.js';
import { $ } from '../scene/view.js';
import { record, sameDay } from '../pins/clean.js';
import { css, persist } from '../pins/store.js';
import { draft, toast } from './panel.js';
import { chip } from './injuries.js';
import { locale, refresh } from './log.js';

export const dayOf = (t) =>
  new Date(t).toLocaleDateString(
    locale(),
    new Date(t).getFullYear() === new Date().getFullYear()
      ? { day: 'numeric', month: 'short' }
      : { day: 'numeric', month: 'short', year: 'numeric' },
  );
export const plot = (S, x, y, w, h) => {
  const a = S[0].t,
    b = S[S.length - 1].t;
  return S.map((e) => [x + (b > a ? (e.t - a) / (b - a) : 0.5) * w, y + h - (e.v / 10) * h]);
};
const NS = 'http://www.w3.org/2000/svg',
  svg = (t, o, txt) => {
    const e = document.createElementNS(NS, t);
    for (const k in o) e.setAttribute(k, o[k]);
    if (txt != null) e.textContent = txt;
    return e;
  };
/** The pain curve of the open spot. The list below it holds the same values. */
export function trendUI() {
  const S = state.sel.ser.map((e) => ({ ...e })),
    now = Date.now(),
    box = $('trend');
  if (draft.v !== state.sel.v) {
    if (S.length && sameDay(S[S.length - 1].t, now)) S.pop();
    S.push({ t: now, v: draft.v });
  }
  $('keep').hidden = state.isNew || !state.sel.ser.length;
  box.hidden = S.length < 2;
  $('hvals').hidden = state.sel.ser.length < 2;
  box.replaceChildren();
  if (S.length > 1) {
    const W = 330,
      H = 118,
      X = 24,
      Y = 14,
      w = W - X - 16,
      h = H - Y - 22,
      P = plot(S, X, Y, w, h),
      g = svg('svg', {
        viewBox: `0 0 ${W} ${H}`,
        role: 'img',
        'aria-label': `${ui('trend')}: ${S.length > 12 ? S[0].v + ' → ' + S[S.length - 1].v : S.map((e) => `${dayOf(e.t)} ${e.v}`).join(', ')}`,
      }),
      say = document.createElement('p'),
      tip = document.createElement('span'),
      cross = svg('line', { y1: Y, y2: Y + h, stroke: '#516667', 'stroke-width': 1, visibility: 'hidden' }),
      L = P.length - 1;
    say.className = 'say';
    const bb = document.createElement('b');
    bb.textContent = ui('trend');
    say.append(bb);
    tip.id = 'tipv';
    tip.hidden = true;
    for (const v of [0, 5, 10]) {
      const y = Y + h - (v / 10) * h;
      g.append(
        svg('line', { x1: X, x2: X + w, y1: y, y2: y, stroke: '#d3dcdb', 'stroke-width': 1 }),
        svg('text', { x: X - 7, y: y + 4, 'text-anchor': 'end', 'font-size': 11, fill: '#516667' }, v),
      );
    }
    g.append(
      svg('text', { x: X, y: H - 4, 'font-size': 11, fill: '#516667' }, dayOf(S[0].t)),
      svg('text', { x: X + w, y: H - 4, 'text-anchor': 'end', 'font-size': 11, fill: '#516667' }, dayOf(S[L].t)),
      cross,
      svg('polyline', {
        points: P.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '),
        fill: 'none',
        stroke: '#0f5e5b',
        'stroke-width': 2,
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      }),
    );
    P.forEach((q, i) => {
      if (L < 16 || !i || i === L)
        g.append(svg('circle', { cx: q[0], cy: q[1], r: 4, fill: '#0f5e5b', stroke: '#fff', 'stroke-width': 2 }));
    });
    for (const i of [0, L]) {
      const q = P[i];
      g.append(
        svg(
          'text',
          {
            x: q[0] + (i ? 6 : 0),
            y: q[1] < Y + 12 ? q[1] + 18 : q[1] - 8,
            'text-anchor': i ? 'end' : 'start',
            'font-size': 12,
            'font-weight': 700,
            fill: '#12292a',
            stroke: '#fff',
            'stroke-width': 3,
            'paint-order': 'stroke',
          },
          S[i].v,
        ),
      );
    }
    g.onpointermove = g.onpointerdown = (e) => {
      const R = g.getBoundingClientRect(),
        x = ((e.clientX - R.left) / R.width) * W;
      let n = 0;
      P.forEach((q, i) => {
        if (Math.abs(q[0] - x) < Math.abs(P[n][0] - x)) n = i;
      });
      cross.setAttribute('x1', P[n][0]);
      cross.setAttribute('x2', P[n][0]);
      cross.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.textContent = `${dayOf(S[n].t)}: ${S[n].v}/10`;
      tip.style.left = clamp((P[n][0] / W) * 100, 15, 85) + '%';
    };
    g.onpointerleave = () => {
      cross.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    };
    box.append(say, g, tip);
  }
  $('hlist').replaceChildren(
    ...[...state.sel.ser].reverse().map((e) => {
      const d = document.createElement('div'),
        t = document.createElement('span'),
        p = state.sel,
        txt = `${dayOf(e.t)}: ${e.v}/10`;
      t.textContent = txt;
      d.append(t);
      if (p.ser.length > 1) {
        const x = chip(ui('injx'), null, () => {
          const old = p.ser,
            ov = p.v,
            set = (S, v) => {
              const kept = draft.v !== p.v;
              p.ser = S;
              p.v = v;
              p.ed = Date.now();
              if (state.sel === p && !kept) draft.v = v;
              persist();
              refresh();
            },
            S = old.filter((q) => q !== e);
          set(S, S[S.length - 1].v);
          toast(ui('vrem'), () => set(old, ov));
        });
        x.setAttribute('aria-label', `${ui('injx')}: ${txt}`);
        d.append(x);
      }
      return d;
    }),
  );
}
/** Values over time in one line, shortened when there are many. */
export const serLine = (p) => {
  const S = p.ser,
    f = (e) => `${dayOf(e.t)}: ${e.v}`;
  return S.length <= 14 ? S.map(f).join(', ') : [f(S[0]), '…', ...S.slice(-12).map(f)].join(', ');
};
/** A blank slider rests at 5 without a handle. Tapping exactly there changes nothing, so the browser reports no input: do it here.
 `undo` runs when a tap turns out to be scrolling. */
export function firstTap(r, undo) {
  r.addEventListener('pointerup', () => {
    if (r.classList.contains('blank')) r.dispatchEvent(new Event('input', { bubbles: true }));
  });
  r.addEventListener('blank', undo);
}
export function todayUI() {
  const on = !state.sel && state.pins.length > 0,
    t = Date.now();
  $('todays').hidden = !on;
  if (!on) return;
  const done = state.pins.every((p) => p.ser.length && sameDay(p.ser[p.ser.length - 1].t, t));
  $('todaytip').textContent = ui(done ? 'todayok' : 'todayno');
  $('days').replaceChildren(
    ...state.pins.map((p, i) => {
      const d = document.createElement('div'),
        l = document.createElement('label'),
        r = document.createElement('input'),
        o = document.createElement('output'),
        put = () => {
          const v = state.tod[p.key] ?? p.v;
          o.textContent = v ?? '–';
          for (const e of [r, o]) e.classList.toggle('blank', v == null);
          o.style.background = css(v);
          r.setAttribute('aria-valuetext', v == null ? ui('pno') : v ? `${v}/10` : ui('nopain'));
        };
      d.className = 'day';
      r.type = 'range';
      r.min = 0;
      r.max = 10;
      r.step = 1;
      r.value = state.tod[p.key] ?? p.v ?? 5;
      r.id = 'day_' + i;
      l.htmlFor = r.id;
      l.textContent = `${i + 1}. ${nameLang() === 'all' ? names(p.id, p.side)[LI[state.lang]] : label(p.id, p.side)}`;
      r.oninput = () => {
        state.tod[p.key] = +r.value;
        put();
      };
      firstTap(r, () => {
        delete state.tod[p.key];
        put();
      });
      put();
      d.append(l, r, o);
      return d;
    }),
  );
}
export function saveToday() {
  const set = state.pins.filter((p) => (state.tod[p.key] ?? p.v) != null);
  if (!set.length) return toast(ui('todayno'));
  for (const p of set) {
    record(p, state.tod[p.key] ?? p.v);
    p.ed = Date.now();
  }
  state.tod = {};
  persist();
  refresh();
  $('today').open = false;
  toast(ui('daydone'));
}
