const L = require('./lib.cjs');
(async () => {
  const [w, h] = process.argv.slice(2).map(Number),
    ph = h < 500;
  const { b, p } = await L.open({
    viewport: { width: w, height: h },
    ...(ph ? { hasTouch: true, isMobile: true } : {}),
    deviceScaleFactor: 1,
  });
  let bad = 0;
  const ok = (c, t) => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t);
  };
  await p.click('[data-l=de]');
  await p.waitForTimeout(700);
  const v = await (await p.$('#view canvas')).boundingBox(),
    T = async (x, y) => {
      await p.mouse.click(v.x + v.width * x, v.y + v.height * y);
      await p.waitForTimeout(300);
    };
  await T(0.5, 0.25);
  await p.click('#sprgo');
  await T(0.5, 0.34);
  await T(0.5, 0.4);
  const q = await p.evaluate(() => {
    const R = (s) => document.querySelector(s).getBoundingClientRect(),
      a = R('#tracebar'),
      c = R('#cams'),
      x = !(a.bottom <= c.top || a.top >= c.bottom || a.right <= c.left || a.left >= c.right);
    return {
      x,
      in: a.left >= 0 && a.right <= innerWidth && a.bottom <= innerHeight,
      n: JSON.parse(localStorage.getItem('bodyPainMap.v1')).pins[0].spread.length,
    };
  });
  ok(!q.x, 'bar clear of the view buttons');
  ok(q.in, 'bar on screen');
  ok(q.n === 2, 'two points ' + q.n);
  await p.screenshot({ path: `sl_${w}.png` });
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
