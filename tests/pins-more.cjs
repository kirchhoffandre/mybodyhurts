const L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const { b, p } = await L.open(),
    w = (t) => p.waitForTimeout(t),
    S = () => p.evaluate(() => JSON.parse(localStorage.getItem('bodyPainMap.v1') || '{}')),
    n = () => p.locator('#log li').count();
  await p.click('[data-l=en]');
  for (const [q, re] of [
    ['piri', /Piriformis/],
    ['birnen', /Piriformis/],
    ['L4', /L4/],
    ['Costa VII', /7th rib/],
    ['rotator', /rotator/],
  ]) {
    await p.fill('#find', q);
    const t = await p.locator('#found button').allInnerTexts();
    ok(t.length && t.some((x) => re.test(x)), 'find "' + q + '"', t);
  }
  await p.fill('#find', 'zzzz');
  ok(/Nothing/.test(await p.locator('#found').innerText()), 'no result message');
  await p.fill('#find', 'piriformis');
  await p.keyboard.press('Enter');
  await w(1000);
  ok((await p.inputValue('#o-muscle')) === '100', 'find switches to deep muscles');
  await p.screenshot({ path: process.cwd() + '/n1.png' });
  await p.locator('#toast button').click();
  await w(200);
  let s = await S();
  ok(s.pins.length === 1 && s.pins[0].id === 'piriformis', 'mark it adds a pin on it', JSON.stringify(s.pins));
  await p.fill('#notes', 'keep me');
  await p.locator('#int').fill('9');
  const old = s.pins[0].p.join();
  await p.click('#cams [data-t=front]');
  await w(1000);
  await p.locator('#o-muscle').evaluate((e) => {
    e.value = 0;
    e.dispatchEvent(new Event('input', { bubbles: true }));
    e.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await p.click('#move');
  await p.mouse.click(480, 240);
  await w(200);
  s = await S();
  ok(
    s.pins.length === 1 &&
      s.pins[0].p.join() !== old &&
      s.pins[0].notes === 'keep me' &&
      s.pins[0].v === 9 &&
      s.pins[0].id === 'pecMajor',
    'move keeps notes and intensity',
    JSON.stringify(s.pins),
  );
  await p.click('#move');
  await p.keyboard.press('Escape');
  ok((await p.locator('#move').getAttribute('aria-pressed')) === 'false', 'escape cancels move');
  await p.mouse.click(425, 520);
  await w(150);
  ok((await n()) === 2, 'clicks add pins again');
  await p.click('#cams [data-t=back]');
  await w(1000);
  await p.click('[data-p=pSkin]');
  await p.mouse.click(478, 405);
  await w(200);
  console.log('    ', await p.locator('#name').innerText(), '|', await p.locator('#under').innerText());
  await p.fill('#notes', 'Sciatic pain down the leg when sitting for long.');
  await p.click('[data-p=pAll]');
  await p.click('#cams [data-t=reset]');
  await w(1000);
  const before = await p.locator('#view canvas').screenshot();
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#png')]);
  await d.saveAs(process.cwd() + '/sheet.png');
  await p.click('#pngx');
  await p.click('#close');
  await w(300);
  const sz = await p.evaluate(() => {
    const c = document.querySelector('#view canvas');
    return [c.width, c.clientWidth];
  });
  ok(sz[0] === sz[1], 'canvas restored after export', sz);
  await p.mouse.move(600, 700);
  await w(200);
  await p.screenshot({ path: process.cwd() + '/n2.png' });
  await p.locator('#o-muscle').evaluate((e) => {
    e.value = 100;
    e.dispatchEvent(new Event('input', { bubbles: true }));
    e.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden' });
  ok((await p.inputValue('#o-muscle')) === '100', 'deep mode survives reload');
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
