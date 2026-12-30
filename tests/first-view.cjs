/** What a new visitor sees: a body with its skin, the question, one bar that goes deeper, two menus. */
const L = require('./lib.cjs');
const [w = 390, h = 844] = process.argv.slice(2, 4).map(Number),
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
    W = (t) => p.waitForTimeout(t),
    ops = () => p.evaluate(() => [app.op.skin, app.peel, app.op.bone, app.op.lig].join()),
    box = (q) =>
      p.locator(q).evaluate((e) => {
        const r = e.getBoundingClientRect();
        return { l: r.left, t: r.top, r: r.right, b: r.bottom };
      }),
    at = (x, y) =>
      p.evaluate(
        ([x, y]) => {
          const v = new app.THREE.Vector3(x, y, 0.1).project(app.camera),
            r = app.view.getBoundingClientRect();
          return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
        },
        [x, y],
      );
  /** Tap a stop and wait until the bar has got there; how long that takes depends on the machine. */
  const stop = async (i) => {
    await p.locator('#stops button').nth(i).tap();
    await p
      .waitForFunction((i) => document.querySelector('#stops').children[i].ariaPressed === 'true', i, {
        timeout: 20000,
      })
      .catch(() => {});
    await still();
  };
  // until the first picture is drawn, and nothing is still moving
  const still = () => p.waitForFunction(() => !app.dirty && !app.move);
  await still();
  await W(400);
  await p.screenshot({ path: `fv_${w}.png` });
  ok(
    (await p.innerText('#hint h2')) === (de ? 'Wo tut es weh?' : 'Where does it hurt?'),
    'question in the own language',
  );
  ok((await ops()) === '100,0,100,100' && !(await p.isVisible('#spots')), 'skin on, no empty lists');
  ok(
    await p.evaluate(() => app.structs.every((m) => m.userData.layer === 'skin' || !m.visible)),
    'nothing shows through the skin',
  );
  const d = await box('#deep'),
    c = await box('#cams'),
    l = await box('#layers');
  ok(
    d.l >= 0 && d.r <= w && c.r <= w && c.b <= d.t + 4 && (l.b <= c.t + 4 || l.r <= c.l),
    'bar, view buttons and layers do not overlap',
  );
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  // the body stands clear of the bar
  const feet = await p.evaluate(() => {
    const v = new app.THREE.Vector3(0, 0, 0).project(app.camera),
      r = app.view.getBoundingClientRect();
    return r.top + ((1 - v.y) / 2) * r.height;
  });
  ok(feet < d.t, 'feet above the bar', feet + ' ' + d.t);
  const who = await p.locator('#who').innerText();
  ok(
    de ? /Körper: Mann\s+Sprache: Deutsch/.test(who) : /Body: Male\s+Language: English/.test(who),
    'top bar names body and language',
    who,
  );
  const bar = await Promise.all(['h1', '#who', '.menu > .main'].map(box));
  ok(
    bar[0].r <= bar[1].l && bar[1].r <= bar[2].l && bar[2].r <= w && bar[2].b - bar[0].t < 60,
    'top bar on one line',
    JSON.stringify(bar),
  );
  // a tap beside an open menu only closes it
  await p.locator('#who').tap();
  ok(await p.isVisible('#sex'), 'menu opens');
  const m = await box('.menu[open] .drop');
  ok(m.l >= 0 && m.r <= w, 'menu on screen', JSON.stringify(m));
  await p.screenshot({ path: `fv_${w}_menu.png` });
  const v = await box('#view');
  await p.touchscreen.tap(Math.min(30, m.l / 2), v.b - 90);
  await W(200);
  ok(!(await p.isVisible('#sex')) && (await n()) === 0, 'tap outside closes the menu and marks nothing');
  // mark on the skin: names the region, offers what is common there
  await p.touchscreen.tap(...(await at(0.08, 1.3)));
  await W(300);
  ok(
    await p.evaluate(() => app.pins.length === 1 && app.pins[0].layer === 'skin' && app.pins[0].under.length > 0),
    'spot on the skin knows what lies beneath',
  );
  ok((await p.locator('#injlist .sug').count()) > 2, 'suggestions for the region');
  await p.tap('[data-k=dull]');
  await p.tap('#save');
  ok(await p.isVisible('#spots'), 'spot listed');
  // the bar
  for (const [i, want] of [
    [1, '30,0,100,100'],
    [2, '25,1,100,100'],
    [4, '14,3,100,0'],
    [0, '100,0,100,100'],
  ]) {
    await stop(i);
    ok((await ops()) === want, 'stop ' + i, await ops());
    ok((await p.locator('#stops button').nth(i).getAttribute('aria-pressed')) === 'true', 'marked as chosen');
  }
  await p.locator('#depth').fill('155');
  ok((await ops()).startsWith('27,0.55'), 'between two stops', await ops());
  await p.evaluate(() => document.querySelector('[data-p=pNerv]').click());
  ok(await p.locator('#deep').evaluate((e) => e.classList.contains('off')), 'a view of its own leaves the bar');
  await stop(1);
  ok(!(await p.evaluate(() => app.nervV)) && (await ops()) === '30,0,100,100', 'and the bar leads back');
  // a muscle spot under solid skin is laid open when picked from the list
  await p.touchscreen.tap(...(await at(-0.1, 0.75)));
  await W(300);
  ok((await p.evaluate(() => app.pins.at(-1).layer)) !== 'skin', 'spot on a muscle');
  await p.tap('[data-k=dull]');
  await p.tap('#save');
  await stop(0);
  await p.tap('#log li:last-child');
  await still();
  ok((await p.evaluate(() => app.op.skin)) <= 30, 'skin opens for it');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok((await p.evaluate(() => app.op.skin)) <= 30 && (await n()) === 2, 'view and spots stay after a reload');
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
