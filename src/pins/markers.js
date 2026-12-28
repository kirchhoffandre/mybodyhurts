import * as THREE from 'three';
import { state } from '../state.ts';
import { clamp, step } from '../geometry/math.js';
import { toBody, toBodyN } from '../geometry/figure.js';
import { camera, controls, textSprite } from '../scene/view.js';
import { nerveW } from '../scene/layers.js';
import { render } from '../scene/cut.js';
import { css, objs } from './store.js';
import { dropLine, lineMesh, lineOf, rim, unmount, wide_ } from './spread.js';
import { draft } from '../ui/panel.js';

export function haloTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'),
    r = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,.95)');
  r.addColorStop(0.35, 'rgba(255,255,255,.42)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
/** White disc with a fine dark edge: keeps a spot apart from muscle, bone and skin alike. */
export function rimTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.beginPath();
  g.arc(64, 64, 58, 0, 7);
  g.fillStyle = '#fff';
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = '#0c2727';
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function syncPins() {
  for (const [k, o] of objs)
    if (!state.pins.some((p) => p.key === k)) {
      unmount(o);
      objs.delete(k);
    }
  state.pins.forEach((p, i) => {
    let o = objs.get(p.key);
    const n = i + 1;
    if (!o) {
      const nw = toBodyN(p.p, p.n, p.layer),
        g = new THREE.Group(),
        ball = new THREE.Mesh(state.pinGeo, new THREE.MeshStandardMaterial({ roughness: 0.3, transparent: true })),
        ghost = new THREE.Mesh(
          state.pinGeo,
          new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0.16,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          }),
        ),
        halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: state.haloTex,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          }),
        ),
        edge = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: state.rimTex,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          }),
        ),
        ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.75, 0.13, 10, 44),
          new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true }),
        );
      ghost.renderOrder = 39;
      halo.renderOrder = 38;
      ball.renderOrder = 40;
      ring.renderOrder = 41;
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...nw));
      edge.renderOrder = 39.5;
      edge.scale.setScalar(3);
      halo.scale.setScalar(6.2);
      g.position.set(...toBody(p.p, p.layer));
      ball.userData.pin = p.key;
      g.add(halo, ghost, edge, ball, ring);
      state.pinGroup.add(g);
      o = { g, ball, ghost, halo, edge, ring, nw, n: 0 };
      objs.set(p.key, o);
    }
    if (o.n !== n) {
      if (o.num) {
        o.g.remove(o.num);
        o.num.material.map.dispose();
      }
      o.num = textSprite(String(n), '#0d1d1d', n > 9 ? 74 : 92);
      o.num.material.depthTest = false;
      o.num.scale.setScalar(2.1);
      o.num.renderOrder = 42;
      o.g.add(o.num);
      o.n = n;
    }
    const v = p === state.sel ? draft.v : p.v,
      c = new THREE.Color(css(v));
    o.ball.material.color.copy(c);
    o.ball.material.emissive.copy(c);
    o.ball.material.emissiveIntensity = 0.38;
    o.ghost.material.color.copy(c);
    o.halo.material.color.copy(c);
    o.ring.visible = p === state.sel;
    const L = lineOf(p);
    if (o.line && o.line.k !== L?.k) dropLine(o);
    if (L && !o.line) {
      o.line = lineMesh(L);
      state.pinGroup.add(o.line.g);
    }
    if (o.line) for (const m of o.line.g.children) if (!m.userData.rim) m.material.color.copy(c);
  });
  state.dirty = true;
}
export const tv = {};
export function placePins(hideFar = false) {
  // keep pins readable at any zoom, and fade the ones on the far side
  const d = tv.d || (tv.d = new THREE.Vector3());
  wide_.value = clamp(camera.position.distanceTo(controls.target) * 0.0014, 0.0009, 0.0046);
  rim.value = wide_.value * 1.55;
  nerveW.value = clamp((camera.position.distanceTo(controls.target) - 0.7) * 0.0007, 0, 0.0022);
  for (const p of state.pins) {
    const l = objs.get(p.key)?.line;
    if (l) {
      l.ghost.visible = !hideFar;
      l.tip.scale.setScalar(wide_.value * 2.6);
    }
    const o = objs.get(p.key);
    if (!o) continue;
    d.copy(camera.position).sub(o.g.position);
    const dist = d.length(),
      f = (d.x * o.nw[0] + d.y * o.nw[1] + d.z * o.nw[2]) / dist,
      s = clamp(dist * 0.0066, 0.0045, 0.024);
    o.g.scale.setScalar(s);
    const a = step(-0.12, 0.12, f);
    o.num.material.opacity = a;
    o.edge.material.opacity = a;
    o.halo.material.opacity = 0.12 + 0.68 * a;
    o.ghost.material.opacity = hideFar ? 0 : 0.16 + 0.3 * a;
    o.g.visible = !hideFar || a > 0.02;
  }
}
export function draw() {
  placePins();
  render();
}
