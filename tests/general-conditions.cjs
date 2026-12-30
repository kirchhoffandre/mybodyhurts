const L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const { b, p } = await L.open();
  const S = () => p.evaluate(() => JSON.parse(localStorage['bodyPainMap.v1'] || '{}')),
    w = (t) => p.waitForTimeout(t),
    ready = () => p.waitForSelector('#load', { state: 'hidden' });
  await p.click('[data-l=en]');
  ok(!(await p.isVisible('#genh')), 'folded away at first');
  await p.click('#genh');
  ok((await p.locator('#genlist .chips button').count()) === 29, '29 choices');
  await p.locator('#genlist button', { hasText: 'Rheumatoid arthritis' }).click();
  await p.locator('#genset button').first().click();
  ok(/What usually helps/.test(await p.innerText('#genset .gen')), 'says what usually helps');
  await p.fill('#genown', '<i>My own</i> illness');
  await p.keyboard.press('Enter');
  await p.fill('#genown', '<I>my own</i> illness');
  await p.click('#genadd');
  ok((await S()).gen.length === 2, 'own words added once');
  await p.evaluate(() => (document.querySelector('#extra').open = false));
  await p.fill('#find', 'fibro');
  await p.locator('#found button', { hasText: 'General conditions' }).click();
  ok(await p.isVisible('#genset'), 'search opens the section');
  let g = (await S()).gen;
  ok(
    g.length === 3 && g[0].by === 'dx' && g[2].id === 'fibro' && g[2].by === 'sus',
    'found by search, stored',
    JSON.stringify(g),
  );
  await w(300);
  await p.locator('aside').screenshot({ path: process.cwd() + '/j1.png' });
  await p.click('#txt');
  let t = await p.inputValue('#rep');
  ok(
    t.indexOf('General conditions') > 0 && /- Rheumatoid arthritis \(Diagnosed by a clinician\)/.test(t),
    'in the report without any pin',
    t,
  );
  await p.click('#txtx');
  await p.click('#cams [data-t=front]');
  await w(1200);
  await p.mouse.click(440, 330);
  await w(300);
  await p.click('#save');
  await p.click('#txt');
  t = await p.inputValue('#rep');
  ok(t.indexOf('General conditions') < t.indexOf('1. '), 'above the pins');
  await p.click('#txtx');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#png')]);
  await d.saveAs(process.cwd() + '/export3.png');
  await p.click('#pngx');
  await p.click('#clear');
  await p.click('#clearyes');
  g = await S();
  ok(g.pins.length === 0 && g.gen.length === 3, 'clearing pins keeps them');
  await p.locator('#genset .gen').nth(1).locator('.rm').click();
  ok((await S()).gen.length === 2, 'remove');
  await p.click('#toast button');
  ok((await S()).gen.length === 3, 'undo');
  await p.reload();
  await ready();
  ok(/\(3\)/.test(await p.textContent('#genh')), 'survives reload');
  ok(/optional.*\(3\)/.test(await p.textContent('#extrah')), 'the closed section says how much is in it');
  await p.click('[data-l=de]');
  ok(/Allgemeine/.test(await p.textContent('#genh')), 'German');
  await p.evaluate(() => {
    const d = JSON.parse(localStorage['bodyPainMap.v1']);
    d.gen = [null, 5, { id: 'toString' }, { id: 'ra', by: 'x' }, { id: 'ra' }];
    localStorage['bodyPainMap.v1'] = JSON.stringify(d);
  });
  await p.reload();
  await ready();
  ok(/\(1\)/.test(await p.textContent('#genh')), 'broken data ignored');
  await p.evaluate(() => {
    const d = JSON.parse(localStorage['bodyPainMap.v1']);
    delete d.gen;
    localStorage['bodyPainMap.v1'] = JSON.stringify(d);
  });
  await p.reload();
  await ready();
  ok(!/\(/.test(await p.textContent('#genh')), 'older saves load');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click('#genh');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll on phone');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
