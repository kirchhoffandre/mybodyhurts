const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm';
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const { b, p } = await L.open({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('bodyPainMap.v1')));
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(800);
  await p.tap('#cams [data-t=back]');
  await p.waitForTimeout(1000);
  const v = await (await p.$('#view canvas')).boundingBox(),
    T = async (x, y) => {
      await p.touchscreen.tap(v.x + v.width * x, v.y + v.height * y);
      await p.waitForTimeout(250);
    };
  await T(0.475, 0.4);
  ok((await st()).pins.length === 1, 'spot marked on the back');
  ok(await p.isVisible('#sprgo'), 'question is there');
  await p.tap('#sprgo');
  ok(
    (await p.isVisible('#tracebar')) &&
      (await p.$eval('#tracebar', (e) => {
        const a = e.getBoundingClientRect(),
          c = document.querySelector('#cams').getBoundingClientRect(),
          v = document.querySelector('#view').getBoundingClientRect();
        return (a.top >= v.bottom - 1 || a.left >= v.right - 1) && a.left >= 0 && a.right <= innerWidth;
      })),
    'drawing bar does not cover the model',
  );
  await T(0.455, 0.52);
  await T(0.46, 0.64);
  await p.screenshot({ path: `sq${sx}_0.png` });
  await T(0.46, 0.7);
  let d = await st();
  ok(
    d.pins.length === 1 && d.pins[0].spread.length === 3,
    'three taps make a line, no new spots',
    d.pins[0].spread?.length,
  );
  console.log('  ', await p.textContent('#sprl'));
  ok(/numb/i.test(await p.textContent('#sprw')), 'back to leg: warning shown');
  ok(
    await p.evaluate(() => {
      const w = document.querySelector('#sprw').getBoundingClientRect(),
        r = document.querySelector('#entry>.row').getBoundingClientRect();
      return w.bottom <= r.top + 2;
    }),
    'warning fully visible',
  );
  await T(0.8, 0.6);
  ok((await st()).pins[0].spread.length === 3, 'tap far beside the body adds nothing');
  await p.tap('#traceu');
  ok((await st()).pins[0].spread.length === 2, 'undo last');
  // turning by dragging while drawing adds nothing
  const c = await p.context().newCDPSession(p),
    pt = (x, y) => [{ x: v.x + v.width * x, y: v.y + v.height * y }];
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(0.3, 0.5) });
  for (let i = 1; i < 9; i++)
    await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(0.3 + i * 0.04, 0.5) });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.waitForTimeout(300);
  ok((await st()).pins[0].spread.length === 2, 'turning the model adds no point');
  await p.tap('#traced');
  ok(!(await p.isVisible('#tracebar')), 'done');
  await p.screenshot({ path: `sq${sx}_1.png` });
  await p.tap('#save');
  await p.waitForTimeout(200);
  await p.tap('#txt');
  const R = await p.inputValue('#rep');
  ok(
    /Spreads: .*→/.test(R),
    'in the report',
    R.split('\n').find((l) => /Spreads/.test(l)),
  );
  await p.tap('#txtx');
  const [g] = await Promise.all([p.waitForEvent('download'), p.tap('#png')]);
  await g.saveAs(`sq${sx}.png`);
  await p.tap('#pngx');
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('#bsave')]);
  await f.saveAs('sq.json');
  const F = JSON.parse(fs.readFileSync('sq.json'));
  ok(F.pins[0].spread.length === 2, 'in the backup file');
  await p.evaluate(() => document.querySelector('#log li').click());
  await p.waitForTimeout(900);
  // the message about the saved file lies over the button for a few seconds
  await p.waitForSelector('#toast', { state: 'hidden' });
  await p.click('#sprx');
  ok((await st()).pins[0].spread.length === 0 && !(await p.isVisible('#sprl')), 'line removed');
  await p.tap('#toast button');
  ok((await st()).pins[0].spread.length === 2, 'undo');
  await p.evaluate(() =>
    document.querySelector('[data-s=f][aria-pressed=false],[data-s=m][aria-pressed=false]').click(),
  );
  await p.waitForTimeout(1200);
  ok(await p.isVisible('#sprl'), 'line stays when the body is switched');
  await p.setInputFiles('#bfile', {
    name: 'x.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        ...F,
        pins: [{ ...F.pins[0], key: 'z', spread: [[1, 2], 'x', [1e9, 0, 0], [NaN, 0, 0], F.pins[0].spread[0]] }],
      }),
    ),
  });
  await p.waitForTimeout(300);
  await p.tap('#ladd');
  await p.waitForTimeout(400);
  ok((await st()).pins[1].spread.length === 1, 'damaged line points left out');
  await p.evaluate(() => document.querySelector('[data-l=de]').click());
  ok(!(await p.evaluate(() => /undefined|NaN/.test(document.body.innerText))), 'German wording complete');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 700));
  process.exit(1);
});
