import * as THREE from 'three';
import { state } from './state.ts';
/* The order matters: later tables add to earlier ones. */
import './data/kinds.js';
import './data/terms.js';
import './data/marks.js';
import './data/small-parts.js';
import './data/texts.js';
import './data/connections.js';
import './data/names.js';
import './geometry/math.js';
import './geometry/shape.js';
import './geometry/body.js';
import './geometry/figure.js';
import './geometry/muscles.js';
import './geometry/skeleton.js';
import './data/attachments.js';
import './geometry/attachments.js';
import './data/tendons.js';
import './data/conditions.js';
import './data/condition-info.js';
import './data/condition-help.js';
import './data/general.js';
import './geometry/diaphragm.js';
import './data/nerves.js';
import './data/vessels.js';
import './data/nerve-supply.js';
import './data/movements.js';
import './data/fascia.js';
import './data/chains.js';
import './data/joints.js';
import './data/links.js';
import './data/lookup.js';
import './scene/structs.js';
import './geometry/sheets.js';
import './geometry/paths.js';
import './geometry/skull.js';
import './geometry/regions.js';
import { $, camera, controls, initScene, scene } from './scene/view.js';
import { HOME, applyOpacity } from './scene/layers.js';
import { build, fit } from './scene/build.js';
import { dress, sexUI } from './scene/figure.js';
import './scene/cut.js';
import { CAMS, stepMove, zoomUI } from './scene/camera.js';
import './pins/clean.js';
import { restore } from './pins/store.js';
import './pins/spread.js';
import { draw, haloTexture, rimTexture } from './pins/markers.js';
import { hover } from './scene/picking.js';
import './pins/place.js';
import './scene/show.js';
import './ui/find.js';
import './ui/panel.js';
import './ui/trend.js';
import './ui/injuries.js';
import './ui/health.js';
import { refresh, setLang } from './ui/log.js';
import './report/text.js';
import './report/image.js';
import './report/pdf.js';
import './ui/files.js';
import './ui/sheet.js';
import { wire } from './ui/wire.js';

function loop_(now) {
  requestAnimationFrame(loop_);
  if (state.move) {
    stepMove(now);
    state.dirty = true;
  }
  if (controls.update()) state.dirty = true;
  if (state.queued) {
    hover(state.queued);
    state.queued = null;
  }
  if (state.dirty) {
    state.dirty = false;
    zoomUI();
    draw();
  }
}
export async function start() {
  try {
    initScene();
  } catch {
    $('loadt').textContent = 'This browser could not start WebGL, which the 3D model needs.';
    document.querySelector('#load i').hidden = true;
    return;
  }
  restore();
  // numbers, picture and PDF are drawn with it; without it they fall back to a font of the device
  await document.fonts.load('700 16px "Atkinson Hyperlegible Next"').catch(() => {});
  state.haloTex = haloTexture();
  state.rimTex = rimTexture();
  state.pinGeo = new THREE.SphereGeometry(1, 28, 20);
  state.pinGroup = new THREE.Group();
  scene.add(state.pinGroup);
  wire();
  setLang(state.lang);
  sexUI();
  await build();
  if (state.sex === 'f') dress();
  fit();
  controls.target.set(0, HOME[1], 0);
  camera.position
    .set(...CAMS.reset)
    .setLength(HOME[2])
    .add(controls.target);
  controls.update();
  applyOpacity();
  refresh();
  $('load').hidden = true;
  requestAnimationFrame(loop_);
}
