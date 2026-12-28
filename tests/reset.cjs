// The reset button: back to the first view with the spots kept, or everything deleted after a second question.
const L = require('./lib.cjs');
const W = +(process.argv[2] || 390),
  lang = process.argv[3] || 'en';
let bad = 0;
const ok = (c, t, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', t, c ? '' : x);
};
(async () => {
  const { b, p } = await L.open({ first: true, viewport: { width: W, height: 664 }, hasTouch: true, isMobile: true });
  await p.tap(`[data-l=${lang}]`);
  const still = () => p.waitForFunction(() => !app.move && !app.dirty),
    view = () =>
      p.evaluate(() =>
        JSON.stringify([
          app.op,
          app.peel,
          app.solo,
          app.trail,
          [app.tendV, app.nervV, app.fascV, app.jointV, app.vessV],
          app.cut.ax,
          app.camera.position.toArray().map((v) => +v.toFixed(3)),
          app.controls.target.toArray().map((v) => +v.toFixed(3)),
        ]),
      );
  await still();
  const first = await view();
  const v = await p.locator('#view canvas').boundingBox();
  await p.touchscreen.tap(v.x + v.width / 2, v.y + v.height * 0.4);
  await p.waitForFunction(() => app.pins.length === 1);

  for (const [name, change] of [
    [
      'cut, vessels, from behind',
      () => (document.querySelector('[data-p=pVess]').click(), app.cutSet('y'), app.cam('back')),
    ],
    ['one part alone', () => app.show(app.structs.find((m) => m.userData.id === 'lgACL'))],
    ['a muscle chain', () => document.querySelector('[data-p=pLine]').click()],
    ['muscles half peeled', () => (app.setPeel(1.5), app.applyOpacity(), app.cam('left'))],
  ]) {
    await p.evaluate(change);
    await still();
    ok((await view()) !== first, 'changed: ' + name);
    await p.evaluate(() => scrollTo(0, 0));
    await p.tap('#rst');
    if (name.startsWith('cut')) await p.screenshot({ path: `reset_${W}_${lang}.png` });
    await p.tap('#rstview');
    await still();
    await p.waitForTimeout(100);
    ok((await view()) === first, 'reset: ' + name, (await view()) + '\n' + first);
  }
  ok((await p.evaluate(() => app.pins.length)) === 1, 'the spot is kept');
  // with the typeface that comes with the app
  const oneLine = await p.evaluate(() => {
    const [h, a] = ['h1', '.acts'].map((q) => document.querySelector(q).getBoundingClientRect());
    return h.right <= a.left && h.top < a.bottom && a.top < h.bottom;
  });
  ok(W < 390 || oneLine, 'title and buttons in one line on a normal phone');
  // a wide font, so that the result does not depend on the fonts of the machine
  await p.addStyleTag({ content: "* { font-family: 'DejaVu Sans', Verdana, sans-serif !important }" });
  const fits = await p.evaluate(() => {
    const r = [...document.querySelectorAll('.acts summary, h1')].map((e) => e.getBoundingClientRect());
    return (
      document.documentElement.scrollWidth <= innerWidth &&
      r.every((q) => q.left >= 0 && q.right <= innerWidth && q.height < 45)
    );
  });
  ok(fits, 'the top bar fits');
  const cams = await p
    .locator('#cams')
    .evaluate((e) => [e.getBoundingClientRect().left, e.getBoundingClientRect().right, e.scrollWidth - e.clientWidth]);
  ok(cams[0] >= 0 && cams[1] <= W && cams[2] <= 0, 'the view buttons fit', cams);
  await p.screenshot({ path: `reset_bar_${W}_${lang}.png` });

  await p.tap('#rst');
  await p.tap('#rstno');
  ok((await p.evaluate(() => app.pins.length)) === 1, 'cancel changes nothing');
  await p.tap('#rst');
  await p.tap('#rstall');
  ok(await p.isVisible('#dwipe'), 'deleting asks once more');
  await p.tap('#wipeyes');
  ok((await p.evaluate(() => app.pins.length)) === 0, 'then everything is deleted');
  await p.tap('#toast button');
  ok((await p.evaluate(() => app.pins.length)) === 1, 'and can be undone');
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
