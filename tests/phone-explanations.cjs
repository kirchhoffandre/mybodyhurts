const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const [w, h] = process.argv.slice(2).map(Number),
  ok = (c, m, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
  };
(async () => {
  const html = 'window.__s=()=>({INJ,injName,camera,pins,toBody,THREE,sex});';
  const { b, p } = await L.open(
    { viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
    html,
  );
  const W = (t) => p.waitForTimeout(t);
  await p.locator('#sex [data-s=f]').tap();
  await p.locator('#lang [data-l=de]').tap();
  await W(900);
  const F = await p.evaluate(() => {
    const s = __s();
    return Object.keys(s.INJ)
      .filter((k) => s.INJ[k].sx === 'f')
      .map((k) => [k, s.injName(k)]);
  });
  console.log(F.length, 'female entries');
  for (const [k, n] of F) {
    await p.locator('#find').fill(n);
    const r = p.locator('#found button').first();
    if (!(await r.count())) {
      ok(false, 'found ' + n);
      continue;
    }
    await r.tap();
    await W(1100);
    const t = p.locator('#toast button');
    if (!(await p.locator('#entry').isVisible()) && (await t.isVisible())) await t.tap();
    await W(250);
    ok(await p.locator('#entry').isVisible(), 'marked ' + n);
    ok(
      (await p.textContent('#injname')).includes(n) && /Typische Anzeichen/.test(await p.innerText('#injinfo')),
      'explained ' + n,
    );
    const q = await p.evaluate(() => {
      const s = __s(),
        P = s.pins.at(-1),
        v = new s.THREE.Vector3(...s.toBody(P.p, P.layer)).project(s.camera),
        c = document.querySelector('#view canvas').getBoundingClientRect(),
        x = c.left + ((v.x + 1) / 2) * c.width,
        y = c.top + ((1 - v.y) / 2) * c.height,
        e = document.elementFromPoint(x, y);
      return { x: Math.round(x), y: Math.round(y), on: e?.tagName };
    });
    ok(q.on === 'CANVAS', 'pin in free view ' + n, JSON.stringify(q));
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
    if (k === 'mastalgia' || k === 'pgp') await p.screenshot({ path: `${process.cwd()}/m4f_${w}_${k}.png` });
    await p.locator('#save').tap();
  }
  const n = await p.evaluate(() => __s().pins.length);
  ok(n === F.length, 'all saved', n);
  await p.reload();
  await p.waitForFunction(() => document.querySelector('#load').hidden, null, { timeout: 40000 });
  ok((await p.evaluate(() => __s().sex === 'f' && __s().pins.length)) === n, 'female and pins kept after reopening');
  await p.locator('#layers summary').tap();
  await p.locator('[data-p=pSkin]').tap();
  await W(300);
  await p.screenshot({ path: `${process.cwd()}/m4f_${w}_skin.png` });
  await p.locator('#sex [data-s=m]').tap();
  await W(900);
  ok((await p.evaluate(() => __s().sex)) === 'm', 'switch works while layers open');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
