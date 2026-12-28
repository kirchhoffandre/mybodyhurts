import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { state } from '../state.ts';
import { clamp } from '../geometry/math.js';
import { geo } from '../geometry/shape.js';
import { layers, mats, structs } from './structs.js';
import { nerveW, tenCut } from './layers.js';

export const $ = (id) => document.getElementById(id),
  view = $('view');
export const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
export let renderer, scene, camera, controls, ray;
export const stage = []; // the floor and its L and R, left out of the PDF
function fibreTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#e2e2e2';
  g.fillRect(0, 0, 256, 256);
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 620; i++) {
    const x = r() * 256,
      y = r() * 256,
      l = 50 + r() * 190,
      w = 0.5 + r() * 1.7,
      a = 0.05 + r() * 0.17;
    g.strokeStyle = r() < 0.55 ? `rgba(70,40,40,${a})` : `rgba(255,255,255,${a * 1.4})`;
    g.lineWidth = w;
    for (const dx of [-256, 0, 256])
      for (const dy of [-256, 0]) {
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.bezierCurveTo(x + dx + r() * 2, y + dy + l * 0.3, x + dx - r() * 2, y + dy + l * 0.6, x + dx, y + dy + l);
        g.stroke();
      }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function initScene() {
  renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  view.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-label', '3D body model');
  renderer.domElement.setAttribute('role', 'img');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
  const key = new THREE.DirectionalLight(0xfff3e6, 2.5),
    fill = new THREE.DirectionalLight(0xcfe6ff, 0.9),
    rim = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(1.4, 1.8, 2.6);
  fill.position.set(-2.4, 0.6, 1.5);
  rim.position.set(-0.8, 1.4, -3);
  const rig = new THREE.Group();
  rig.add(key, fill, rim);
  camera.add(rig);
  scene.add(camera, new THREE.HemisphereLight(0xeaf6f5, 0x4a3a36, 1.15));
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reduced;
  controls.dampingFactor = 0.09;
  controls.minDistance = 0.22;
  controls.maxDistance = 7;
  controls.zoomSpeed = 0.9;
  controls.addEventListener('change', () => {
    const t = controls.target;
    t.set(clamp(t.x, -0.5, 0.5), clamp(t.y, 0, 1.8), clamp(t.z, -0.3, 0.3));
    state.dirty = true;
  });
  ray = new THREE.Raycaster();
  const tex = fibreTexture(),
    two = (o) => {
      const m = new THREE.MeshStandardMaterial(o),
        h = m.clone();
      h.emissive.set(0x1fb8ae);
      h.emissiveIntensity = 0.55;
      return [m, h];
    };
  mats.muscle = two({ vertexColors: true, map: tex, bumpMap: tex, bumpScale: 1.6, roughness: 0.52, metalness: 0 });
  for (const m of mats.muscle) m.onBeforeCompile = tenCut;
  mats.fascia = two({ vertexColors: true, roughness: 0.68 });
  for (const k of ['muscle', 'fascia']) {
    mats[k + 'F'] = mats[k].map((m) => {
      const c = m.clone();
      c.onBeforeCompile = m.onBeforeCompile;
      return c;
    });
    for (const m of mats[k + 'F']) m.transparent = true;
  }
  mats.bone = two({ vertexColors: true, roughness: 0.62 });
  mats.lig = two({ vertexColors: true, map: tex, roughness: 0.5 });
  mats.nerve = two({ color: 0xffc928, roughness: 0.45 });
  for (const m of mats.nerve)
    m.onBeforeCompile = (q) => {
      q.uniforms.uW = nerveW;
      q.vertexShader =
        'uniform float uW;\n' +
        q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=normal*uW;');
    };
  mats.mark = two({ color: 0xf0821e, roughness: 0.5 });
  mats.mark[1].emissive.set(0xffffff);
  mats.mark[1].emissiveIntensity = 0.35;
  mats.bursa = two({ color: 0xf0879a, roughness: 0.35 });
  mats.bursa[1].emissive.set(0xffffff);
  mats.bursa[1].emissiveIntensity = 0.35;
  mats.art = two({ color: 0xd8322b, roughness: 0.4, side: THREE.DoubleSide });
  mats.vein = two({ color: 0x3f6fd6, roughness: 0.4, side: THREE.DoubleSide });
  for (const m of [...mats.art, ...mats.vein]) m.onBeforeCompile = mats.nerve[0].onBeforeCompile;
  for (const k of ['art', 'vein']) {
    mats[k][1].emissive.set(0xffffff);
    mats[k][1].emissiveIntensity = 0.4;
  }
  mats.nerve[1].emissive.set(0xffffff);
  mats.nerve[1].emissiveIntensity = 0.45;
  mats.veil = two({
    color: 0xcfe9ff,
    map: tex,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  mats.veil[1].opacity = 0.72;
  mats.caps = two({
    color: 0xf3b489,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  mats.caps[1].emissiveIntensity = 0.8;
  mats.joint = two({ color: 0xa9e4f2, roughness: 0.25 });
  mats.joint[1].emissive.set(0xffffff);
  mats.joint[1].emissiveIntensity = 0.35;
  mats.fasc = two({
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  mats.fasc[1].emissiveIntensity = 0.8;
  mats.guide = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    roughness: 0.7,
  });
  mats.skin = two({ vertexColors: true, roughness: 0.58 });
  for (const m of mats.skin)
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
  { float fr=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2); gl_FragColor.a=clamp(opacity*0.72+opacity*0.28*step(0.99,opacity)+fr*(1.0-opacity)*min(1.0,opacity*3.0)*0.85,0.0,1.0); }`,
      );
    };
  mats.depth = new THREE.MeshBasicMaterial({
    transparent: true,
    colorWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  for (const [i, k] of ['bone', 'lig', 'muscle', 'skin'].entries()) {
    const g = (layers[k] = new THREE.Group());
    g.userData = { order: i * 10, pre: new THREE.Group(), col: new THREE.Group() };
    g.add(g.userData.pre, g.userData.col);
    scene.add(g);
  }
  // floor disc with R / L marks from the patient's point of view
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 72).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x08201f, transparent: true, opacity: 0.42, depthWrite: false }),
  );
  disc.position.y = -0.004;
  disc.renderOrder = -5;
  scene.add(disc);
  stage.push(disc);
  for (const [t, x] of [
    ['L', 0.34],
    ['R', -0.34],
  ]) {
    const s = textSprite(t, '#ffffff');
    s.position.set(x, 0.035, 0.1);
    s.scale.setScalar(0.075);
    s.material.opacity = 0.85;
    scene.add(s);
    stage.push(s);
  }
}
/** The typeface of the page, for everything that is drawn: numbers, picture and PDF. */
export const FONT = '"Atkinson Hyperlegible Next","Segoe UI",system-ui,sans-serif';
export function textSprite(t, color, size = 84) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.font = `700 ${size}px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(t, 64, 68);
  const x = new THREE.CanvasTexture(c);
  x.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(
    new THREE.SpriteMaterial({ map: x, transparent: true, depthWrite: false, toneMapped: false }),
  );
}
export function addStruct(layer, kind, id, side, g) {
  const m = new THREE.Mesh(geo(g), mats[kind][0]),
    L = layers[layer].userData;
  m.userData = { layer, kind, id, side };
  m.renderOrder = L.order + 1;
  L.col.add(m);
  const p = new THREE.Mesh(m.geometry, mats.depth);
  m.userData.pre = p;
  p.renderOrder = L.order;
  L.pre.add(p);
  structs.push(m);
  return m;
}
