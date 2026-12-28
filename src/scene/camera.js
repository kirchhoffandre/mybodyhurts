import * as THREE from 'three';
import { state } from '../state.ts';
import { clamp } from '../geometry/math.js';
import { $, camera, controls, reduced } from './view.js';
import { HOME } from './layers.js';
import { cut } from './cut.js';
import { fit } from './build.js';

/** The view before the camera moved closer by itself. Forgotten as soon as the person moves the camera. */
let back = null;
export const stay = () => {
  back = null;
};
/** Glide to a target and a direction, swinging around the body instead of cutting through it. */
export function glide(target, dir, dist) {
  back = null;
  const o = camera.position.clone().sub(controls.target),
    a = new THREE.Spherical().setFromVector3(o),
    b = new THREE.Spherical().setFromVector3(new THREE.Vector3(...dir));
  {
    const e = cut.ax === 'y' ? 0.1 : 0.25;
    b.phi = clamp(b.phi, e, Math.PI - e);
  }
  let d = b.theta - a.theta;
  d = ((((d + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  state.move = {
    t0: performance.now(),
    ms: reduced ? 1 : 750,
    A: controls.target.clone(),
    B: target.clone(),
    a,
    phi: b.phi,
    dth: d,
    dist,
  };
  state.dirty = true;
}
export function stepMove(now) {
  const m = state.move,
    k = clamp((now - m.t0) / m.ms, 0, 1),
    e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
  controls.target.lerpVectors(m.A, m.B, e);
  const r = m.a.radius * Math.pow(m.dist / m.a.radius, e);
  camera.position
    .setFromSpherical(new THREE.Spherical(r, m.a.phi + (m.phi - m.a.phi) * e, m.a.theta + m.dth * e))
    .add(controls.target);
  if (k === 1) state.move = null;
}
export const CAMS = {
  front: [0, 0.02, 1],
  back: [0, 0.02, -1],
  left: [1, 0.02, 0],
  right: [-1, 0.02, 0],
  reset: [0.34, 0.1, 1],
};
/** The view has a new size. A camera that shows the whole body keeps showing the whole body. */
export function refit() {
  const d = HOME[2];
  fit();
  if (!d || state.move) return;
  const o = from();
  if (Math.abs(o.length() - d) < 0.02) {
    controls.target.y = HOME[1];
    camera.position.copy(controls.target).add(o.setLength(HOME[2]));
  }
}
export const cam = (k) => {
  fit(); // closing the form may just have changed the size of the view
  glide(new THREE.Vector3(0, HOME[1], 0), CAMS[k], HOME[2]);
};

const from = () => camera.position.clone().sub(controls.target);
/** On a phone the body is small: move closer to a new spot, so that one can see whether it is in the right place. */
export function closer(v) {
  const o = from(),
    d = o.length();
  if (cut.ax || d < 1.5) return;
  const b = { t: controls.target.clone(), o, d, home: Math.abs(d - HOME[2]) < 0.05 };
  glide(v, o.toArray(), 1.15);
  back = b;
}
/** Return to where the camera was before. The view has just changed its size, so the overview is measured again. */
export function goBack() {
  if (!back) return;
  const b = back;
  fit();
  if (b.home) glide(new THREE.Vector3(0, HOME[1], 0), b.o.toArray(), HOME[2]);
  else glide(b.t, b.o.toArray(), b.d);
}
export function zoom(k) {
  const m = state.move;
  glide(
    m ? m.B : controls.target,
    from().toArray(),
    clamp((m ? m.dist : from().length()) * k, controls.minDistance, controls.maxDistance),
  );
}
/** Up or down along the body while zoomed in, for everyone who cannot drag with two fingers. */
export function climb(s) {
  const m = state.move,
    d = m ? m.dist : from().length(),
    t = (m ? m.B : controls.target).clone();
  t.y = clamp(t.y + s * d * 0.18, 0, 1.8);
  glide(t, from().toArray(), d);
}
export function zoomUI() {
  const off = from().length() > HOME[2] * 0.8;
  $('zup').hidden = $('zdown').hidden = off;
}
