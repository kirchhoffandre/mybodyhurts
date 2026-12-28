import { state } from '../state.ts';
import { isBursa, isFasc, isJoint, isMark, isNerve, isVeil, isVess } from '../data/kinds.js';
import { DICT, DISCS } from '../data/terms.js';
import { ui } from '../data/texts.js';
import { clamp, step, wave } from '../geometry/math.js';
import { ALSO_DEEP, DEEPM, MUSCLES } from '../geometry/muscles.js';
import { EXTRA } from '../geometry/attachments.js';
import { NOTEN, TEND, TNAME } from '../data/tendons.js';
import { TRAILS } from '../data/chains.js';
import { layers, mats, op, structs } from './structs.js';
import { SHEETS } from '../geometry/sheets.js';
import { $ } from './view.js';
import { cut, cutShow } from './cut.js';
import { hovered } from './picking.js';
import { hasTen } from './show.js';
import { trailUI } from '../ui/panel.js';

export const PRESET = {
    pAll: [30, 100, 100, 100],
    pSkin: [100, 0, 0, 0],
    pMuscle: [0, 100, 0, 0],
    pBone: [0, 0, 100, 0],
    pLig: [14, 0, 100, 100],
    pTend: [14, 100, 100, 100],
    pNerv: [14, 0, 30, 100],
    pVess: [14, 0, 30, 100],
    pFasc: [14, 100, 100, 100],
    pJoint: [14, 0, 100, 100],
    pXray: [14, 0, 100, 0],
    pLine: [14, 100, 100, 100],
  },
  OPS = ['skin', 'muscle', 'bone', 'lig'];
export const setOps = (a) => {
  state.trail = '';
  state.boneWas = null;
  OPS.forEach((k, i) => (op[k] = a[i]));
  setPeel(a[1] ? 0 : 3);
};
/* Muscles are peeled from outside to inside: 0 all in place, 1 surface muscles gone, 2 deep ones gone as well, 3 none left.
   In between, the outer layer fades over the next one. op.muscle only says whether any muscle is left. */
export let peel = 0;
export const setPeel = (v) => {
    peel = v;
    op.muscle = v < 3 ? 100 : 0;
  },
  level = () => Math.min(3, Math.round(peel) + 1);
/* One bar from outside to inside: 0 skin, 1 muscles, 2 and 3 the deeper ones, 4 bones. Between 0 and 1 the skin fades, after that muscles are peeled. */
export const DEPTHS = ['d0', 'd1', 'd2', 'd3', 'd4'],
  depthOf = () => (op.skin > 60 || (op.skin > 30 && !peel) ? (100 - op.skin) / 70 : 1 + peel);
export function setDepth(v) {
  state.solo = state.boneWas = null;
  state.trail = '';
  state.tendV = state.nervV = state.vessV = state.fascV = state.jointV = false;
  setPeel(Math.max(0, v - 1));
  op.skin = Math.round(v < 1 ? 100 - 70 * v : 30 - (16 / 3) * (v - 1));
  op.bone = 100;
  op.lig = v < 4 ? 100 : 0;
  applyOpacity();
}
/** How solid a muscle is right now, 0 to 1. */
export const alpha = (u) => {
  const d = u.depth ?? 1;
  return state.tendV && !peel && !state.solo
    ? 1
    : !d || (d > 1 && !peel)
      ? 0
      : clamp((ALSO_DEEP.has(u.id) ? 2 : d) - peel, 0, 1);
};
/** The same for any structure, in the percent the sliders use; from 40 on it takes the click. */
export const solid = (m) =>
  state.solo || state.trail ? 100 : m.userData.layer === 'muscle' ? alpha(m.userData) * 80 : op[m.userData.layer];
for (const id of [
  ...MUSCLES.map((m) => m[0]),
  ...DEEPM.map((m) => m[0]),
  ...SHEETS.map((m) => m[0]),
  'diaphragma',
  ...EXTRA.filter((e) => e[4] !== 'L').map((e) => e[0]),
])
  if (!NOTEN.has(id) && id !== 'patLig' && DICT[id]) {
    const n = DICT[id];
    DICT[id + '~'] = TNAME[id] || [n[0] + ', tendo', n[1] + ', tendon', n[2] + ', Sehne'];
  }
const inTrail = (u) => {
  const t = TRAILS[state.trail];
  return (
    t.has.has(u.id) &&
    (state.trailS === 'b' ||
      !u.side ||
      u.side === (t.has.get(u.id) ? (state.trailS === 'l' ? 'r' : 'l') : state.trailS))
  );
};
const JOINTX = [
  'lbGlen',
  'lbAcet',
  'tmjDisc',
  'lgMenMed',
  'lgMenLat',
  'lgTransGen',
  'lgACL',
  'lgPCL',
  'lgCapFem',
  'lgTransAcet',
  'lgTFCC',
  'lgSymph',
  ...DISCS,
];
/** Connective tissue shown elsewhere too, which belongs to the fascia view. */
const FASCX = [
  'itb',
  'plantar',
  'tsLumb',
  'tsPalm',
  'tsBiceps',
  'tsGalea',
  'tsAlba',
  'achilles',
  'patLig',
  'lgRetExtF',
  'lgRetFlexF',
  'lgRetFib',
];
export const nerveW = { value: 0 }; // only the nerves, on a faint skeleton; from far away they are drawn a little thicker
/** The cremaster is only well developed in men. */
export const absent = (m) => state.sex === 'f' && m.userData.id === 'cremaster';
/** What lies beneath a pin, as far as the body shown has it. */
export const below = (p) => p.under.filter((u) => state.sex !== 'f' || u[0] !== 'cremaster');
/** Is this structure on screen (and so clickable) right now? */
export const shown = (m) => {
  const u = m.userData;
  if (absent(m)) return false;
  if (state.solo) return m === state.solo;
  if (state.trail) return inTrail(u);
  // solid skin hides all of it, also where a muscle lies a hair above the skin
  if (op.skin === 100 && u.layer !== 'skin' && !cut.ax) return false;
  if (isMark(u.id) && (op.muscle > 0 || op.lig >= 40 || state.tendV || state.nervV || state.vessV)) return false;
  if (isBursa(u.id) && (op.muscle > 0 || state.fascV || state.jointV)) return false;
  if (isJoint(u.id) ? !state.jointV : state.jointV && u.layer === 'lig' && !JOINTX.includes(u.id)) return false;
  if (
    (isFasc(u.id) !== state.fascV && (state.fascV ? u.layer === 'lig' && !FASCX.includes(u.id) : true)) ||
    (state.fascV && u.id === 'platysma')
  )
    return false;
  if (
    (isVeil(u.id) && !state.tendV) ||
    (isNerve(u.id) !== state.nervV && (state.nervV ? u.layer === 'lig' : true)) ||
    (isVess(u.id) !== state.vessV && (state.vessV ? u.layer === 'lig' : true))
  )
    return false;
  if (!(op[u.layer] > 0)) return false;
  if (
    state.tendV &&
    ((u.layer === 'lig' && !TEND.includes(u.id)) ||
      u.kind === 'fascia' ||
      (u.layer === 'muscle' && !TEND.includes(u.id) && !hasTen(m)))
  )
    return false;
  return u.layer !== 'muscle' || alpha(u) > 0;
};
export const HOME = [0, 0.9, 4]; // overview: target x, target height, distance
/** In the tendon view the red part of a muscle is cut away and the rest drawn blue, like ligaments on bone. */
export function tenCut(q) {
  q.uniforms.uTen = tenU;
  q.fragmentShader =
    'uniform float uTen;\n' +
    q.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
  if(uTen>.5){if(vColor.g<.5*vColor.r)discard;diffuseColor.rgb=vec3(.028,.238,.745)*(.75+.35*sampledDiffuseColor.r);}`,
    );
}
const tenU = { value: 0 };
/** Without muscles, ligaments lie on bare bone of nearly the same colour: draw them blue there. */
export const ligView = () =>
  !state.nervV &&
  !state.vessV &&
  !state.fascV &&
  op.lig >= 40 &&
  (state.solo ? state.solo.userData.layer === 'lig' : op.muscle === 0);
function tintLigs() {
  const on = ligView() || (state.tendV && !state.solo);
  tenU.value = state.tendV ? 1 : 0;
  for (const [i, m] of mats.lig.entries()) {
    if (m.vertexColors === on) {
      m.vertexColors = !on;
      m.needsUpdate = true;
    }
    m.color.set(on ? (i ? 0xffffff : 0x2f86e0) : 0xffffff);
    if (i) {
      m.emissive.set(on ? 0xffffff : 0x1fb8ae);
      m.emissiveIntensity = on ? 0.35 : 0.55;
    }
  }
  // the patellar ligament is shaped to lie flush with the muscles; on bare bone it goes back to the kneecap and shin
  for (const m of structs)
    if (m.userData.id === 'patLig')
      for (const o of [m, m.userData.pre]) {
        const k = on ? 0.68 : 1;
        o.scale.x = k;
        o.position.set((m.userData.side === 'r' ? -0.1 : 0.1) * (1 - k), on ? 0.004 : 0, on ? -0.0135 : 0);
        o.updateMatrixWorld();
      }
}
/** Peeling muscles use see-through materials and are drawn after the solid ones beneath them. */
const fading = (m) => !state.solo && !state.trail && m.userData.layer === 'muscle' && alpha(m.userData) < 0.995;
export const matOf = (m) => mats[m.userData.kind + (fading(m) ? 'F' : '')][m === hovered ? 1 : 0];
export function applyOpacity() {
  const one = !!(state.solo || state.trail);
  cancelAnimationFrame(state.cutLater);
  cutShow();
  tintLigs();
  for (const m of [...mats.muscleF, ...mats.fasciaF]) m.opacity = 1 - (peel % 1);
  for (const k in layers) {
    const o = one && k !== 'skin' ? 1 : op[k] / 100,
      g = layers[k],
      tr = o < 0.995;
    g.visible = o > 0;
    g.userData.pre.visible = tr;
    for (const kind of k === 'muscle' ? ['muscle', 'fascia'] : k === 'bone' ? ['bone', 'mark'] : [k])
      for (const m of mats[kind]) {
        if (m.transparent !== tr) {
          m.transparent = tr;
          m.needsUpdate = true;
        }
        m.opacity = o;
      }
    for (const m of g.userData.col.children)
      if (k !== 'skin') {
        const on = shown(m),
          guide = one && k === 'bone' && !on && !m.userData.cart && !isMark(m.userData.id);
        m.visible = on || !!guide;
        m.userData.pre.visible = on && m.userData.kind !== 'fasc' && m.userData.kind !== 'caps';
        if (k === 'muscle') {
          const f = fading(m);
          m.userData.pre.visible = on && f && !state.tendV;
          m.renderOrder = f ? 23 : 21;
          m.userData.pre.renderOrder = f ? 22 : 20;
        }
        m.material = guide ? mats.guide : matOf(m);
      }
    if (k === 'muscle') g.userData.pre.visible = true;
    if (one) {
      g.visible = k !== 'skin';
      for (const m of mats[k].flat()) m.opacity = 1;
      if (k === 'skin') {
        g.visible = true;
        g.userData.pre.visible = false;
        for (const m of mats.skin.flat()) {
          if (!m.transparent) {
            m.transparent = true;
            m.needsUpdate = true;
          }
          m.opacity = 0.16;
        }
      }
    }
    if (k === 'lig') {
      const l = document.querySelector('label[for=o-lig]'),
        w =
          state.jointV && !state.solo
            ? 'pJoint'
            : state.fascV && !state.solo
              ? 'pFasc'
              : state.nervV && !state.solo
                ? 'pNerv'
                : state.vessV && !state.solo
                  ? 'pVess'
                  : state.tendV && !state.solo
                    ? 'pTend'
                    : 'lig';
      l.dataset.t = w;
      l.textContent = ui(w);
      for (const m of [...mats.nerve, ...mats.art, ...mats.vein, ...mats.bursa, ...mats.joint]) {
        if (m.transparent !== o < 0.995) {
          m.transparent = o < 0.995;
          m.needsUpdate = true;
        }
        m.opacity = o;
      }
      for (const [i, m] of mats.fasc.entries()) m.opacity = (i ? 0.75 : 0.42) * o;
      for (const [i, m] of mats.caps.entries()) m.opacity = (i ? 0.6 : 0.34) * o;
    }
    if (k !== 'muscle') {
      $('o-' + k).value = op[k];
      $('v-' + k).textContent = op[k] + '%';
    }
  }
  peelUI();
  $('vstip').hidden = !state.vessV || !!state.solo;
  for (const b of $('presets').querySelectorAll('button'))
    b.setAttribute(
      'aria-pressed',
      PRESET[b.dataset.p].every((v, i) => !state.solo && v === op[OPS[i]]) &&
        (b.dataset.p === 'pTend') === state.tendV &&
        (b.dataset.p === 'pNerv') === state.nervV &&
        (b.dataset.p === 'pVess') === state.vessV &&
        (b.dataset.p === 'pFasc') === state.fascV &&
        (b.dataset.p === 'pJoint') === state.jointV &&
        (b.dataset.p === 'pLine') === !!state.trail &&
        (peel === 0 || peel === 3),
    );
  $('solo').hidden = !one && !cut.ax;
  trailUI();
  state.dirty = true;
}
export const peelUI = () => {
  const t = ui(['dSurf', 'dDeep', 'dDeepest', 'mNone'][Math.round(peel)]);
  $('o-muscle').value = peel * 100;
  $('o-muscle').setAttribute('aria-valuetext', t);
  $('v-muscle').textContent = t;
  const d = depthOf(),
    // a view of its own, such as only the nerves, has no place on the bar
    own = !!(state.solo || state.trail || state.tendV || state.nervV || state.vessV || state.fascV || state.jointV);
  $('depth').value = d * 100;
  $('depth').setAttribute('aria-valuetext', ui(DEPTHS[Math.round(d)]));
  $('deep').classList.toggle('off', own);
  for (const [i, b] of [...$('stops').children].entries())
    b.setAttribute('aria-pressed', !own && Math.abs(d - i) < 0.03);
};
export const paint = (g, fn) => {
  g.col = [];
  for (let i = 0; i < g.pos.length; i += 3) g.col.push(...fn(g.pos[i], g.pos[i + 1], g.pos[i + 2]));
  return g;
};
export const skinCol = (x, y, z) => {
  const a = Math.abs(x);
  let r = 0.56,
    g = 0.3,
    b = 0.195;
  const n = 1 + wave(x, y, z) * 0.035;
  let w = 0;
  const near = (p, s) => (w = Math.max(w, Math.exp(-((a - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2) / (s * s))));
  near([0.1, 0.507, 0.05], 0.045);
  near([0.279, 1.13, -0.06], 0.03);
  near([0.045, 1.655, 0.075], 0.026);
  near([0.0795, 1.67, -0.01], 0.028);
  near([0, 1.655, 0.11], 0.016);
  w *= 0.4;
  if (a > 0.3 && y < 0.8) w = Math.max(w, 0.4);
  if (y < 0.06 && z > 0.12) w = Math.max(w, 0.4);
  let d = 0,
    ln = 0;
  if (z > 0.07 && a < 0.03) {
    const e = 1 - (a / 0.0225) ** 2;
    if (e > 0) {
      const q = (y - 1.6222) / (0.0088 * Math.sqrt(e));
      const l = 1 - step(0.75, 1.05, Math.abs(q));
      w = Math.max(w, 0.55 * l);
      d = 0.38 * l;
      ln = l * Math.exp(-(((y - 1.6222) / 0.0013) ** 2));
    }
  }
  const nip = state.sex === 'f' ? 0 : Math.exp(-(((a - 0.092) ** 2 + (y - 1.305) ** 2) / (0.0095 * 0.0095)));
  if (z > 0.03) d = Math.max(d, nip * 0.75);
  if (z > 0.06 && a > 0.017 && a < 0.046) {
    const t = (a - 0.0315) / 0.0145;
    ln = Math.max(ln, Math.exp(-(((y - (1.6795 + t * t * 0.0035)) / 0.0013) ** 2)) * (1 - step(0.8, 1, Math.abs(t))));
  }
  const br =
    Math.exp(-(((y - 1.7075 - (a < 0.035 ? a * 0.12 : 0.0042 - (a - 0.035) * 0.3)) / 0.0034) ** 2)) *
    step(0.01, 0.014, a) *
    (1 - step(0.046, 0.053, a));
  r = r * (1 + 0.06 * w) * (1 - 0.16 * d);
  g = g * (1 - 0.2 * w) * (1 - 0.36 * d);
  b = b * (1 - 0.18 * w) * (1 - 0.3 * d);
  const q = (z > 0.04 ? 1 - Math.max(0.62 * br, 0.6 * ln) : 1) * n;
  return [r * q, g * q, b * q];
};
