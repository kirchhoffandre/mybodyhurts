import { DICT } from '../data/terms.js';
import { V } from './math.js';
import { grad, merge } from './shape.js';
import { E, FING, THUMB, TOE, W, body, hn, hp, ht } from './body.js';
import { F, LIGC, TEN, belly, cast, crom, patch, rad } from './muscles.js';
import { VERT, ribs, vy } from './skeleton.js';
import { LROWS, MROWS } from '../data/attachments.js';

export const point = (t) => {
  const q = t.trim().split(/\s+/),
    k = q[0][1] === ':' ? q[0][0] : '',
    n = q.map((v, i) => (i || !k ? +v : v.slice(2)));
  if (k === 'f') {
    const u = +n[0] / 1000,
      x = V.norm(V.mix([1, 0.2, 0], ht, u)),
      z = V.norm(V.mix([0, 0, 1], hn, u));
    return V.add(V.add(V.mix(E, W, u), x, n[1] / 1000), z, n[2] / 1000);
  }
  if (k === 'h') return hp(+n[0] / 1000, n[1] / 1000, n[2] / 1000);
  if (k === 'v') {
    const v = vy(n[0]);
    return [n[1] / 1000, v.y + n[2] / 1000, v.z + n[3] / 1000];
  }
  if (k === 'r') {
    const p = crom(ribs[n[0] - 1], n[1]);
    return [(p[0] * n[2]) / 100, p[1], ((p[2] + 0.008) * n[2]) / 100 - 0.008];
  }
  if (k === 's') return [n[0] / 1000, n[1] / 1000, F(+n[0] / 1000, n[1] / 1000)[2] - n[2] / 1000];
  return n.map((v) => v / 1000);
};
/** Edges of a flat band: it lies parallel to the nearest skin. */
const edges = (pts, w) => {
  const A = [],
    B = [],
    n = pts.length;
  let last;
  pts.forEach((p, i) => {
    const t = V.sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]);
    let d = V.norm(V.cross(t, grad(body, ...p, 0.004)));
    if (last && V.dot(d, last) < 0) d = d.map((v) => -v);
    last = d;
    const q = w.length > 1 ? w[0] + ((w[1] - w[0]) * i) / (n - 1) : w[0];
    A.push(V.add(p, d, -q / 2000));
    B.push(V.add(p, d, q / 2000));
  });
  return [A, B];
};
export function course(txt, w, th, lig, surface) {
  w = w.split(' ').map(Number);
  return merge(
    txt
      .replace(/^m/, '')
      .split('/')
      .filter(Boolean)
      .map((c) => {
        if (c.includes('=')) {
          const [a, b] = c.split('=').map((e) => e.split('>').map(point));
          return belly(a, b, th / 1000, lig);
        }
        const pts = c.split('>').map(point),
          [A, B] = edges(pts, w);
        return surface
          ? patch([A, pts, B], { nu: 8, nv: 16, h: 0.005, gap: 0.0034, ten: [0.08, 0.12] })
          : belly(A, B, th / 1000, lig);
      }),
  );
}
// series that repeat along the spine, the ribs, the hand and the foot
const mm = (p) => p.map((v) => (v * 1000).toFixed(1)).join(' '),
  span = (a, b, fn) =>
    Array.from({ length: b - a + 1 }, (_, i) => fn(a + i))
      .filter(Boolean)
      .join('/');
function series() {
  const z = (i) =>
    i < 7
      ? { d: 9.5, lam: -17, tip: -32, dy: -6, x: 23, tp: -15 }
      : i < 19
        ? {
            d: 12.5 + (i - 7) * 0.4,
            lam: -24 - (i - 7) * 0.4,
            tip: -45 - (i - 7) * 0.4,
            dy: -19,
            x: 30 - (i - 7) * 0.9,
            tp: -33 - (i - 7) * 0.4,
          }
        : { d: 16.5, lam: -28, tip: -50, dy: 0, x: 35, tp: -28 };
  const v = (i, x, y, q) => `v:${VERT[i].id} ${x} ${y} ${q}`,
    hh = (i) => VERT[i].h * 500;
  const fj = (list, js, up, w) =>
    list
      .flatMap((f, i) =>
        js
          .filter((j) => f[j + 1])
          .flatMap((j) =>
            [-1, 1].map((s) => {
              const d = V.norm(V.sub(f[j + 1], f[j])),
                q = V.norm(V.cross(up, d));
              return [-0.006, 0.007].map((t) => mm(V.add(V.add(f[j], d, t), q, s * w[i]))).join('>');
            }),
          ),
      )
      .join('/');
  const toes = TOE.map((t, i) => [
      [t[0], t[2] + 0.001, t[1]],
      [t[3], t[5] + 0.001, t[4]],
      [t[6], i ? 0.0085 : 0.0125, t[7] - 0.006],
    ]),
    mtb = [
      [0.083, 0.046, 0.066],
      [0.096, 0.048, 0.063],
      [0.107, 0.045, 0.062],
      [0.117, 0.04, 0.056],
      [0.127, 0.034, 0.05],
    ],
    fw = [0.0052, 0.0054, 0.0052, 0.0046];
  const mc = (i, t, c) => {
      const a = [0.034, [0.015, 0.005, -0.005, -0.014][i]],
        b = [
          [0.094, 0.03],
          [0.098, 0.01],
          [0.094, -0.01],
          [0.086, -0.029],
        ][i];
      return [(a[0] + (b[0] - a[0]) * t) * 1000, (a[1] + (b[1] - a[1]) * t) * 1000, c];
    },
    mid = (i, t, c, k = 0.5) => {
      const p = mc(i, t, c),
        q = mc(i + 1, t, c);
      return 'h:' + p.map((x, j) => (x + (q[j] - x) * k).toFixed(1)).join(' ');
    };
  const mt = (i, t, dy) => {
      const b = [TOE[i][0], TOE[i][2], TOE[i][1] - 0.004],
        p = V.mix(mtb[i], b, t);
      return [p[0], p[1] + dy, p[2]];
    },
    mtm = (i, t, dy) => mm(V.mix(mt(i, t, dy), mt(i + 1, t, dy), 0.5));
  const sheet = (i, ts, k) =>
    ts.map((t) => `r:${i} ${t} ${k}`).join('>') + '=' + ts.map((t) => `r:${i + 1} ${t} ${k}`).join('>');
  return {
    M: [
      [
        'multifidus',
        'Musculi multifidi',
        'Multifidus',
        'Vielgefiederte Muskeln (Multifidus)',
        3,
        '7',
        3,
        span(4, 23, (i) => v(i, z(i).x - 5, 0, z(i).tp) + '>' + v(i - 2, 4, z(i - 2).dy * 0.8, z(i - 2).tip * 0.86)),
      ],
      [
        'rotatores',
        'Musculi rotatores',
        'Rotatores',
        'Drehmuskeln der Wirbelsäule',
        0,
        '5',
        2,
        span(8, 18, (i) => v(i, z(i).x - 6, 0, z(i).tp) + '>' + v(i - 1, 5, -3, z(i - 1).lam)),
      ],
      [
        'interspinales',
        'Musculi interspinales',
        'Interspinales',
        'Zwischendornmuskeln',
        3,
        '4',
        1.8,
        [
          span(
            2,
            5,
            (i) => v(i, 3, z(i).dy - 2, z(i).tip * 0.85) + '>' + v(i + 1, 3, z(i + 1).dy + 3, z(i + 1).tip * 0.85),
          ),
          span(19, 22, (i) => v(i, 3, -5, -43) + '>' + v(i + 1, 3, 6, -43)),
        ].join('/'),
      ],
      [
        'intertrans',
        'Musculi intertransversarii',
        'Intertransversarii',
        'Zwischenquerfortsatzmuskeln',
        3,
        '5',
        2,
        [
          span(1, 5, (i) => v(i, 23, -2, -15) + '>' + v(i + 1, 23, 2, -15)),
          span(19, 22, (i) => v(i, 31, -3, -28) + '>' + v(i + 1, 31, 3, -28)),
        ].join('/'),
      ],
      [
        'levCostarum',
        'Musculi levatores costarum',
        'Levatores costarum',
        'Rippenheber',
        3,
        '4 9',
        2,
        span(6, 17, (i) => v(i, z(i).x, -1, z(i).tp) + `>r:${i - 5} .2 102`),
      ],
      [
        'intercostExt',
        'Musculi intercostales externi',
        'External intercostals',
        'Äußere Zwischenrippenmuskeln',
        2,
        '1',
        1.2,
        span(1, 10, (i) => sheet(i, [0.14, 0.32, 0.5, 0.68, 0.84], 101)),
      ],
      [
        'intercostInt',
        'Musculi intercostales interni',
        'Internal intercostals',
        'Innere Zwischenrippenmuskeln',
        3,
        '1',
        1.2,
        span(1, 10, (i) => sheet(i, [0.3, 0.48, 0.66, 0.82, 0.97], 98)),
      ],
      [
        'intercostIntimi',
        'Musculi intercostales intimi',
        'Innermost intercostals',
        'Innerste Zwischenrippenmuskeln',
        0,
        '1',
        1,
        span(2, 10, (i) => sheet(i, [0.35, 0.48, 0.6, 0.72], 95)),
      ],
      [
        'subcostales',
        'Musculi subcostales',
        'Subcostales',
        'Unterrippenmuskeln',
        0,
        '11',
        1.2,
        span(7, 10, (i) => `r:${i} .3 95>r:${i + 2} .24 95`),
      ],
      [
        'lumbricalsH',
        'Musculi lumbricales manus',
        'Lumbricals (hand)',
        'Wurmförmige Handmuskeln',
        2,
        '4',
        1.7,
        span(
          0,
          3,
          (i) =>
            'h:' +
            mc(i, 0.15, 11).join(' ') +
            '>h:' +
            mc(i, 0.75, 9)
              .map((x, j) => (j === 1 ? x + 5 : x))
              .join(' ') +
            '>h:' +
            [108, [36, 15, -7, -27][i], 3].join(' '),
        ),
      ],
      [
        'interossPalm',
        'Musculi interossei palmares',
        'Palmar interossei',
        'Handflächenseitige Zwischenknochenmuskeln',
        3,
        '4',
        1.8,
        [
          mid(0, 0.15, 3, 0.3) + '>' + mid(0, 0.95, 3, 0.35),
          mid(1, 0.15, 3, 0.7) + '>' + mid(1, 0.95, 3, 0.65),
          mid(2, 0.15, 3, 0.7) + '>' + mid(2, 0.95, 3, 0.65),
        ].join('/'),
      ],
      [
        'lumbricalsF',
        'Musculi lumbricales pedis',
        'Lumbricals (foot)',
        'Wurmförmige Fußmuskeln',
        3,
        '4',
        1.6,
        span(
          1,
          4,
          (i) =>
            mm([[0, 0.098, 0.106, 0.113, 0.12][i], 0.025, 0.045]) + '>' + mm([TOE[i][0] - 0.006, 0.014, TOE[i][1]]),
        ),
      ],
      [
        'interossDorsF',
        'Musculi interossei dorsales pedis',
        'Dorsal interossei of the foot',
        'Rückseitige Zwischenknochenmuskeln des Fußes',
        2,
        '6',
        2.2,
        span(0, 3, (i) => mtm(i, 0.1, 0.002) + '>' + mtm(i, 0.9, 0.002)),
      ],
      [
        'interossPlant',
        'Musculi interossei plantares',
        'Plantar interossei',
        'Sohlenseitige Zwischenknochenmuskeln',
        3,
        '4',
        1.8,
        span(2, 4, (i) => mm(mt(i, 0.1, -0.008)) + '>' + mm(V.add(mt(i, 0.95, -0.005), [-0.005, 0, 0]))),
      ],
    ],
    L: [
      [
        'lgLongAnt',
        'Ligamentum longitudinale anterius',
        'Anterior longitudinal ligament',
        'Vorderes Längsband',
        '13',
        1,
        'm' + Array.from({ length: 23 }, (_, i) => v(i + 1, 0, 0, z(i + 1).d + 1.5)).join('>'),
      ],
      [
        'lgLongPost',
        'Ligamentum longitudinale posterius',
        'Posterior longitudinal ligament',
        'Hinteres Längsband',
        '9',
        1,
        'm' + Array.from({ length: 23 }, (_, i) => v(i + 1, 0, 0, -z(i + 1).d - 1)).join('>'),
      ],
      [
        'lgFlava',
        'Ligamenta flava',
        'Ligamenta flava',
        'Gelbe Bänder',
        '8',
        1.3,
        span(1, 22, (i) => v(i, 5, -3, z(i).lam) + '>' + v(i + 1, 5, 3, z(i + 1).lam)),
      ],
      [
        'lgSupraspin',
        'Ligamentum supraspinale',
        'Supraspinous ligament',
        'Dornfortsatzband',
        '4',
        1.3,
        'm' + Array.from({ length: 17 }, (_, i) => v(i + 6, 0, z(i + 6).dy, z(i + 6).tip - 3)).join('>'),
      ],
      [
        'lgInterspin',
        'Ligamenta interspinalia',
        'Interspinous ligaments',
        'Zwischendornfortsatzbänder',
        '1',
        0.8,
        'm' +
          span(2, 22, (i) => {
            const a = z(i),
              b = z(i + 1);
            return (
              v(i, 0, a.dy * 0.4 - 3, a.lam - 5) +
              '>' +
              v(i, 0, a.dy * 0.9 - 3, a.tip + 4) +
              '=' +
              v(i + 1, 0, b.dy * 0.3 + 4, b.lam - 5) +
              '>' +
              v(i + 1, 0, b.dy * 0.8 + 4, b.tip + 4)
            );
          }),
      ],
      [
        'lgIntertrans',
        'Ligamenta intertransversaria',
        'Intertransverse ligaments',
        'Zwischenquerfortsatzbänder',
        '4',
        1,
        span(7, 22, (i) => v(i, z(i).x - 1, -2, z(i).tp) + '>' + v(i + 1, z(i + 1).x - 1, 2, z(i + 1).tp)),
      ],
      [
        'lgCostotrans',
        'Ligamenta costotransversaria',
        'Costotransverse ligaments',
        'Rippen-Querfortsatz-Bänder',
        '5',
        1.2,
        span(7, 16, (i) => v(i, z(i).x - 2, 0, z(i).tp - 2) + `>r:${i - 6} .17 100`),
      ],
      [
        'lgCapCostae',
        'Ligamenta capitis costae radiata',
        'Radiate ligaments of the rib heads',
        'Strahlenbänder der Rippenköpfchen',
        '4 9',
        1.1,
        span(7, 18, (i) => `r:${i - 6} .03 100>` + v(i, z(i).d - 1, 3, 2)),
      ],
      [
        'lgSternocost',
        'Ligamenta sternocostalia radiata',
        'Radiate sternocostal ligaments',
        'Strahlenförmige Brustbein-Rippen-Bänder',
        '6 11',
        1,
        [1.418, 1.393, 1.367, 1.342, 1.318, 1.298].map((y) => `s:22 ${y * 1000} 15>s:7 ${y * 1000} 12`).join('/'),
      ],
      [
        'tsGalea',
        'Galea aponeurotica',
        'Tendon sheet of the scalp (galea)',
        'Sehnenplatte der Kopfhaut (Galea)',
        '0',
        1,
        'm' +
          [0, 0.33, 0.66]
            .map((k) =>
              [k, k + 0.34]
                .map((q) =>
                  [62, 45, 25, 5, -15, -35, -52]
                    .map((d) => {
                      const a = rad(d),
                        o = [0, 1.7, -0.004],
                        n = V.norm([
                          Math.sin(q * 0.62),
                          Math.cos(a) * Math.cos(q * 0.62),
                          Math.sin(a) * Math.cos(q * 0.62),
                        ]),
                        c = cast(o, n, body);
                      return mm(V.add(c, n, -0.0042));
                    })
                    .join('>'),
                )
                .join('='),
            )
            .join('/'),
      ],
      [
        'tsAlba',
        'Linea alba',
        'White line of the belly (linea alba)',
        'Weiße Linie des Bauches (Linea alba)',
        '7',
        1.4,
        'm' + [1.245, 1.2, 1.15, 1.1, 1.05, 1.0, 0.95, 0.915].map((y) => `s:0 ${y * 1000} 7`).join('>'),
      ],
      [
        'tsLumb',
        'Fascia thoracolumbalis',
        'Tendon sheet of the lower back (thoracolumbar fascia)',
        'Sehnenplatte des unteren Rückens (Fascia thoracolumbalis)',
        '0',
        1,
        'm' +
          [0, 0.5]
            .map((k) =>
              [k, k + 0.5]
                .map((q) =>
                  [
                    [1.26, 6],
                    [1.19, 34],
                    [1.12, 60],
                    [1.07, 72],
                    [1.02, 56],
                    [0.965, 20],
                  ]
                    .map(([y, w]) => {
                      const c = cast([(w * q) / 1000, y, -0.02], [0, 0, -1], body);
                      return mm(V.add(c, grad(body, ...c), -0.0062));
                    })
                    .join('>'),
                )
                .join('='),
            )
            .join('/'),
      ],
      [
        'tsHood',
        'Aponeurosis dorsalis digitorum manus',
        'Extensor hoods of the fingers',
        'Dorsalaponeurosen der Finger',
        '8 5',
        0.9,
        FING.map((f) =>
          [0, 1, 2, 3]
            .map((j) => {
              const q = j < 3 ? V.mix(f[j], f[j + 1], j ? 0 : 0.12) : V.mix(f[2], f[3], 0.35),
                d = V.norm(V.sub(f[Math.min(3, j + 1)], f[Math.min(2, j)]));
              let n = V.norm(
                V.sub(
                  hn,
                  d.map((v) => v * V.dot(hn, d)),
                ),
              );
              return mm(V.add(q, n, -[0.0068, 0.0062, 0.0054, 0.0046][j]));
            })
            .join('>'),
        ).join('/'),
      ],
      // an arch over the tendons: finger bones f, bone j, place t along it, width in mm, half width w of the finger; skew shifts one foot along the finger
      ...(() => {
        const arch = (f, j, t, w, skew = 0, lift = 0.0082, off = 0) => {
          const d = V.norm(V.sub(f[j + 1], f[j])),
            q = V.norm(V.cross(hn, d)),
            n = V.norm(V.cross(d, q)),
            c = V.mix(f[j], f[j + 1], t);
          return [
            [-1, 0.001],
            [-0.6, lift * 0.76],
            [0, lift],
            [0.6, lift * 0.76],
            [1, 0.001],
          ]
            .map(([a, b]) => mm(V.add(V.add(V.add(c, q, a * w), n, b), d, a * skew + off)))
            .join('>');
        };
        const band = (f, j, t, w, len, skew = 0, lift = 0.0082) =>
          [-len / 2000, len / 2000].map((o) => arch(f, j, t, w, skew, lift, o)).join('=');
        const P = {
            tsA1: ['7', (f) => [[0, 0.01]]],
            tsA2: ['15', (f) => [[0, 0.44]]],
            tsA3: ['3', (f) => [[1, 0.01]]],
            tsA4: ['7', (f) => [[1, 0.5]]],
            tsA5: ['2.6', (f) => [[2, 0.01]]],
          },
          all = (fn) => FING.flatMap((f, i) => fn(f, (j) => fw[i] - (j ? 0.0006 : 0))).join('/'),
          name = (id) => DICT[id].slice(0, 3);
        return [
          ...Object.entries(P).map(([id, [w, at]]) => [
            id,
            ...name(id),
            w,
            1,
            all((f, k) => at(f).map(([j, t]) => band(f, j, t, k(j), +w, 0, j === 2 ? 0.0066 : 0.0082))),
          ]),
          [
            'tsCru',
            ...name('tsCru'),
            '1.6',
            0.8,
            all((f, k) =>
              [
                [0, 0.8, 0.0036],
                [1, 0.22, 0.0026],
                [1, 0.82, 0.0024],
              ].flatMap(([j, t, e]) => [-e, e].map((z) => arch(f, j, t, k(j) * 0.95, z, 0.0086))),
            ),
          ],
          ...[
            ['tsPoA1', '6', 1, 0.03, 0],
            ['tsPoOb', '4', 1, 0.5, 0.007],
            ['tsPoA2', '5', 2, 0.02, 0],
          ].map(([id, w, j, t, z]) => [id, ...name(id), w, 1, band(THUMB, j, t, 0.0062, +w, -z, 0.0098)]),
        ];
      })(),
      [
        'lgMCP',
        'Ligamenta collateralia articulationum metacarpophalangearum',
        'Collateral ligaments of the knuckles (MCP)',
        'Seitenbänder der Fingergrundgelenke',
        '4',
        1,
        fj(FING, [0], hn, fw),
      ],
      [
        'lgPIP',
        'Ligamenta collateralia articulationum interphalangearum proximalium manus',
        'Collateral ligaments of the middle finger joints (PIP)',
        'Seitenbänder der Fingermittelgelenke',
        '3.5',
        0.9,
        fj(FING, [1], hn, fw),
      ],
      [
        'lgDIP',
        'Ligamenta collateralia articulationum interphalangearum distalium manus',
        'Collateral ligaments of the finger end joints (DIP)',
        'Seitenbänder der Fingerendgelenke',
        '3',
        0.8,
        fj(
          FING,
          [2],
          hn,
          fw.map((w) => w - 0.0006),
        ),
        1,
      ],
      [
        'lgThumbUCL',
        'Ligamentum collaterale ulnare pollicis',
        'Ulnar collateral ligament of the thumb',
        'Ulnares Seitenband des Daumens',
        '4',
        1.1,
        [-0.006, 0.007]
          .map((t) => {
            const d = V.norm(V.sub(THUMB[2], THUMB[1])),
              q = V.norm(V.cross(hn, d)),
              e = V.dot(q, ht) > 0 ? -1 : 1;
            return mm(V.add(V.add(THUMB[1], d, t), q, e * 0.0058));
          })
          .join('>'),
      ],
      [
        'lgThumbRCL',
        'Ligamentum collaterale radiale pollicis',
        'Radial collateral ligament of the thumb',
        'Radiales Seitenband des Daumens',
        '4',
        1.1,
        [-0.006, 0.007]
          .map((t) => {
            const d = V.norm(V.sub(THUMB[2], THUMB[1])),
              q = V.norm(V.cross(hn, d)),
              e = V.dot(q, ht) > 0 ? 1 : -1;
            return mm(V.add(V.add(THUMB[1], d, t), q, e * 0.0058));
          })
          .join('>'),
      ],
      [
        'lgPalmar',
        'Ligamenta palmaria manus',
        'Palmar plates of the fingers',
        'Palmare Platten der Fingergelenke',
        '8',
        1,
        FING.flatMap((f) =>
          [0, 1, 2].map((j) => {
            const d = V.norm(V.sub(f[Math.min(3, j + 1)], f[j]));
            return [-0.004, 0.005].map((t) => mm(V.add(V.add(f[j], d, t), hn, 0.0052))).join('>');
          }),
        ).join('/'),
      ],
      [
        'lgMCdeep',
        'Ligamentum metacarpale transversum profundum',
        'Deep transverse metacarpal ligament',
        'Tiefes Quer-Mittelhandband',
        '7',
        1,
        'h:90 30 6>h:94 10 6>h:90 -10 6>h:82 -28 6',
      ],
      [
        'lgMTdeep',
        'Ligamentum metatarsale transversum profundum',
        'Deep transverse metatarsal ligament',
        'Tiefes Quer-Mittelfußband',
        '8',
        1,
        TOE.map((t) => mm([t[0], t[2] - 0.007, t[1] - 0.002])).join('>'),
      ],
      [
        'lgMTP',
        'Ligamenta collateralia articulationum metatarsophalangearum',
        'Collateral ligaments of the toe base joints (MTP)',
        'Seitenbänder der Zehengrundgelenke',
        '4',
        1,
        fj(toes, [0], [0, 1, 0], [0.0088, 0.0058, 0.0056, 0.0054, 0.0054]),
      ],
      [
        'lgToeIP',
        'Ligamenta collateralia articulationum interphalangearum pedis',
        'Collateral ligaments of the toe joints (IP)',
        'Seitenbänder der Zehengelenke',
        '3',
        0.8,
        fj(toes, [1], [0, 1, 0], [0.0066, 0.0042, 0.0042, 0.004, 0.004]),
      ],
    ],
  };
}
/** Tendons and slips that carry a muscle all the way to the bones it is fixed to: id|t deep tendon, s tendon under the skin, m muscle|width|thickness|course (mm). */
const ENDS = {};
for (const l of `fcr|t|6|1.8|f:900 8 12>h:12 12 10>h:34 15 5
fcu|t|6|1.8|f:925 -12 8>h:14 -13 10
biceps|t|7 5|3|176 1370 12>167 1408 20>154 1436 16/187 1374 12>190 1428 8>183 1456 -12>166 1452 -20/288 1127 9>294 1107 -8
coraco|t|7|3|164 1376 -14>161 1410 8>154 1436 16
brachialis|t|9|2.5|252 1136 -4>264 1112 -18
triceps|t|9|3|172 1384 -46>158 1402 -40
pronator|t|6|2|315 1027 19>321 1016 4/257 1114 -5>267 1112 -24
infraspinatus|t|10|2.5|177 1419 -60>186 1424 -40
teresMajor|t|10|2.5|180 1350 -44>195 1360 -22
latissimus|t|11|2|160 1320 -38>178 1345 -24>193 1368 -10/28 1240 -96>8 1282 -98/36 1068 -84>50 1040 -79>58 1026 -74
splenius|m|15|3|32 1524 -64>20 1480 -72>6 1422 -80
splenius|m|14|3|34 1520 -64>24 1488 -70>8 1484 -62
serratus|m|0|2.5|70 1430 34>106 1412 -14>86 1408 -74=134 1326 14>134 1324 -44>98 1316 -84
obliquusExt|m|15|2.5|74 1236 74>84 1272 62
obliquusExt|m|14|2.5|120 1128 -60>100 1148 -63
iliopsoas|m|18|6|98 942 66>108 904 32>110 874 2
gluteMax|m|14|4|22 906 -86>6 892 -78
rectusFem|t|10|4|101 892 66>102 920 50>97 942 36
addLong|m|24|2.5|52 780 26>78 765 14>106 750 0
addMag|t|6|3|42 700 0>62 620 -2>78 548 -2
addMag|m|0|5|34 878 6>78 868 -8>121 852 -14=44 872 -10>84 836 -14>126 802 -11/44 872 -10>84 836 -14>126 802 -11=52 868 -22>72 815 -14>123 746 -8/52 868 -22>72 815 -14>123 746 -8=56 863 -28>42 800 -10>46 735 -5>82 692 -8>117 676 -8
bicepsFem|t|11|3|94 862 -76>78 868 -46
semitend|t|11|3|69 842 -64>70 860 -42
semimemb|t|11|3|60 838 -62>66 858 -40
vastInt|t|16|3|102 566 27>101 540 31
fibularis|s|7|2.2|132 110 -26>132 72 -36>130 45 -20>126 32 6
fibularis|t|6|2.2|128 36 -6>120 26 12>106 26 42>88 34 58
tibPost|t|7|2.2|79 74 -16>76 56 10>82 53 42
fdl|t|4 3|1.6|113 20 94>105 9 135>104 9 168/115 20 94>122 9 128>123 9 158/117 20 94>137 9 116>141 9 145/118 21 94>150 10 102>157 9 127
fdbP|t|4 3|1.6|105 11 102>103 9 150/114 10 102>122 9 146/122 10 101>139 9 134/129 11 99>155 9 119
quadLumb|m|14|4|60 1138 -64>84 1156 -69
psoas|m|11|6|26 1130 -34>12 1160 -42/46 1040 -6>20 1022 -26
genioglossus|m|6|3|7 1602 50>4 1570 36
semispCap|m|8|3|v:T6 22 0 -38>v:T2 23 0 -36>v:C6 14 0 -32
semispCerv|m|7|3|v:T6 24 0 -38>v:T1 16 0 -36>v:C6 6 -4 -34
obliquusInt|m|14|2.5|116 1116 -50>97 1147 -61
extDig|s|5 4|2|f:900 2 -14>h:30 20 -12>h:92 30 -12>h:136 37 -6/f:900 0 -14>h:30 6 -12>h:96 10 -12>h:142 11 -6/f:900 -3 -14>h:30 -5 -12>h:92 -10 -12>h:136 -12 -6/f:900 -5 -14>h:30 -14 -12>h:84 -29 -12>h:120 -36 -5
ecr|s|7|2|f:880 15 -10>h:12 20 -9>h:36 19 -10
ecu|s|7|2|f:900 -15 -8>h:14 -18 -8>h:34 -17 -8
tibAnt|s|8|2|94 118 14>88 88 30>80 62 48
edl|s|5 4|2|104 108 20>104 80 42>108 56 85>105 24 156/106 107 20>109 77 42>118 50 85>122 22 146/108 106 19>114 74 42>128 44 80>139 21 134/110 104 18>118 70 42>138 38 72>155 20 118`.split(
  '\n',
)) {
  const [id, ...q] = l.split('|');
  (ENDS[id] ??= []).push(q);
}
export const reachOut = (id, g) =>
  ENDS[id]
    ? merge([
        g,
        ...ENDS[id].map(([k, w, th, txt]) => {
          if (k === 's')
            return merge(
              txt.split('/').map((c) => {
                const P = c.split('>').map(point),
                  [A, B] = edges(P, w.split(' ').map(Number));
                return patch([A, P, B], {
                  g: /^(ex|ec)/.test(id) ? 'arm' : 'leg',
                  color: 'tendon',
                  nu: 6,
                  nv: 34,
                  h: +th / 1000,
                  gap: 0.0028,
                });
              }),
            );
          const e = course(txt, w, +th, k === 't');
          if (k === 't') for (let i = 0; i < e.col.length; i++) e.col[i] *= TEN[i % 3] / LIGC[i % 3];
          return e;
        }),
      ])
    : g;
export const ser = series(),
  EXTRA = [
    ...ser.M,
    ...ser.L.map((q) => [...q.slice(0, 4), 'L', ...q.slice(4, 7)]),
    ...MROWS.trim()
      .split('\n')
      .map((l) => l.split('|')),
    ...LROWS.trim()
      .split('\n')
      .map((l) => {
        const q = l.split('|');
        return [...q.slice(0, 4), 'L', ...q.slice(4)];
      }),
  ];
for (const [id, a, b, c] of EXTRA) DICT[id] = [a, b, c];
