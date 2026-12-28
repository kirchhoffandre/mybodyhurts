import * as THREE from 'three';
import { state } from '../state.ts';
import { isCaps, isFasc, isNerve, isVeil, isVess } from '../data/kinds.js';
import { ui } from '../data/texts.js';
import { fromBody, fromBodyN, toBody, toBodyN } from '../geometry/figure.js';
import { $ } from '../scene/view.js';
import { cleanAsk, cleanInj, newKey } from './clean.js';
import { objs, persist } from './store.js';
import { setTracing, tracing, unmount } from './spread.js';
import { beneath, identify } from '../scene/picking.js';
import { commit, open, roomUI, toast } from '../ui/panel.js';
import { refresh } from '../ui/log.js';
import { PHONE } from '../ui/sheet.js';
import { closer } from '../scene/camera.js';

/** Position and direction of a hit, in the space the model was built in. */
const place = (h) => {
  const layer = h.object.userData.layer,
    p = fromBody(h.point.toArray(), layer).map((v) => +v.toFixed(5));
  return { p, n: fromBodyN(p, h.face.normal.toArray(), layer).map((v) => +v.toFixed(4)), layer };
};
function locate(p, h) {
  Object.assign(p, place(h));
  [p.id, p.side] = identify(h);
  const w = isVeil(p.id) || isNerve(p.id) || isVess(p.id) || isFasc(p.id) || isCaps(p.id);
  p.under = h.cut
    ? []
    : beneath(toBody(p.p), toBodyN(p.p, p.n), w ? 'muscle' : p.layer, w ? -1 : (h.object.userData.depth ?? 1));
}
/** Put the selected pin somewhere else and keep what was written. */
export function moveTo(h) {
  setMoving(false);
  commit();
  const o = objs.get(state.sel.key);
  if (o) {
    unmount(o);
    objs.delete(state.sel.key);
  }
  locate(state.sel, h);
  persist();
  refresh();
}
export function setMoving(v) {
  if (v && tracing) setTracing(false);
  moving = v;
  $('move').setAttribute('aria-pressed', v);
  roomUI();
  if (v) toast(ui('movehint'));
}
export let moving = false;
/** `named`: marked by name with a button, so never a stray tap. */
export function drop(h, injId, named = false) {
  commit();
  const t = Date.now(),
    p = {
      key: newKey(),
      v: null, // not stated until the person sets it
      ser: [],
      ask: cleanAsk(),
      spread: [],
      types: [],
      notes: '',
      inj: injId ? cleanInj({ id: injId }) : null,
      at: t,
      ed: t,
    };
  locate(p, h);
  state.pins.push(p);
  open(p, true, named);
  persist();
  if (named) $('int').focus({ preventScroll: true });
  else if (PHONE.matches) closer(new THREE.Vector3(...toBody(p.p, p.layer)));
}
