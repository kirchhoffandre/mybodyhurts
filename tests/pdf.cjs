const fs = require('fs'),
  L = require('./lib.cjs');
const K = process.argv[2],
  lang = process.argv[3] || 'en',
  W = +(process.argv[4] || 390),
  Hh = +(process.argv[5] || 664);
const day = 864e5,
  now = Date.now(),
  mk = (k, p, id, v, o = {}) => ({
    key: k,
    p,
    n: [0, 0, p[2] < 0 ? -1 : 1],
    id,
    side: p[0] > 0 ? 'l' : 'r',
    layer: 'muscle',
    under: [],
    v,
    ser: [{ t: now, v }],
    types: ['dull'],
    notes: '',
    at: now,
    ed: now,
    ...o,
  });
const ser = (a) => a.map((v, i) => ({ t: now - (a.length - 1 - i) * 3 * day, v }));
const typ = [
  mk('a', [0.05, 1.08, -0.1], 'rLumb', 7, {
    ser: ser([4, 5, 8, 8, 6, 7]),
    spread: [
      [0.1, 0.72, -0.08],
      [0.1, 0.5, -0.05],
      [0.1, 0.25, -0.07],
    ],
    types: ['sharp', 'tingling'],
    ask: { since: '3 weeks', pat: ['comes'], time: ['morning'], worse: ['sitting'], better: ['moving'] },
    notes: 'After lifting a heavy box.\nWorse in the car.',
  }),
  mk('b', [-0.18, 1.42, 0.03], 'deltoid', 4, { ser: ser([6, 5, 4]) }),
  mk('c', [0.1, 0.5, 0.06], 'patella', 2, {
    inj: { id: '', own: 'Torn meniscus', by: 'dx', when: 'old', g: '', date: '2019', how: 'football' },
  }),
  mk('d', [0, 1.36, 0.1], 'rStern', 0),
];
const hist = {
  med: {
    none: false,
    items: [
      { a: 'Ibuprofen', b: '400 mg' },
      { a: 'Ramipril', b: '5 mg, morning' },
    ],
  },
  alg: { none: true, items: [] },
  ops: { none: false, items: [{ a: 'Appendix', b: '2004' }] },
};
const many = Array.from({ length: +(K.match(/many(\d+)/) || [])[1] || 0 }, (_, i) =>
  mk(
    'm' + i,
    [(i % 2 ? 1 : -1) * (0.03 + 0.01 * (i % 5)), 0.95 + 0.012 * i, i % 3 ? 0.1 : -0.1],
    'rLumb',
    (i * 7) % 11,
    {
      ser: ser([3, 5, 2, (i * 7) % 11]),
      notes: 'Long note number ' + i + ' ' + 'with many words about how it feels at night '.repeat(5),
      spread: [
        [0.1, 0.7, -0.08],
        [0.1, 0.3, -0.06],
      ],
      ask: typ[0].ask,
    },
  ),
);
const data = {
  empty: { pins: [] },
  typ: { pins: typ, gen: [{ id: '', own: 'Diabetes type 2', by: 'dx' }], hist },
  one: { pins: [typ[0]], hist },
  facts: {
    pins: typ,
    hist: {
      med: {
        items: Array.from({ length: 40 }, (_, i) => ({
          a: 'Medicine number ' + i + ' with a long name',
          b: '100 mg twice a day after food',
        })),
      },
      alg: { items: [{ a: 'Penicillin', b: 'rash' }] },
      ops: { items: Array.from({ length: 40 }, (_, i) => ({ a: 'Operation ' + i + ' of some kind', b: '20' + i })) },
    },
  },
  odd: { pins: [{ ...typ[0], notes: 'Łódź 😀 → „Größe“ (a\\b) žluťoučký €5 ' + 'x'.repeat(400) }], hist },
}[K] || { pins: many, hist };
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const { b, c, p } = await L.open({
    viewport: { width: W, height: Hh },
    ...(W < 900 ? { hasTouch: true, isMobile: true } : {}),
    deviceScaleFactor: 2,
  });
  await p.evaluate((d) => localStorage.setItem('bodyPainMap.v1', JSON.stringify(d)), { ...data, lang });
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  await p.click(`[data-l=${lang}]`);
  const n = await p.evaluate(() => JSON.parse(localStorage.getItem('bodyPainMap.v1')).pins.length);
  ok(n === data.pins.length, 'spots loaded', n);
  ok(
    await p.evaluate(
      () =>
        [...document.querySelectorAll('.acts summary')].every((e) => {
          const r = e.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1 && r.height < 50;
        }) && document.documentElement.scrollWidth <= innerWidth,
    ),
    'buttons fit',
  );
  if (K === 'typ') await p.screenshot({ path: `p1_${lang}_top.png` });
  const cam = () => p.evaluate(() => document.querySelector('#view canvas').width);
  const c0 = await cam(),
    st = await p.evaluate(() => localStorage.getItem('bodyPainMap.v1'));
  const t = Date.now();
  await p.click('#pdf');
  await p.waitForSelector('#dpdf[open]', { timeout: 20000 });
  console.log('  made in', Date.now() - t, 'ms');
  ok((await cam()) === c0, 'model view back as before');
  if (K !== 'empty' && K !== 'one') await p.fill('#pname', 'Zoë Müller-Lüdenscheidt');
  if (/typ/.test(K)) await p.fill('#pborn', '01.02.1980');
  await p.screenshot({ path: `p1_${K}_${lang}_dlg.png` });
  const [g] = await Promise.all([p.waitForEvent('download'), p.click('#psave')]);
  ok(/^pain-map-[\d-]+\.pdf$/.test(g.suggestedFilename()), 'file name', g.suggestedFilename());
  await g.saveAs(`pdfs/${K}_${lang}.pdf`);
  console.log('  note:', await p.$eval('#pless', (e) => (e.hidden ? '-' : e.textContent)));
  ok(!(await p.evaluate(() => /M.ller|1980/.test(JSON.stringify({ ...localStorage })))), 'name not stored');
  ok(
    await p.evaluate(() => {
      const d = document.querySelector('#dpdf').getBoundingClientRect();
      return [...document.querySelectorAll('#dpdf input,#dpdf button,#dpdf img')]
        .filter((e) => e.offsetParent)
        .every((e) => {
          const r = e.getBoundingClientRect();
          return r.left >= d.left && r.right <= d.right;
        });
    }),
    'everything inside the window',
  );
  await p.click('#pdfx');
  await p.waitForTimeout(400);
  ok((await p.inputValue('#pname')) === '', 'name cleared on closing');
  ok((await p.evaluate(() => localStorage.getItem('bodyPainMap.v1'))) === st, 'data unchanged');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 500));
  process.exit(1);
});
