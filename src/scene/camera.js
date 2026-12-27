import * as THREE from 'three';
import { state } from '../state.ts';
import { clamp } from '../geometry/math.js';
import { camera, controls, reduced } from './view.js';
import { HOME } from './layers.js';
import { cut } from './cut.js';

/** Glide to a target and a direction, swinging around the body instead of cutting through it. */
export function glide(target, dir, dist) {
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
export const cam = (k) => glide(new THREE.Vector3(0, HOME[1], 0), CAMS[k], HOME[2]);
