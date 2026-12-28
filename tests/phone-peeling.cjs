const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const [w, h] = process.argv.slice(2, 4).map(Number),
  sx = process.argv[4],
  ok = (c, m, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
  };
(async () => {
  const html = 'window.__s=()=>({peel,pins,op,structs,solid,pick,renderer});';
  const { b, c, p } = await L.open(
    { viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
    html,
  );
  const W = (t) => p.waitForTimeout(t),
    D = await c.newCDPSession(p);
  const T = (type, x, y) =>
    D.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const drag = async (x0, y0, x1, y1, n = 12) => {
    await T('touchStart', x0, y0);
    for (let i = 1; i <= n; i++) {
      await T('touchMove', x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
      await W(16);
    }
    await T('touchEnd');
    await W(350);
  };
  const peel = () => p.evaluate(() => __s().peel),
    box = () => p.locator('#o-muscle').boundingBox(),
    st = () => p.evaluate(() => document.querySelector('#layers').scrollTop),
    shot = (n) => p.screenshot({ path: `${process.cwd()}/m6_${w}_${sx}_${n}.png` });
  await p.tap(`[data-s=${sx}]`);
  await p.locator('#cams [data-t=back]').tap();
  await W(1300);
  await p.locator('#layers > summary').tap();
  await W(300);
  await p.locator('#fine summary').tap();
  await W(300);
  const s0 = await st(); // unfolding brings the sliders into view
  let r = await box();
  const X = (v) => r.x + 8 + ((r.width - 16) * v) / 3,
    Y = r.y + r.height / 2;
  ok(r.y >= 0 && r.y + r.height <= h, 'slider visible without scrolling', JSON.stringify(r));
  console.log('slider', Math.round(r.width), 'x', r.height);
  let v = 0;
  for (const [to, want, name] of [
    [0.5, 0.5, 'half'],
    [1.06, 1, 'deep'],
    [2.08, 2, 'deepest'],
    [3, 3, 'none'],
  ]) {
    await drag(X(v), Y, X(to), Y);
    const g = await peel();
    ok(Math.abs(g - want) < 0.12, 'finger drag to ' + name, g);
    v = g;
    console.log('   label', await p.textContent('#v-muscle'));
    await shot(name);
  }
  ok((await st()) === s0, 'dragging sideways does not scroll the panel');
  await drag(X(3), Y, X(0), Y);
  ok((await peel()) === 0, 'drag back puts all in place', await peel());
  await p.touchscreen.tap(X(1), Y);
  await W(300);
  ok((await peel()) === 1, 'tap on the track jumps to deep', await peel());
  if (
    await p.evaluate(() => {
      const l = document.querySelector('#layers');
      return l.scrollHeight > l.clientHeight + 20;
    })
  ) {
    const s = await peel();
    await drag(X(0.4), Y + 4, X(0.4) + 2, Y - 70);
    console.log('   vertical swipe over slider: scroll', Math.round(await st()), 'peel', s, '->', await peel());
    ok((await peel()) === s, 'swiping up over the slider does not change it', await peel());
    await p.evaluate((s0) => (document.querySelector('#layers').scrollTop = s0), s0);
  } else console.log('   panel needs no scrolling');
  await drag(X(await peel()), Y, X(1), Y);
  // quick redraw while dragging
  ok(
    await p.evaluate(() => {
      const e = document.querySelector('#o-muscle'),
        t = performance.now();
      for (let i = 0; i < 30; i++) {
        e.value = i * 10;
        e.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const d = (performance.now() - t) / 30;
      console.debug(d);
      e.value = 100;
      e.dispatchEvent(new Event('input', { bubbles: true }));
      e.dispatchEvent(new Event('change', { bubbles: true }));
      return d < 16;
    }),
    'slider reacts within one frame',
  );
  const q = await p.evaluate(() => {
    const s = __s(),
      r = s.renderer.domElement.getBoundingClientRect(),
      c = document.querySelector('#deep').getBoundingClientRect().top;
    for (let y = r.top + r.height * 0.2; y < c - 20; y += 3)
      for (let x = r.left + r.width * 0.35; x < r.left + r.width * 0.65; x += 3) {
        const h = s.pick({ clientX: x, clientY: y, pointerType: 'touch' });
        if (h && h.object.userData.layer === 'muscle' && h.object.userData.depth > 1)
          return [x, y, h.object.userData.id, h.object.userData.depth];
      }
  });
  await p.touchscreen.tap(q[0], q[1]);
  await W(700);
  const n = await p.evaluate(() => __s().pins.map((p) => p.id));
  ok(n.length === 1 && n[0].replace('~', '') === q[2], 'tap marks the deep muscle ' + q[2], n.join());
  ok(await p.locator('#entry').isVisible(), 'entry opens');
  await shot('marked');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
