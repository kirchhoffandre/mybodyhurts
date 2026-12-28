import * as THREE from 'three';
import { state } from '../state.ts';
import { ui, score } from '../data/texts.js';
import { label } from '../data/names.js';
import { clamp } from '../geometry/math.js';
import { rad } from '../geometry/muscles.js';
import { camera, controls, renderer } from '../scene/view.js';
import { below } from '../scene/layers.js';
import { fit } from '../scene/build.js';
import { render } from '../scene/cut.js';
import { CAMS } from '../scene/camera.js';
import { css } from '../pins/store.js';
import { lineText } from '../pins/spread.js';
import { draw, placePins } from '../pins/markers.js';
import { setHover } from '../scene/picking.js';
import { askLines, commit, typeList } from '../ui/panel.js';
import { dayOf, plot } from '../ui/trend.js';
import { injLine } from '../ui/injuries.js';
import { about } from '../ui/health.js';
import { when } from '../ui/log.js';

export const wrapText = (g, t, w) => {
  const o = [];
  for (const para of String(t).split('\n')) {
    let l = '';
    for (let word of para.split(/\s+/)) {
      while (g.measureText(word).width > w) {
        let k = word.length;
        while (k > 1 && g.measureText(word.slice(0, k)).width > w) k--;
        if (l) {
          o.push(l);
          l = '';
        }
        o.push(word.slice(0, k));
        word = word.slice(k);
      }
      const q = l ? l + ' ' + word : word;
      if (g.measureText(q).width > w) {
        o.push(l);
        l = word;
      } else l = q;
    }
    o.push(l);
  }
  return o;
};
/** One sheet for the doctor: the current view, front and back, with every pin listed below. */
export function compose() {
  commit();
  setHover(null);
  state.move = null;
  const now = camera.position.clone(),
    tgt = controls.target.clone(),
    H0 = 900,
    aNow = clamp(camera.aspect, 0.62, 1.5),
    VW = 580,
    W = Math.round(H0 * aNow) + 2 * VW,
    c = document.createElement('canvas'),
    g = c.getContext('2d'),
    P = 36,
    fnt = (z, w = 400) => (g.font = `${w} ${z}px "Avenir Next","Segoe UI",system-ui,sans-serif`);
  const shots = [
    ['vNow', Math.round(H0 * aNow), now, tgt],
    ...['front', 'back'].map((k) => {
      const t = new THREE.Vector3(0, 0.89, 0);
      return [k, VW, new THREE.Vector3(...CAMS[k]).setLength(1.03 / Math.tan(rad(15))).add(t), t];
    }),
  ];
  const wrap = (t, w) => wrapText(g, t, w);
  const text = (t, z, wt, col, x, y, w, paint) => {
    fnt(z, wt);
    g.fillStyle = col;
    for (const l of wrap(t, w)) {
      y += z * 1.34;
      if (paint) g.fillText(l, x, y - z * 0.3);
    }
    return y;
  };
  const curve = (S, x, y, w, paint) => {
    if (!paint) return y + 140;
    y += 12;
    fnt(15, 600);
    g.fillStyle = '#12292a';
    g.fillText(ui('trend'), x, y + 12);
    const X = x + 26,
      Y = y + 34,
      h = 66,
      W = w - 44,
      Q = plot(S, X, Y, W, h),
      L = Q.length - 1;
    fnt(14);
    g.lineWidth = 1;
    for (const v of [0, 5, 10]) {
      const u = Y + h - (v / 10) * h;
      g.strokeStyle = '#d3dcdb';
      g.beginPath();
      g.moveTo(X, u);
      g.lineTo(X + W, u);
      g.stroke();
      g.fillStyle = '#516667';
      g.textAlign = 'right';
      g.fillText(v, X - 7, u + 5);
    }
    g.textAlign = 'left';
    g.fillText(dayOf(S[0].t), X, Y + h + 20);
    g.textAlign = 'right';
    g.fillText(dayOf(S[L].t), X + W, Y + h + 20);
    g.strokeStyle = '#0f5e5b';
    g.lineWidth = 2.5;
    g.lineJoin = 'round';
    g.beginPath();
    Q.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.stroke();
    Q.forEach((q, i) => {
      if (L < 16 || !i || i === L) {
        g.beginPath();
        g.arc(q[0], q[1], 5, 0, 7);
        g.fillStyle = '#0f5e5b';
        g.fill();
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.stroke();
      }
    });
    fnt(16, 700);
    g.lineWidth = 4;
    for (const i of [0, L]) {
      const q = Q[i],
        u = q[1] < Y + 12 ? q[1] + 22 : q[1] - 10;
      g.textAlign = i ? 'right' : 'left';
      g.strokeStyle = '#fff';
      g.strokeText(S[i].v, q[0] + (i ? 6 : 0), u);
      g.fillStyle = '#12292a';
      g.fillText(S[i].v, q[0] + (i ? 6 : 0), u);
    }
    g.textAlign = 'left';
    return y + 128;
  };
  const item = (p, i, x, y, w, paint) => {
    const top = y;
    if (paint) {
      g.fillStyle = css(p.v);
      g.beginPath();
      g.arc(x + 18, top + 21, 18, 0, 7);
      g.fill();
      g.fillStyle = '#14201f';
      fnt(19, 700);
      g.textAlign = 'center';
      g.fillText(i + 1, x + 18, top + 28);
      g.textAlign = 'left';
    }
    const xx = x + 50,
      ww = w - 50;
    y = text(label(p.id, p.side), 21, 650, '#12292a', xx, y, ww, paint);
    y = text([score(p.v), typeList(p)].filter(Boolean).join(' · '), 19, 500, '#12292a', xx, y, ww, paint);
    if (below(p).length)
      y = text(
        `${ui('beneath')}: ${below(p)
          .map((u) => label(...u))
          .join('; ')}`,
        17,
        400,
        '#516667',
        xx,
        y,
        ww,
        paint,
      );
    if (p.spread.length) y = text(`${ui('sprl')}: ${lineText(p)}`, 18, 500, '#12292a', xx, y, ww, paint);
    for (const [a, b] of askLines(p.ask)) y = text(`${a} ${b}`, 18, 400, '#12292a', xx, y, ww, paint);
    if (p.ser.length > 1) y = curve(p.ser, xx, y, Math.min(ww, 460), paint);
    if (p.inj) y = text(`${ui('injr')}: ${injLine(p.inj)}`, 18, 500, '#12292a', xx, y, ww, paint);
    if (p.notes) y = text(p.notes, 18, 400, '#516667', xx, y, ww, paint);
    return Math.max(y, top + 40) + 18;
  };
  // share the pins out over the columns, in order
  const n = Math.min(3, Math.max(1, state.pins.length)),
    cw = (W - P * (n + 1)) / n,
    hs = state.pins.map((p, i) => item(p, i, 0, 0, cw, false)),
    goal = Math.max(hs.reduce((a, b) => a + b, 0) / n, ...hs),
    cols = [[]];
  let acc = 0;
  state.pins.forEach((p, i) => {
    if (acc && acc + hs[i] * 0.5 > goal && cols.length < n) {
      cols.push([]);
      acc = 0;
    }
    cols[cols.length - 1].push(i);
    acc += hs[i];
  });
  const listH = Math.max(30, ...cols.map((q) => q.reduce((a, i) => a + hs[i], 0))),
    y0 = H0 + P,
    facts = about().map(([h, a]) => `${h}: ${a.join('; ')}`),
    paintFacts = (y, on) => facts.reduce((y, t) => text(t, 20, 600, '#12292a', P, y, W - 2 * P, on) + 6, y),
    genH = facts.length ? paintFacts(0, false) + 10 : 0;
  c.width = W;
  c.height = Math.ceil(y0 + 120 + genH + listH + 50);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  let x = 0;
  renderer.setPixelRatio(1);
  for (const [k, w, pos, t] of shots) {
    renderer.setSize(w, H0, false);
    camera.aspect = w / H0;
    camera.position.copy(pos);
    camera.lookAt(t);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    placePins(true);
    render(k !== 'vNow');
    const bg = g.createRadialGradient(x + w / 2, H0 * 0.42, 0, x + w / 2, H0 * 0.42, H0 * 0.75);
    bg.addColorStop(0, '#2b6663');
    bg.addColorStop(0.5, '#16403f');
    bg.addColorStop(1, '#0c2727');
    g.fillStyle = bg;
    g.fillRect(x, 0, w, H0);
    g.save();
    g.beginPath();
    g.rect(x, 0, w, H0);
    g.clip();
    g.drawImage(renderer.domElement, x, 0);
    g.restore();
    fnt(22, 650);
    g.fillStyle = '#fff';
    g.fillText(ui(k), x + 22, 40);
    x += w;
    if (x < W) {
      g.fillStyle = '#fff';
      g.fillRect(x - 1, 0, 2, H0);
    }
  }
  camera.position.copy(now);
  controls.target.copy(tgt);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  fit();
  controls.update();
  draw();
  text(ui('title'), 32, 700, '#12292a', P, y0, W / 2 - P, true);
  text(
    `${when(Date.now())} · ${ui('body')}: ${ui(state.sex)} · ${ui('more')}`,
    18,
    400,
    '#516667',
    P,
    y0 + 46,
    W / 2,
    true,
  );
  const bw = Math.min(440, W * 0.3),
    bx = W - P - bw,
    gr = g.createLinearGradient(bx, 0, bx + bw, 0);
  for (let i = 1; i <= 10; i++) gr.addColorStop((i - 1) / 9, css(i));
  g.fillStyle = gr;
  g.fillRect(bx, y0 + 12, bw, 14);
  text(ui('scale'), 17, 400, '#516667', bx, y0 + 32, bw, true);
  paintFacts(y0 + 90, true);
  let cx = P;
  for (const q of cols) {
    let y = y0 + 100 + genH;
    for (const i of q) y = item(state.pins[i], i, cx, y, cw, true);
    cx += cw + P;
  }
  if (!state.pins.length) text(ui('none'), 20, 400, '#516667', P, y0 + 100 + genH, W - 2 * P, true);
  text(ui('self'), 16, 400, '#516667', P, c.height - 46, W - 2 * P, true);
  return c;
}
