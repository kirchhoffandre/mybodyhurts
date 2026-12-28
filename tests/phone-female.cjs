const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const [w, h] = process.argv.slice(2).map(Number),
  ok = (c, m, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
  };
(async () => {
  const { b, p } = await L.open({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const W = (t) => p.waitForTimeout(t);
  await W(500);
  await p.tap('[data-s=f]');
  await W(1800);
  ok((await p.getAttribute('#sex [data-s=f]', 'aria-pressed')) === 'true', 'female on');
  for (const [i, n] of [
    [0, 'front'],
    [1, 'back'],
    [2, 'left'],
  ]) {
    await p.locator('#cams button').nth(i).tap();
    await W(1300);
    await p.screenshot({ path: `${process.cwd()}/mf_${w}_${n}.png` });
  }
  await p.locator('#cams button').last().tap();
  await W(1300);
  const R = (q) =>
    p.evaluate((q) => {
      const r = document.querySelector(q).getBoundingClientRect();
      return [r.left, r.top, r.right, r.bottom].map(Math.round);
    }, q);
  const over = async () => {
    const a = await R('#layers'),
      v = await R('#view');
    return (
      Math.max(0, Math.min(a[2], v[2]) - Math.max(a[0], v[0])) *
      Math.max(0, Math.min(a[3], v[3]) - Math.max(a[1], v[1]))
    );
  };
  const innerH = (v) => v[3];
  const shot = async (n) => p.screenshot({ path: `${process.cwd()}/mf_${w}_${n}.png` });
  ok(!(await p.evaluate(() => document.querySelector('#layers').open)), 'closed at start');
  await shot(0);
  await p.locator('#layers > summary').tap();
  await W(300);
  ok((await over()) === 0, 'open panel does not touch the model', await over());
  ok(String(await R('#layers')) === String(await R('aside')), 'exactly over the side column');
  await shot(1);
  ok(
    await p.evaluate(() => {
      const l = document.querySelector('#layers');
      return l.scrollWidth <= l.clientWidth && document.documentElement.scrollWidth <= innerWidth;
    }),
    'nothing cut off sideways',
  );
  await p.locator('#o-lig').evaluate((e) => {
    e.value = 20;
    e.dispatchEvent(new Event('input', { bubbles: true }));
  });
  ok((await p.textContent('#v-lig')) === '20%', 'slider works');
  await p.locator('[data-p=pBone]').tap();
  await W(300);
  await p.locator('#fine summary').tap();
  await W(200);
  const peelSet = async (v) => {
    await p.locator('#o-muscle').evaluate((e, v) => {
      e.value = v;
      e.dispatchEvent(new Event('input', { bubbles: true }));
      e.dispatchEvent(new Event('change', { bubbles: true }));
    }, v);
  };
  await peelSet(150);
  ok((await p.textContent('#v-muscle')) === 'Deepest', 'peel slider');
  {
    const v = await R('#layers');
    const r = await R('#peelbox');
    ok(r[0] >= v[0] && r[2] <= v[2] && r[1] < innerH(v), 'peel slider in panel');
  }
  await p.locator('[data-p=pAll]').tap();
  await W(300);
  await p.locator('#layers > summary').tap();
  await W(200);
  ok(
    !(await p.evaluate(() => document.querySelector('#layers').open || document.querySelector('aside').inert)),
    'closes again',
  );
  await p.locator('#layers > summary').tap();
  await W(200);
  const v = await R('#view');
  let hit = false;
  for (const f of [0.3, 0.4, 0.5]) {
    await p.touchscreen.tap((v[0] + v[2]) / 2 + 4, v[1] + (v[3] - v[1]) * f);
    await W(300);
    if (await p.locator('#entry').isVisible()) {
      hit = true;
      break;
    }
  }
  ok(
    hit && !(await p.evaluate(() => document.querySelector('#layers').open)),
    'marking a spot closes the panel and shows the entry',
  );
  await W(500);
  await shot(2);
  await p.click('#save');
  await p.locator('#layers > summary').tap();
  await p.setViewportSize({ width: h, height: w });
  await W(500);
  ok(
    (await over()) === 0 || !(await p.evaluate(() => document.querySelector('#layers').open)),
    'still clear after turning the device',
  );
  await shot(3);
  await p.keyboard.press('Escape');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
