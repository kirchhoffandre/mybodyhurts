const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const h = 'window.__s=()=>({op,pick,pickAt,renderer,depth:level()});';
  const { b, p } = await L.open({ viewport: { width: 1280, height: 900 } }, h);
  const s = () =>
      p.evaluate(() => {
        const s = __s();
        return [
          s.depth,
          s.op.muscle,
          s.op.bone,
          document.querySelector('[data-p=pMuscle]').getAttribute('aria-pressed'),
        ].join();
      }),
    c = (q) => p.click(q);
  const peelSet = async (v) => {
    await p.locator('#o-muscle').evaluate((e, v) => {
      e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true }));
      e.dispatchEvent(new Event('change', { bubbles: true }));
    }, v);
  };
  await c('[data-l=en]');
  await c('[data-p=pMuscle]');
  ok((await s()) === '1,100,0,true', 'muscles only', await s());
  await peelSet(100);
  ok((await s()) === '2,100,100,false', 'deep shows bones', await s());
  await peelSet(200);
  await peelSet(0);
  ok((await s()) === '1,100,0,true', 'surface restores', await s());
  await peelSet(200);
  await c('[data-p=pMuscle]');
  ok((await s()) === '1,100,0,true', 'muscles only after deepest', await s());
  await c('[data-p=pAll]');
  await peelSet(100);
  await peelSet(0);
  ok((await s()) === '1,100,100,false', 'all layers keeps bones', await s());
  await c('[data-p=pMuscle]');
  await c('#cams [data-t=front]');
  await p.waitForTimeout(1300);
  const q = await p.evaluate(() => {
    const s = __s(),
      r = s.renderer.domElement.getBoundingClientRect();
    for (let y = 300; y < 600; y += 3)
      for (let x = r.width * 0.4; x < r.width * 0.6; x += 3) {
        const e = { clientX: r.left + x, clientY: r.top + y },
          a = s.pickAt(e),
          b = s.pick(e);
        if (a && a.object.userData.kind === 'fascia' && b.object.userData.kind === 'muscle')
          return [e.clientX, e.clientY, b.object.userData.id];
      }
  });
  await p.mouse.click(q[0], q[1]);
  await p.waitForTimeout(300);
  await c('#save');
  const n = await p.evaluate(() => JSON.parse(localStorage['bodyPainMap.v1']).pins[0]);
  ok(n && n.id === q[2], 'near miss marks the muscle ' + q[2], JSON.stringify(n));
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
