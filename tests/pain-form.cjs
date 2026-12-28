/** The form of a spot: nothing is recorded that was not entered, warnings come first, anatomy last. */
const L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const { b, p } = await L.open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('bodyPainMap.v1') || '{}').pins || []),
    n = () => p.locator('#log li').count(),
    w = (t) => p.waitForTimeout(t),
    tap = async (x, y) => {
      await p.touchscreen.tap(x, y);
      await w(300);
    },
    top = (q) => p.locator(q).evaluate((e) => e.getBoundingClientRect().top);
  await p.tap('[data-l=en]');
  await w(500);
  const at = (x, y) =>
    p.evaluate(
      ([x, y]) => {
        const v = new app.THREE.Vector3(x, y, 0.1).project(app.camera),
          r = app.view.getBoundingClientRect();
        return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
      },
      [x, y],
    );
  await tap(...(await at(0.09, 1.33))); // chest
  ok(/heart/.test(await p.textContent('#chest')), 'chest note');
  await p.screenshot({ path: 'pf1.png' });
  const aside = await p.locator('aside').evaluate((e) => e.getBoundingClientRect().bottom);
  ok((await top('#chest')) < aside - 100 && (await top('#chest')) < (await top('#int')), 'warning seen at once');
  ok(
    (await top('#int')) < (await top('#types')) &&
      (await top('#types')) < (await top('#notes')) &&
      (await top('#notes')) < (await top('#about')) &&
      (await top('#about')) < (await top('#injury')),
    'pain first, anatomy after it',
  );
  ok(!(await p.locator('#about').evaluate((e) => e.open)), 'anatomy closed');
  ok((await p.textContent('#val')) === '–' && (await S())[0].v === null, 'no strength made up');
  // a stray tap
  await p.tap('#close');
  ok((await n()) === 0 && (await S()).length === 0, 'closing an untouched spot removes it');
  await p.tap('#toast button');
  ok((await n()) === 1, 'undo brings it back');
  await p.tap('#log li');
  await w(1300);
  await p.tap('#close');
  ok((await n()) === 1, 'a spot from the list stays when closed');
  // left without a strength: said so everywhere
  ok(/strength not stated/.test(await p.innerText('#log')), 'list says so');
  await p.tap('#today summary');
  ok((await p.textContent('#days output')) === '–', 'today: blank as well');
  await p.tap('#daysave');
  ok((await S())[0].v === null, 'today saves nothing that was not set');
  await p.tap('#txt');
  const t = await p.inputValue('#rep');
  ok(/not stated/.test(t) && !/null|undefined|\d\/10/.test(t), 'text report', t);
  await p.tap('#txtx');
  await p.tap('#pdf');
  await w(2500);
  await p.screenshot({ path: 'pf2.png' });
  await p.tap('#pdfx');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok((await S())[0].v === null && (await n()) === 1, 'still blank after a reload');
  // a tap exactly where the slider rests sets 5; tapping its label or scrolling over it sets nothing
  await p.tap('#log li');
  await w(1300);
  await p.tap('label[for=int]');
  ok((await p.textContent('#val')) === '–', 'label sets nothing');
  await p.evaluate(() => {
    const e = document.querySelector('#int'),
      o = { bubbles: true, pointerType: 'touch' };
    e.dispatchEvent(new PointerEvent('pointerdown', o));
    e.value = 8;
    e.dispatchEvent(new Event('input', { bubbles: true }));
    e.dispatchEvent(new PointerEvent('pointercancel', o));
  });
  await w(100);
  ok((await p.textContent('#val')) === '–', 'scrolling sets nothing');
  await p.locator('#int').scrollIntoViewIfNeeded();
  const r = await p.locator('#int').boundingBox();
  await tap(r.x + r.width / 2, r.y + r.height / 2);
  ok((await p.textContent('#val')) === '5' && !(await p.isVisible('#unset')), 'tap in the middle sets 5');
  await p.screenshot({ path: 'pf3.png' });
  await p.tap('#save');
  ok((await S())[0].v === 5 && (await S())[0].ser.length === 1, 'saved with one value');
  // anything entered keeps a new spot
  await p.tap('#cams [data-t=reset]');
  await w(1300);
  await tap(...(await at(-0.1, 0.75))); // thigh
  await p.tap('[data-k=dull]');
  await p.tap('#close');
  const s = await S();
  ok(s.length === 2 && s[1].v === null && s[1].types[0] === 'dull', 'type alone keeps the spot');
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
