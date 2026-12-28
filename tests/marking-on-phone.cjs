/** Marking and describing a spot on a phone: room for the form, moving closer, the list afterwards, search, names. */
const L = require('./lib.cjs');
const [w, h] = process.argv.slice(2, 4).map(Number),
  de = process.argv[4] === 'de';
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const { b, p } = await L.open({
    first: true,
    viewport: { width: w, height: h },
    hasTouch: true,
    isMobile: true,
    locale: de ? 'de-DE' : 'en-GB',
  });
  const n = () => p.evaluate(() => app.pins.length),
    still = async () => {
      await p.waitForTimeout(150);
      await p.waitForFunction(() => !app.dirty && !app.move);
    },
    far = () => p.evaluate(() => app.camera.position.distanceTo(app.controls.target) / app.HOME[2]),
    box = (q) => p.locator(q).evaluate((e) => e.getBoundingClientRect().toJSON()),
    at = (x, y) =>
      p.evaluate(
        ([x, y]) => {
          const v = new app.THREE.Vector3(x, y, 0.1).project(app.camera),
            r = app.view.getBoundingClientRect();
          return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
        },
        [x, y],
      ),
    apart = (Q) =>
      p.evaluate((Q) => {
        const R = Q.map((q) => document.querySelector(q))
          .filter((e) => e.getClientRects().length)
          .map((e) => e.getBoundingClientRect());
        return R.every((a, i) =>
          R.every((c, j) => i >= j || a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top),
        );
      }, Q),
    parts = ['#layers', '#cams', '#zoom', '#deep'];
  await still();
  // buttons to move closer, up and down
  await p.tap('#zin');
  await still();
  ok((await far()) < 0.65 && (await p.isVisible('#zup')), 'moves closer', await far());
  ok(await apart(parts), 'buttons do not overlap while close');
  const y = () => p.evaluate(() => app.controls.target.y),
    y0 = await y();
  await p.tap('#zdown');
  await still();
  ok((await y()) < y0 - 0.1, 'goes down the body');
  await p.tap('#cams [data-t=reset]');
  await still();
  ok(!(await p.isVisible('#zup')) && (await n()) === 0, 'nothing marked by the buttons');
  // a new spot
  const v0 = await box('#view');
  await p.touchscreen.tap(...(await at(0.09, 1.33)));
  await still();
  await still();
  ok((await n()) === 1 && (await box('#view')).height < v0.height - 60, 'the form gets more room');
  ok(await p.evaluate(() => !app.draft.types.length && app.draft.v == null), 'the tap presses nothing in the form');
  const spot = await p.evaluate(() => {
    const v = new app.THREE.Vector3(...app.pins[0].p).project(app.camera);
    return Math.max(Math.abs(v.x), Math.abs(v.y));
  });
  ok((await far()) < 0.8 && spot < 0.5, 'closer, with the spot in the middle', spot);
  ok(await apart(parts), 'buttons do not overlap above the form');
  const int = await box('#int'),
    row = await box('#entry > .row');
  ok(int.bottom <= row.top + 1, 'strength is seen at once', `${int.bottom} ${row.top}`);
  ok(
    await p.evaluate(() =>
      [...document.querySelectorAll('#entry > .row button')].every((e) => e.scrollWidth <= e.clientWidth),
    ),
    'buttons are not cut off',
  );
  ok(
    (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#chest')).fontSize))) >= 16,
    'warning',
  );
  // drawing where it spreads needs the whole body
  await p.tap('#sprgo');
  await still();
  await still();
  ok((await box('#view')).height === v0.height && (await far()) > 0.95, 'whole body for drawing', await far());
  await p.tap('#traced');
  await still();
  ok(Math.abs((await far()) - 1) < 0.02, 'the whole body also fits above the form', await far());
  await p.tap('[data-k=dull]');
  await p.evaluate(() => (document.querySelector('aside').scrollTop = 600));
  await p.tap('#save');
  await still();
  await still();
  const li = await box('#log li'),
    side = await box('aside');
  ok(li.top >= side.top && li.bottom <= side.bottom, 'the saved spot is seen');
  ok(await p.evaluate(() => document.activeElement === document.querySelector('#log li')), 'and has the focus');
  ok((await box('#toast')).bottom <= side.top, 'the message does not cover the list');
  ok((await far()) > 0.95, 'whole body again', await far());
  // the camera follows the size of the view at once, also in the cut view
  const shape = await p.evaluate(() => {
    const off = () => Math.abs(app.camera.aspect / (app.view.clientWidth / app.view.clientHeight) - 1);
    app.cutSet('y');
    app.open(app.pins[0]);
    const a = off();
    document.querySelector('#save').click();
    const b = off();
    app.cutOff();
    app.cam('reset');
    return Math.max(a, b);
  });
  ok(shape < 0.01, 'camera and view have the same shape', shape);
  await still();
  // a part that was looked up stays offered, and Enter in the search does not mark it at once
  await p.fill('#find', 'piriformis');
  await p.keyboard.press('Enter');
  await still();
  ok((await n()) === 1, 'Enter only shows it');
  ok(await p.evaluate(() => document.activeElement.id === 'markit'), 'the button to mark it has the focus');
  await p.waitForTimeout(7500);
  ok(/iriformis|Birnen/.test(await p.innerText('#shownt')) && (await p.isVisible('#markit')), 'still offered');
  await p.keyboard.press('Enter');
  ok((await n()) === 2 && !(await p.isVisible('#shown')), 'marked with the keyboard');
  await p.tap('#save');
  // language and names are two settings
  await p.tap('#who');
  await p.evaluate(() => document.querySelector('[data-n=la]').click());
  ok(
    (await p.textContent('#logt')).startsWith(de ? 'Markierte' : 'Marked') &&
      (await p.evaluate(() => document.documentElement.lang)) === (de ? 'de' : 'en') &&
      /Musculus piriformis/.test(await p.textContent('#log')),
    'Latin names, same language',
  );
  // the setting of earlier versions, where Latin was one of the languages
  const old = await p.evaluate(() => {
    localStorage['bodyPainMap.v1'] = JSON.stringify({ lang: 'la' });
    app.nameIn = 'own';
    app.restore();
    return [app.lang, app.nameIn].join();
  });
  ok(old === (de ? 'de,la' : 'en,la'), 'earlier setting is understood', old);
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
