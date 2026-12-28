import { state } from '../state.ts';
import { ui } from '../data/texts.js';
import { $ } from '../scene/view.js';
import { setSex, sexUI } from '../scene/figure.js';
import { HK, cleanGen, cleanHist, cleanPins, cleanSer, okTime } from '../pins/clean.js';
import { objs, persist } from '../pins/store.js';
import { unmount } from '../pins/spread.js';
import { commit, shut, toast } from './panel.js';
import { flush, genUI, histUI } from './health.js';
import { refresh, when } from './log.js';

/* The backup file: plain JSON, read back through the same checks as the browser storage. */
const APP = 'body-pain-map',
  FILEV = 1;
export function saveFile() {
  flush();
  commit();
  const t = Date.now(),
    b = new Blob(
      [
        JSON.stringify(
          { app: APP, version: FILEV, saved: t, sex: state.sex, pins: state.pins, gen: state.gen, hist: state.hist },
          null,
          1,
        ),
      ],
      { type: 'application/json' },
    ),
    a = document.createElement('a'),
    u = URL.createObjectURL(b);
  a.href = u;
  a.download = fname().replace('pain-map', 'pain-map-data').replace('.png', '.json');
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  state.bak = t;
  persist();
  refresh();
  toast(ui('baked'));
}
const amount = (P, G, H) => {
  const n = P.length,
    m = G.length + HK.reduce((s, k) => s + H[k].items.length + (H[k].none ? 1 : 0), 0);
  return [
    `${n} ${ui(n === 1 ? 'nspot' : 'nspots')}`,
    ...(m ? [`${m} ${ui(m === 1 ? 'nother1' : 'nother')}`] : []),
  ].join(', ');
};
let incoming = null;
export async function readFile(f) {
  incoming = null;
  let d;
  try {
    if (f.size > 2e7) throw 0;
    d = JSON.parse(await f.text());
    if (!d || d.app !== APP || !Array.isArray(d.pins)) throw 0;
  } catch {
    return toast(ui('badfile'));
  }
  if (d.version > FILEV) return toast(ui('newfile'));
  flush();
  commit();
  const t = okTime(d.saved);
  incoming = { pins: cleanPins(d.pins), gen: cleanGen(d.gen), hist: cleanHist(d.hist), sex: d.sex === 'f' ? 'f' : 'm' };
  $('loadw').textContent = ui('loadw')
    .replace('{d}', t ? when(t) : '?')
    .replace('{a}', amount(incoming.pins, incoming.gen, incoming.hist))
    .replace('{b}', amount(state.pins, state.gen, state.hist));
  $('dload').showModal();
}
/** The same spot in both: values are joined day by day, the rest is taken from where it was edited last. */
function joinPins(A, B) {
  const o = A.map((a) => {
    const b = B.find((q) => q.key === a.key);
    if (!b) return a;
    const ser = cleanSer([...a.ser, ...b.ser], a.v, a.at);
    return { ...(b.ed > a.ed ? b : a), ser, v: ser.at(-1)?.v ?? null };
  });
  return [...o, ...B.filter((b) => !A.some((a) => a.key === b.key))];
}
export function takeIn(add) {
  const n = incoming;
  $('dload').close();
  if (!n) return;
  incoming = null;
  const old = { pins: structuredClone(state.pins), gen: state.gen, hist: state.hist, sex: state.sex },
    put = (d) => {
      shut(false);
      objs.forEach(unmount);
      objs.clear();
      state.tod = {};
      state.pins = d.pins;
      state.gen = d.gen;
      state.hist = d.hist;
      if (d.sex !== state.sex) setSex(d.sex);
      persist();
      genUI();
      histUI();
      sexUI();
      refresh();
    };
  put(
    add
      ? {
          pins: joinPins(state.pins, n.pins),
          gen: cleanGen([...state.gen, ...n.gen]),
          hist: cleanHist(
            Object.fromEntries(
              HK.map((k) => [
                k,
                {
                  none: state.hist[k].none || n.hist[k].none,
                  items: [...state.hist[k].items, ...n.hist[k].items].filter(
                    (j, i, L) =>
                      L.findIndex(
                        (q) => q.a.toLowerCase() === j.a.toLowerCase() && q.b.toLowerCase() === j.b.toLowerCase(),
                      ) === i,
                  ),
                },
              ]),
            ),
          ),
          sex: state.sex,
        }
      : n,
  );
  toast(ui('loaded'), () => put(old));
}
export const fname = () => {
  const d = new Date(),
    z = (n) => String(n).padStart(2, '0');
  return `pain-map-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.png`;
};
export const download = () => {
  const a = document.createElement('a');
  a.href = state.shotUrl;
  a.download = fname();
  document.body.append(a);
  a.click();
  a.remove();
};
