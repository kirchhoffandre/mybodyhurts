const fs = require('fs'),
  L = require('./lib.cjs');
const K = 'bodyPainMap.v1';
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const day = 864e5,
    now = Date.now(),
    old = {
      lang: 'en',
      sex: 'm',
      pins: [
        {
          key: 'a1',
          p: [0.1, 0.52, 0.05],
          n: [0, 0, 1],
          id: 'patella',
          side: 'l',
          layer: 'bone',
          under: [],
          v: 7,
          types: ['dull'],
          notes: 'old note',
          inj: null,
          at: now - 20 * day,
        },
        {
          key: 'b2',
          p: [-0.12, 1.4, 0.08],
          n: [0, 0, 1],
          id: 'deltoid',
          side: 'r',
          layer: 'muscle',
          under: [],
          v: 4,
          types: [],
          notes: '',
          inj: null,
          at: now - 3 * day,
        },
      ],
      gen: [],
      hist: { med: { items: [{ a: 'Ibuprofen', b: '400 mg' }] } },
    };
  const { b, p } = await L.open({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    acceptDownloads: true,
  });
  const st = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K),
    load = async (d) => {
      await p.evaluate(() => {
        window.addEventListener('pagehide', (e) => e.stopImmediatePropagation(), true);
      });
      await p.evaluate(
        ([k, d]) => {
          const s = Storage.prototype.setItem;
          s.call(localStorage, k, JSON.stringify(d));
          Storage.prototype.setItem = () => {};
        },
        [K, d],
      );
      await p.reload();
      await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
    };
  await load(old);
  let d;
  ok((await p.$$eval('#log li', (l) => l.length)) === 2, 'old saved data loads');
  // check-in
  ok(!(await p.$eval('#today', (e) => e.open)) && (await p.isVisible('#todays')), 'today section offered');
  await p.click('#today summary');
  await p.$eval('#day_0', (e) => {
    e.value = 5;
    e.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.$eval('#day_1', (e) => {
    e.value = 0;
    e.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.locator('#today').scrollIntoViewIfNeeded();
  await p.screenshot({ path: 'b1_today.png' });
  await p.click('#daysave');
  d = await st();
  ok(
    d.pins[0].ser.map((e) => e.v).join() === '7,5' && d.pins[0].v === 5,
    'today adds a value',
    JSON.stringify(d.pins[0].ser.map((e) => e.v)),
  );
  ok(d.pins[1].v === 0, 'zero is possible');
  await p.click('#today summary');
  await p.$eval('#day_0', (e) => {
    e.value = 6;
    e.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await p.click('#daysave');
  d = await st();
  ok(d.pins[0].ser.map((e) => e.v).join() === '7,6', 'same day replaces, not doubles');
  // a longer history
  d.pins[0].ser = [20, 16, 13, 11, 8, 6, 3, 1].map((n, i) => ({ t: now - n * day, v: [7, 8, 6, 6, 5, 3, 4, 2][i] }));
  d.pins[0].v = 2;
  await load(d);
  await p.click('#log li');
  await p.waitForTimeout(900);
  ok(await p.isVisible('#trend svg'), 'curve shown');
  ok((await p.$$eval('#trend circle', (c) => c.length)) === 8, 'eight points');
  await p.locator('#trend').scrollIntoViewIfNeeded();
  const bx = await (await p.$('#trend svg')).boundingBox();
  await p.touchscreen.tap(bx.x + bx.width * 0.5, bx.y + 50);
  await p.waitForTimeout(150);
  console.log('   tap tooltip:', await p.textContent('#tipv'));
  await p.screenshot({ path: 'b1_trend.png' });
  await p.click('#hvals summary');
  const n0 = await p.$$eval('#hlist button', (x) => x.length);
  await p.click('#hlist button');
  ok(
    (await p.$$eval('#hlist button', (x) => x.length)) === n0 - 1 && (await st()).pins[0].v === 4,
    'removing a value falls back to the one before',
  );
  await p.click('#toast button');
  ok((await st()).pins[0].v === 2, 'undo brings it back');
  // questions
  await p.click('#ask summary');
  await p.fill('#since', '3 weeks');
  for (const k of [
    'patalways',
    'patcomes',
    'timemorn',
    'timesame',
    'worsestairs',
    'worsesit',
    'betterheat',
    'betternone',
    'betterrest',
  ])
    await p.click(`[data-ask=${k}]`);
  await p.locator('#ask').scrollIntoViewIfNeeded();
  await p.screenshot({ path: 'b1_ask.png' });
  await p.click('#save');
  d = await st();
  const q = d.pins[0].ask;
  ok(
    JSON.stringify(q) ===
      JSON.stringify({ since: '3 weeks', pat: ['comes'], time: ['same'], worse: ['stairs', 'sit'], better: ['rest'] }),
    'answers saved, contradictions dropped',
    JSON.stringify(q),
  );
  ok(d.pins[0].ser.length === 8, 'no value added when pain was not changed');
  for (const l of ['en', 'de']) {
    await p.evaluate((l) => document.querySelector(`[data-l=${l}]`).click(), l);
    await p.click('#txt');
    console.log((await p.inputValue('#rep')).split('\n').slice(6, 28).join('\n'));
    await p.click('#txtx');
    ok(
      !(await p.evaluate(() => /undefined|NaN|\{[dab]\}/.test(document.body.innerText))),
      'no gaps in the wording ' + l,
    );
  }
  // image
  const [pg] = await Promise.all([p.waitForEvent('download'), p.click('#png')]);
  await pg.saveAs('b1_png.png');
  await p.click('#pngx');
  // backup
  await p.evaluate(() => document.querySelector('[data-l=en]').click());
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bsave')]);
  await dl.saveAs('b1_backup.json');
  console.log('   file', dl.suggestedFilename(), await p.textContent('#bakon'));
  const F = JSON.parse(fs.readFileSync('b1_backup.json')),
    before = await st();
  ok(F.pins.length === 2 && F.hist.med.items.length === 1, 'file holds everything');
  const pick = async (obj, name = 'x.json') => {
    await p.setInputFiles('#bfile', {
      name,
      mimeType: 'application/json',
      buffer: Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj)),
    });
    await p.waitForTimeout(250);
  };
  for (const [t, x] of [
    ['not json', 'hello'],
    ['other json', { a: 1 }],
    ['newer', { ...F, version: 9 }],
    ['null', 'null'],
  ]) {
    await pick(x);
    ok(!(await p.$eval('#dload', (e) => e.open)), 'refused: ' + t, await p.textContent('#toast span'));
  }
  await pick({
    ...F,
    pins: [
      { ...F.pins[0], key: 'h1', id: 'constructor' },
      {
        ...F.pins[0],
        key: 'h2',
        at: 1e99,
        ser: [
          { t: 1e99, v: 3 },
          { t: 'x', v: null },
        ],
        side: 'toString',
        types: ['valueOf'],
        notes: '<img src=x onerror=alert(1)>',
        ask: { pat: ['toString'], since: {} },
        inj: { id: 'constructor' },
      },
    ],
  });
  await p.click('#ladd');
  await p.waitForTimeout(400);
  ok(
    (await p.$$eval('#log li', (l) => l.length)) === 3 && !(await p.$('#log img')),
    'damaged file: bad entry left out, rest made safe',
  );
  await p.click('#toast button');
  await p.waitForTimeout(300);
  ok((await p.$$eval('#log li', (l) => l.length)) === 2, 'undo of loading');
  // same spot from another phone: newer value and note there
  const G = structuredClone(F);
  G.pins[0].ser.push({ t: now + 1000, v: 9 });
  G.pins[0].notes = 'from the other phone';
  G.pins[0].ed = now + 9e6;
  G.pins.push({ ...G.pins[1], key: 'c3', p: [0.12, 1.4, 0.08], side: 'l' });
  G.hist.med.items.push({ a: 'Paracetamol', b: '' });
  G.sex = 'f';
  await pick(G);
  console.log('  ', await p.textContent('#loadw'));
  await p.screenshot({ path: 'b1_load.png' });
  await p.click('#ladd');
  await p.waitForTimeout(500);
  d = await st();
  ok(
    d.pins.length === 3 &&
      d.pins[0].v === 9 &&
      d.pins[0].ser.length === 9 &&
      d.pins[0].notes === 'from the other phone' &&
      d.hist.med.items.length === 2 &&
      d.sex === 'm',
    'add joins both',
    [d.pins.length, d.pins[0].ser.length, d.hist.med.items.length, d.sex].join(),
  );
  await pick(F);
  await p.click('#ladd');
  await p.waitForTimeout(400);
  d = await st();
  ok(
    d.pins.length === 3 && d.pins[0].v === 9 && d.pins[0].notes === 'from the other phone',
    'older file does not overwrite newer entries',
  );
  await pick({ ...F, sex: 'f' });
  await p.click('#lrep');
  await p.waitForTimeout(1500);
  d = await st();
  ok(
    d.pins.length === 2 &&
      d.sex === 'f' &&
      JSON.stringify(d.pins.map((x) => x.ser)) === JSON.stringify(before.pins.map((x) => x.ser)),
    'replace restores the file exactly, body included',
  );
  await p.click('#toast button');
  await p.waitForTimeout(1500);
  d = await st();
  ok(d.pins.length === 3 && d.sex === 'm', 'undo of replace');
  ok(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector('aside').scrollWidth <= document.querySelector('aside').clientWidth,
    ),
    'no sideways scroll',
  );
  await p.locator('#data').scrollIntoViewIfNeeded();
  await p.screenshot({ path: 'b1_data.png' });
  await load(d);
  ok((await p.$$eval('#log li', (l) => l.length)) === 3, 'all there after a reload');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 600));
  process.exit(1);
});
