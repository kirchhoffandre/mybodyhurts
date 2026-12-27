const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm';
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html =
    'window.__s=()=>({structs,camera,controls,THREE,body,armD,V,lineOf,lineText,lineWarn,cleanPins,onSkin,get pins(){return pins},set pins(v){pins=v},refresh,persist,applyOpacity,op,cam,open,shut,objs,routes});';
  const { b, p } = await L.open({ viewport: { width: 1300, height: 900 } }, html);
  await p.click(`[data-s=${sx}]`);
  await p.click('[data-l=en]');
  await p.waitForTimeout(700);
  const C = {
    backleg: [
      [0.05, 1.08, -0.11],
      [
        [0.09, 0.93, -0.13],
        [0.1, 0.72, -0.08],
        [0.1, 0.5, -0.05],
        [0.1, 0.25, -0.07],
      ],
    ],
    backleg2: [[0.05, 1.08, -0.11], [[0.1, 0.25, -0.07]]],
    heart: [
      [0.05, 1.36, 0.11],
      [
        [0.2, 1.3, 0.03],
        [0.33, 0.95, 0.03],
      ],
    ],
    heart2: [[0.05, 1.36, 0.11], [[0.36, 0.84, 0.02]]],
    neck: [[0.03, 1.52, -0.06], [[0.16, 1.44, -0.04]]],
    shoulderhand: [[0.18, 1.44, -0.02], [[0.38, 0.8, 0.03]]],
    frontback: [[0.1, 0.75, 0.09], [[0.1, 0.75, -0.08]]],
    armarm: [[0.24, 1.25, 0.0], [[-0.24, 1.25, 0]]],
    belly: [
      [0, 1.1, 0.12],
      [
        [-0.13, 1.08, -0.02],
        [-0.05, 1.08, -0.11],
      ],
    ],
  };
  const R = await p.evaluate((C) => {
    const s = __s(),
      o = {};
    for (const k in C) {
      const pin = s.cleanPins([
          { key: k, p: C[k][0], n: [0, 0, 1], id: 'rLumb', v: 7, spread: C[k][1].map((q) => s.onSkin(q, s.body, 14)) },
        ])[0],
        t = performance.now(),
        L = s.lineOf(pin),
        P = L.P;
      let gap = 0,
        air = 0;
      for (let i = 1; i < P.length; i++) {
        gap = Math.max(gap, s.V.len(s.V.sub(P[i], P[i - 1])));
        const m = s.V.mix(P[i], P[i - 1], 0.5);
        air = Math.max(air, Math.abs(s.body(...m)));
      }
      o[k] = {
        ms: Math.round(performance.now() - t),
        n: P.length,
        gap: Math.round(gap * 1000),
        air: Math.round(air * 1000),
        nan: P.flat().some((v) => !Number.isFinite(v)),
        text: s.lineText(pin),
        warn: s.lineWarn(pin).slice(0, 50),
      };
    }
    return o;
  }, C);
  for (const k in R) {
    const q = R[k];
    ok(q.gap <= 25 && q.air <= 5 && !q.nan, k, JSON.stringify(q));
  }
  let i = 0;
  for (const [k, d] of [
    ['backleg', 'back'],
    ['backleg2', 'back'],
    ['heart', 'front'],
    ['heart2', 'front'],
    ['shoulderhand', 'front'],
    ['frontback', 'left'],
    ['armarm', 'front'],
    ['belly', 'back'],
  ]) {
    await p.evaluate(
      ([k, c, d]) => {
        const s = __s();
        s.pins = s.cleanPins([
          {
            key: k,
            p: s.onSkin(c[0], s.body, 14),
            n: [0, 0, d === 'back' ? -1 : 1],
            id: 'rLumb',
            v: (i = 8),
            spread: c[1].map((q) => s.onSkin(q, s.body, 14)),
          },
        ]);
        s.refresh();
        s.cam(d);
      },
      [k, C[k], d],
    );
    await p.waitForTimeout(1100);
    await p.screenshot({ path: `sp${sx}_${i++}.png`, clip: { x: 250, y: 70, width: 450, height: 820 } });
  }
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 700));
  process.exit(1);
});
