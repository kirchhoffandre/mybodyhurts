import * as THREE from 'three';
import { state } from '../state.ts';
import { ui, score } from '../data/texts.js';
import { label } from '../data/names.js';
import { V, clamp } from '../geometry/math.js';
import { body } from '../geometry/body.js';
import { toBody, toBodyN } from '../geometry/figure.js';
import { rad } from '../geometry/muscles.js';
import { $, camera, controls, renderer, stage } from '../scene/view.js';
import { below } from '../scene/layers.js';
import { fit } from '../scene/build.js';
import { render } from '../scene/cut.js';
import { CAMS } from '../scene/camera.js';
import { css, objs } from '../pins/store.js';
import { lineText } from '../pins/spread.js';
import { draw, placePins } from '../pins/markers.js';
import { setHover } from '../scene/picking.js';
import { askLines, commit, toast, typeList } from '../ui/panel.js';
import { dayOf, plot } from '../ui/trend.js';
import { injLine } from '../ui/injuries.js';
import { flush, genLine, histLine } from '../ui/health.js';
import { refresh, when } from '../ui/log.js';
import { wrapText } from './image.js';
import { fname } from '../ui/files.js';

/* ---- One A4 page as a PDF, written here without any library: a picture of the page, with the same words laid invisibly over it so they can be searched and copied. All lengths in points. */
export const A4 = [595.28, 841.89],
  PM = 34,
  PV = ['front', 'back', 'left', 'right'];
const FITS = [
  { z: 9.6, im: 236, n: 2, under: 1, curve: 1, ask: 1, note: 99 },
  { z: 8.9, im: 226, n: 2, under: 1, curve: 1, ask: 1, note: 99 },
  { z: 8.9, im: 214, n: 2, curve: 1, ask: 1, note: 99 },
  { z: 8.2, im: 200, n: 2, curve: 1, ask: 1, note: 99 },
  { z: 7.8, im: 190, n: 3, curve: 1, ask: 1, note: 5 },
  { z: 7.4, im: 176, n: 3, curve: 1, ask: 1, note: 2 },
  { z: 7, im: 165, n: 3, curve: 1, ask: 1, note: 1 },
  { z: 7.2, im: 165, n: 3, ask: 1, note: 2 },
  { z: 7, im: 165, n: 3, ask: 1, note: 1 },
  { z: 7, im: 165, n: 3, note: 1 },
];
/** Which spots a side shows, and where on the picture (0–1). Each spot is on the side it faces most, and on others where nothing hides it. */
export function pdfMarks(dirs) {
  const M = state.pins.map((p) => {
    const n = toBodyN(p.p, p.n, p.layer),
      f = dirs.map((d) => V.dot(n, d)),
      best = f.indexOf(Math.max(...f)),
      free = (d) => {
        for (let t = 0.035; t < 0.7; t += 0.012)
          if (body(...V.add(V.add(p.p, p.n, 0.008), d, t)) < -0.004) return false;
        return true;
      };
    return dirs.map((d, i) => i === best || (f[i] > 0.3 && free(d)));
  });
  return (i) => state.pins.map((p, k) => k).filter((k) => M[k][i]);
}
/** The four sides on white, w × h points each. */
export function pdfPics(w, h, S) {
  commit();
  setHover(null);
  state.move = null;
  const now = camera.position.clone(),
    tgt = controls.target.clone(),
    T = new THREE.Vector3(0, 0.89, 0),
    o = [];
  for (const m of stage) m.visible = false;
  for (const q of objs.values()) q.g.visible = false;
  const see = pdfMarks(PV.map((k) => V.norm([...CAMS[k]])));
  renderer.setPixelRatio(1);
  try {
    for (const k of PV) {
      const c = document.createElement('canvas');
      c.width = Math.round(w * S);
      c.height = Math.round(h * S);
      renderer.setSize(c.width, c.height, false);
      camera.aspect = w / h;
      camera.position
        .set(...CAMS[k])
        .setLength(0.97 / Math.tan(rad(15)))
        .add(T);
      camera.lookAt(T);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      placePins(true);
      for (const q of objs.values()) q.g.visible = false;
      render(true);
      c.marks = see(PV.indexOf(k)).map((i) => {
        const v = new THREE.Vector3(...toBody(state.pins[i].p, state.pins[i].layer)).project(camera);
        return [i, (v.x + 1) / 2, (1 - v.y) / 2];
      });
      c.getContext('2d').drawImage(renderer.domElement, 0, 0);
      o.push(c);
    }
  } finally {
    for (const m of stage) m.visible = true;
    for (const q of objs.values()) q.g.visible = true;
    camera.position.copy(now);
    controls.target.copy(tgt);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    fit();
    controls.update();
    refresh();
    draw();
  }
  return o;
}
/** Lay the page out, choosing the roomiest version that fits. Returns the canvas, its words and what had to be left out. */
function pdfPage(pics, who, S) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    [PW, PH] = A4,
    W = PW - 2 * PM,
    ink = '#12292a',
    soft = '#516667',
    words = [];
  c.width = Math.round(PW * S);
  c.height = Math.round(PH * S);
  g.scale(S, S);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, PW, PH);
  let cut = false;
  const fnt = (z, w = 400) => (g.font = `${w} ${z}px "Avenir Next","Segoe UI",system-ui,sans-serif`),
    put = (t, x, y, z, al = 'left') => {
      g.textAlign = al;
      g.fillText(t, x, y);
      const w = g.measureText(t).width;
      words.push([t, al === 'right' ? x - w : al === 'center' ? x - w / 2 : x, y, z, w]);
      g.textAlign = 'left';
    };
  const say = (t, z, wt, col, x, y, w, on, max = 999) => {
    fnt(z, wt);
    let L = wrapText(g, t, w);
    if (L.length > max) {
      cut = true;
      L = L.slice(0, max);
      let l = L[max - 1];
      while (l && g.measureText(l + ' …').width > w) l = l.slice(0, -1);
      L[max - 1] = l + ' …';
    }
    for (const l of L) {
      y += z * 1.3;
      if (on) {
        g.fillStyle = col;
        put(l, x, y - z * 0.3, z);
      }
    }
    return y;
  };
  const rule = (y, x = PM, w = W, col = '#d3dcdb') => {
    g.fillStyle = col;
    g.fillRect(x, y, w, 0.6);
  };
  // head
  let y = PM;
  fnt(19, 700);
  g.fillStyle = ink;
  put(ui('pdfh'), PM, y + 15, 19);
  fnt(9);
  g.fillStyle = soft;
  put(when(Date.now(), { dateStyle: 'long', timeStyle: 'short' }), PM + W, y + 14, 9, 'right');
  y += 38;
  const slot = (k, v, x, w) => {
    fnt(9, 600);
    g.fillStyle = ink;
    put(`${ui(k)}:`, x, y, 9);
    const a = x + g.measureText(`${ui(k)}:`).width + 5;
    if (!v) return rule(y + 2, a, x + w - a, '#7d8f90');
    let z = 11;
    fnt(z);
    while (z > 6 && g.measureText(v).width > x + w - a) {
      z -= 0.5;
      fnt(z);
    }
    put(v, a, y, z);
  };
  slot('pn', who.name, PM, W * 0.58);
  slot('pb', who.born, PM + W * 0.62, W * 0.38);
  y += 12;
  rule(y);
  y += 5;
  // what concerns the person
  const F = ['med', 'alg', 'gen', 'ops'].map((k) => ({
      k,
      A:
        k === 'gen'
          ? state.gen.map(genLine)
          : state.hist[k].none
            ? [ui(k + 'r')]
            : state.hist[k].items.map((j) => histLine(k, j)),
    })),
    LW = 132,
    facts = (z, y, on) => {
      for (const f of F) {
        const t = [...f.A, ...(f.more ? [ui('pmore').replace('{n}', f.more)] : [])].join('; ') || ui('pno'),
          a = say(ui(f.k), z, 650, ink, PM, y, LW - 8, on),
          b = say(t, z, f.A.length ? 500 : 400, f.A.length ? ink : soft, PM + LW, y, W - LW, on);
        y = Math.max(a, b) + 2.5;
      }
      return y;
    };
  const FH = 175;
  let fz = [9.6, 8.8, 8, 7.4].find((z) => facts(z, 0, false) <= FH);
  if (!fz) {
    fz = 7.4;
    while (facts(fz, 0, false) > FH) {
      const f = F.reduce((a, b) => (b.A.join('').length > a.A.join('').length ? b : a));
      if (!f.A.length) break;
      f.A.pop();
      f.more = (f.more || 0) + 1;
      cut = true;
    }
  }
  y = facts(fz, y, true) + 3;
  rule(y);
  y += 6;
  // the spots, measured first
  const item = (p, i, x, y, w, C, on) => {
    const z = C.z,
      top = y,
      R = z * 0.86,
      X = x + R * 2 + 6,
      ww = w - R * 2 - 6,
      line = (t, wt, col, m, q = z) => {
        y = say(t, q, wt, col, X, y, ww, on, m);
      };
    if (on) {
      g.fillStyle = css(p.v);
      g.beginPath();
      g.arc(x + R, top + R + 0.6, R, 0, 7);
      g.fill();
      fnt(z * 0.94, 700);
      g.fillStyle = '#14201f';
      put(String(i + 1), x + R, top + R + 0.6 + z * 0.33, z * 0.94, 'center');
    }
    line(label(p.id, p.side), 700, ink, 99, z * 1.06);
    line([score(p.v), typeList(p)].filter(Boolean).join(' · '), 600, ink);
    if (C.under && below(p).length)
      line(
        `${ui('beneath')}: ${below(p)
          .map((u) => label(...u))
          .join('; ')}`,
        400,
        soft,
        99,
        z * 0.9,
      );
    if (p.spread.length) line(`${ui('sprl')}: ${lineText(p)}`, 400, ink);
    const Q = askLines(p.ask);
    if (C.ask) for (const [a, b] of Q) line(`${a} ${b}`, 400, ink);
    else if (Q.length) cut = true;
    if (p.inj) line(`${ui('injr')}: ${injLine(p.inj)}`, 400, ink);
    if (p.notes) line(`${ui('notes')}: ${p.notes.replace(/\s*\n\s*/g, ' / ')}`, 400, ink, C.note);
    if (p.ser.length > 1) {
      if (C.curve) y = graph(p.ser, X, y + 3, Math.min(ww, 230), z, on);
      else {
        const a = p.ser[0],
          b = p.ser[p.ser.length - 1];
        line(`${ui('trend')}: ${a.v} (${dayOf(a.t)}) → ${b.v} (${dayOf(b.t)})`, 400, ink);
        if (p.ser.length > 2) cut = true;
      }
    }
    return Math.max(y, top + R * 2) + z * 0.75;
  };
  const graph = (D, x, y, w, z, on) => {
    const h = 30,
      q = z * 0.82;
    if (!on) return y + q * 2.7 + h + 3;
    y = say(ui('trend'), q, 600, ink, x, y, w, true) + q * 0.55;
    const X = x + q * 1.5,
      Wi = w - q * 2.2,
      P = plot(D, X, y, Wi, h),
      L = P.length - 1;
    for (const v of [0, 5, 10]) {
      const u = y + h - (v / 10) * h;
      rule(u - 0.3, X, Wi);
      if (v !== 5) {
        fnt(q * 0.95);
        g.fillStyle = soft;
        put(String(v), X - 3, u + q * 0.33, q * 0.95, 'right');
      }
    }
    g.strokeStyle = '#0f5e5b';
    g.lineWidth = 1.1;
    g.lineJoin = 'round';
    g.beginPath();
    P.forEach((a, i) => (i ? g.lineTo(...a) : g.moveTo(...a)));
    g.stroke();
    P.forEach((a, i) => {
      if (L < 16 || !i || i === L) {
        g.beginPath();
        g.arc(a[0], a[1], 1.9, 0, 7);
        g.fillStyle = '#0f5e5b';
        g.fill();
      }
    });
    for (const i of [0, L]) {
      fnt(q * 1.05, 700);
      const a = P[i],
        u = a[1] < y + q ? a[1] + q * 1.4 : a[1] - 3.4;
      g.lineWidth = 2;
      g.strokeStyle = '#fff';
      g.textAlign = i ? 'right' : 'left';
      g.strokeText(D[i].v, a[0] + (i ? 2 : 0), u);
      g.fillStyle = ink;
      put(String(D[i].v), a[0] + (i ? 2 : 0), u, q, i ? 'right' : 'left');
      fnt(q);
      g.fillStyle = soft;
      put(dayOf(D[i].t), i ? X + Wi : X, y + h + q * 1.15, q, i ? 'right' : 'left');
    }
    return y + h + q * 1.5 + 3;
  };
  const pack = (H, n, lim) => {
    const o = [[]];
    let a = 0;
    for (let i = 0; i < H.length; i++) {
      if (H[i] > lim) return null;
      if (a + H[i] > lim) {
        if (o.length === n) return null;
        o.push([]);
        a = 0;
      }
      o[o.length - 1].push(i);
      a += H[i];
    }
    return o;
  };
  const foot = PH - PM - 33,
    head = (C) => y + C.im + 34,
    was = cut;
  let C,
    cols,
    show = state.pins.map((_, i) => i),
    miss = [],
    n;
  const tryOut = () => {
    n = Math.max(1, Math.min(C.n, show.length));
    const cw = (W - 14 * (n - 1)) / n,
      H = show.map((i) => item(state.pins[i], i, 0, 0, cw, C, false)),
      room = foot - head(C);
    if (!pack(H, n, room)) return null;
    let a = 0,
      b = room;
    for (let k = 0; k < 18; k++) {
      const m = (a + b) / 2;
      pack(H, n, m) ? (b = m) : (a = m);
    }
    return pack(H, n, b);
  };
  for (C of FITS) {
    cut = was;
    cols = tryOut();
    if (cols) break;
  }
  if (!cols) {
    const order = [...show].sort((a, b) => state.pins[b].v - state.pins[a].v || a - b);
    let a = 0,
      b = order.length;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      show = order.slice(0, m).sort((p, q) => p - q);
      tryOut() ? (a = m) : (b = m);
    }
    show = order.slice(0, a).sort((p, q) => p - q);
    cut = was;
    cols = a ? tryOut() : [[]];
    miss = order.slice(a).sort((p, q) => p - q);
  }
  // the four sides
  const iw = W / 4;
  PV.forEach((k, i) => {
    const x = PM + i * iw,
      q = pics[i],
      w = (C.im * q.width) / q.height;
    g.drawImage(q, x + (iw - w) / 2, y + 8, w, C.im);
    // numbers large enough to read in print, moved apart where they would cover each other
    const R = state.pins.length > 16 ? 3.9 : 5,
      B = q.marks.map(([n, u, v]) => {
        const a = x + (iw - w) / 2 + u * w,
          b = y + 8 + v * C.im;
        return { n, a, b, x: a, y: b };
      });
    for (let k = 0; k < 60; k++)
      for (const s of B) {
        for (const t of B)
          if (t !== s) {
            let dx = s.x - t.x,
              dy = s.y - t.y,
              d = Math.hypot(dx, dy);
            if (d < R * 2.1) {
              if (d < 0.01) {
                dx = s.n > t.n ? 1 : -1;
                dy = 0.3;
                d = 1;
              }
              const m = (R * 2.1 - d) / 2;
              s.x += (dx / d) * m;
              s.y += (dy / d) * m;
              t.x -= (dx / d) * m;
              t.y -= (dy / d) * m;
            }
          }
        s.x = clamp(s.x, x + R, x + iw - R);
        s.y = clamp(s.y, y + 22, y + C.im + 4);
      }
    for (const s of B)
      if (Math.hypot(s.x - s.a, s.y - s.b) > R * 0.8) {
        g.strokeStyle = ink;
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(s.x, s.y);
        g.lineTo(s.a, s.b);
        g.stroke();
        g.fillStyle = ink;
        g.beginPath();
        g.arc(s.a, s.b, 1, 0, 7);
        g.fill();
      }
    for (const s of B) {
      g.beginPath();
      g.arc(s.x, s.y, R, 0, 7);
      g.fillStyle = css(state.pins[s.n].v);
      g.fill();
      g.strokeStyle = '#fff';
      g.lineWidth = 0.8;
      g.stroke();
      const z = s.n > 8 ? R * 1.25 : R * 1.5;
      fnt(z, 700);
      g.fillStyle = '#14201f';
      g.textAlign = 'center';
      g.fillText(s.n + 1, s.x, s.y + z * 0.35);
      g.textAlign = 'left';
    }
    fnt(8.6, 600);
    g.fillStyle = ink;
    put(ui(k), x + iw / 2, y + 8, 8.6, 'center');
    if (i < 2) {
      fnt(8, 600);
      g.fillStyle = soft;
      const s = (q) => ui(q)[0];
      put(ui(i ? 'left' : 'right'), x + 4, y + 20, 8);
      put(ui(i ? 'right' : 'left'), x + iw - 4, y + 20, 8, 'right');
    }
  });
  y += C.im + 12;
  rule(y);
  y += 5;
  fnt(10.5, 700);
  g.fillStyle = ink;
  put(`${ui('pspots')} (${state.pins.length})`, PM, y + 9, 10.5);
  const bw = 110,
    bx = PM + W - bw,
    gr = g.createLinearGradient(bx, 0, bx + bw, 0);
  for (let i = 0; i <= 10; i++) gr.addColorStop(i / 10, css(i));
  g.fillStyle = gr;
  g.fillRect(bx, y + 3, bw, 6);
  fnt(8);
  g.fillStyle = soft;
  put(ui('scale'), bx - 6, y + 9, 8, 'right');
  y += 17;
  const cw = (W - 14 * (n - 1)) / n;
  cols.forEach((q, j) => {
    let t = y;
    for (const i of q) t = item(state.pins[show[i]], show[i], PM + j * (cw + 14), t, cw, C, true);
  });
  if (!state.pins.length) say(ui('none'), 10, 400, soft, PM, y, W, true);
  const note = miss.length ? ui('pmiss').replace('{n}', miss.map((i) => i + 1).join(', ')) : cut ? ui('pless') : '';
  rule(foot + 4);
  let f = foot + 6;
  if (note) f = say(note, 7.6, 650, ink, PM, f, W, true, 2);
  say(`${ui('self')} ${ui('more')} ${ui('body')}: ${ui(state.sex)}.`, 7.4, 400, soft, PM, f, W, true);
  return { c, words, note };
}
const WIN = '€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ';
/** Text as a PDF hex string in Western letters; what has no such letter is written as near as possible. */
const pdfHex = (t) =>
  '<' +
  [...t.replace(/→/g, '>').replace(/[ŁłĐđı]/g, (c) => ({ Ł: 'L', ł: 'l', Đ: 'D', đ: 'd', ı: 'i' })[c])]
    .flatMap((ch) => {
      const one = (h) => {
        const u = h.codePointAt(0),
          i = WIN.indexOf(h);
        return (u >= 32 && u < 127) || (u >= 160 && u < 256) ? u : u && i >= 0 ? 128 + i : 0;
      };
      const b = one(ch);
      return b ? [b] : [...ch.normalize('NFD')].map(one).filter(Boolean).slice(0, 1).concat([63]).slice(0, 1);
    })
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('') +
  '>';
const pdfUni = (t) =>
  '<FEFF' + [...Array(t.length).keys()].map((i) => t.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
function pdfBytes(jpg, w, h, words) {
  const m = document.createElement('canvas').getContext('2d'),
    n = (v) => (+v.toFixed(2)).toString(),
    enc = new TextEncoder(),
    out = [],
    at = [];
  let len = 0;
  const add = (d) => {
      const b = typeof d === 'string' ? enc.encode(d) : d;
      out.push(b);
      len += b.length;
    },
    obj = (i, d, data) => {
      at[i] = len;
      add(`${i} 0 obj\n${d}\n`);
      if (data) {
        add('stream\n');
        add(data);
        add('\nendstream\n');
      }
      add('endobj\n');
    };
  const body = enc.encode(
    `q ${A4[0]} 0 0 ${A4[1]} 0 0 cm /P Do Q\nBT 3 Tr\n` +
      words
        .filter((q) => q[0].trim())
        .map(([t, x, y, z, tw]) => {
          m.font = `${z}px Helvetica,Arial,sans-serif`;
          return `/F ${n(z)} Tf ${n(clamp((tw / (m.measureText(t).width || 1)) * 100, 40, 250))} Tz 1 0 0 1 ${n(x)} ${n(A4[1] - y)} Tm ${pdfHex(t)} Tj`;
        })
        .join('\n') +
      '\nET',
  );
  const d = new Date(),
    z = (v) => String(v).padStart(2, '0');
  add('%PDF-1.4\n');
  add(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(
    1,
    `<< /Type /Catalog /Pages 2 0 R /Lang (${state.lang === 'de' ? 'de-DE' : 'en'}) /ViewerPreferences << /DisplayDocTitle true >> >>`,
  );
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4[0]} ${A4[1]}] /Resources << /XObject << /P 4 0 R >> /Font << /F 5 0 R >> >> /Contents 6 0 R >>`,
  );
  obj(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`,
    jpg,
  );
  obj(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  obj(6, `<< /Length ${body.length} >>`, body);
  obj(
    7,
    `<< /Title ${pdfUni(ui('pdfh'))} /CreationDate (D:${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}) >>`,
  );
  const x = len;
  add(
    `xref\n0 8\n0000000000 65535 f \n${at
      .slice(1)
      .map((o) => String(o).padStart(10, '0') + ' 00000 n \n')
      .join('')}trailer\n<< /Size 8 /Root 1 0 R /Info 7 0 R >>\nstartxref\n${x}\n%%EOF\n`,
  );
  return new Blob(out, { type: 'application/pdf' });
}
let pics_ = null,
  pdfFile = null,
  pdfUrl,
  pdfJob = null;
const pdfName = () => fname().replace('.png', '.pdf');
/** Build the file from what the dialog holds now. */
async function pdfMake() {
  const S = 3,
    { c, words, note } = pdfPage(pics_, { name: $('pname').value.trim(), born: $('pborn').value.trim() }, S),
    jpg = await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(Error('no picture'))), 'image/jpeg', 0.9));
  pdfFile = new File([pdfBytes(new Uint8Array(await jpg.arrayBuffer()), c.width, c.height, words)], pdfName(), {
    type: 'application/pdf',
  });
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  pdfUrl = URL.createObjectURL(jpg);
  $('pshot').src = pdfUrl;
  $('pshot').alt = ui('pdft');
  $('pless').hidden = !note;
  $('pless').textContent = note;
  let can = false;
  try {
    can = !!navigator.canShare?.({ files: [pdfFile] });
  } catch {}
  $('pshare').hidden = !can;
}
export const pdfRun = () => {
  clearTimeout(state.pdfWait);
  state.pdfWait = 0;
  return (pdfJob = (pdfJob || Promise.resolve()).catch(() => {}).then(pdfMake));
};
/** The newest version, including letters typed a moment ago. */
const pdfReady = async () => {
  await (state.pdfWait ? pdfRun() : pdfJob);
  return pdfFile;
};
export async function openPdf() {
  flush();
  try {
    pics_ = pdfPics(A4[0] / 4 - PM / 2, 236, 3);
    await pdfRun();
    $('dpdf').showModal();
  } catch (e) {
    console.error(e);
    toast(ui('pfail'));
  }
}
export async function savePdf() {
  try {
    const f = await pdfReady(),
      a = document.createElement('a'),
      u = URL.createObjectURL(f);
    a.href = u;
    a.download = f.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  } catch (e) {
    console.error(e);
    $('dpdf').close();
    toast(ui('pfail'));
  }
}
export async function sharePdf() {
  try {
    await navigator.share({ files: [await pdfReady()] });
  } catch (e) {
    if (e?.name !== 'AbortError') savePdf();
  }
}
export function shutPdf() {
  clearTimeout(state.pdfWait);
  state.pdfWait = 0;
  pics_ = pdfFile = null;
  $('pname').value = $('pborn').value = '';
  $('pshot').removeAttribute('src');
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  pdfUrl = null;
}
