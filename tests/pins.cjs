const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const { b, c, p } = await L.open();
  await c.grantPermissions(['clipboard-read', 'clipboard-write']);
  const S = () => p.evaluate(() => JSON.parse(localStorage.getItem('bodyPainMap.v1') || '{}')),
    n = () => p.locator('#log li').count(),
    w = (t) => p.waitForTimeout(t);
  await p.click('[data-l=en]');
  await p.click('#cams [data-t=front]');
  await w(1200);
  await p.mouse.click(480, 240);
  await w(200);
  ok((await n()) === 1, 'click drops a pin');
  ok(await p.locator('#entry').isVisible(), 'panel opens');
  console.log('    ', await p.locator('#name').innerText(), '|', await p.locator('#under').innerText());
  await p.locator('#int').fill('8');
  await p.click('[data-k=sharp]');
  await p.click('[data-k=stiff]');
  await p.fill('#notes', 'hurts when walking uphill, started 3 days ago\n<img src=x onerror=alert(1)>');
  await p.click('#save');
  let s = await S();
  ok(
    s.pins[0].v === 8 && s.pins[0].types.join() === 'sharp,stiff' && /uphill/.test(s.pins[0].notes),
    'save stores all fields',
    JSON.stringify(s),
  );
  ok((await p.locator('#log img').count()) === 0, 'notes are shown as text');
  await p.mouse.move(450, 400);
  await p.mouse.down();
  await p.mouse.move(520, 410, { steps: 5 });
  await p.mouse.up();
  await w(300);
  ok((await n()) === 1, 'dragging does not drop a pin');
  await p.click('#cams [data-t=front]');
  await w(1200);
  await p.mouse.click(480, 240);
  await w(200);
  ok((await n()) === 1 && (await p.locator('#entry').isVisible()), 'clicking a pin selects it');
  ok((await p.locator('#save').innerText()) === 'Save', 'button reads Save');
  await p.locator('#int').fill('3');
  await p.mouse.click(425, 520);
  await w(200);
  ok((await n()) === 2, 'second pin');
  s = await S();
  ok(s.pins[0].v === 3, 'unsaved edits kept when moving on');
  await p.mouse.click(20, 700);
  await w(200);
  ok((await n()) === 2, 'clicking empty space adds nothing');
  await p.click('#cams [data-t=back]');
  await w(1200);
  await p.mouse.click(440, 330);
  await w(200);
  ok((await n()) === 3, 'pin on the back');
  await p.locator('#int').fill('10');
  await p.click('#close');
  await p.click('#log li:nth-child(1)');
  await w(1300);
  await p.screenshot({ path: process.cwd() + '/u1.png' });
  for (const l of ['n=la', 'l=de', 'n=all']) {
    await p.click(`[data-${l}]`);
    console.log(
      '    ',
      l,
      ':',
      await p.locator('#log li:nth-child(1) b').innerText(),
      '|',
      await p.locator('#txt').innerText(),
    );
  }
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok((await n()) === 3, 'pins survive a reload');
  ok(
    (await p.locator('[data-n=all]').getAttribute('aria-pressed')) === 'true' &&
      (await p.locator('[data-l=de]').getAttribute('aria-pressed')) === 'true',
    'language and names survive',
  );
  await p.click('[data-l=de]');
  await p.click('#txt');
  await p.click('#copy');
  await w(200);
  const t = await p.evaluate(() => navigator.clipboard.readText());
  ok(
    /SCHMERZBERICHT/.test(t) && /links|rechts/.test(t) && t === (await p.inputValue('#rep')),
    'report copied in German',
  );
  console.log(t);
  await p.click('#txtx');
  await p.click('[data-l=en]');
  await p.click('#cams [data-t=reset]');
  await w(1200);
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#png')]);
  await d.saveAs(process.cwd() + '/export.png');
  ok(/^pain-map-\d{4}-\d\d-\d\d\.png$/.test(d.suggestedFilename()), 'PNG downloads', d.suggestedFilename());
  await w(300);
  await p.click('#pngx');
  await p.click('#log li:nth-child(2)');
  await p.click('#del');
  ok((await n()) === 2, 'delete');
  await p.click('#toast button');
  ok((await n()) === 3, 'undo');
  await p.click('#clear');
  await p.click('#clearno');
  ok((await n()) === 3, 'clear can be declined');
  await p.click('#clear');
  await p.click('#clearyes');
  ok((await n()) === 0 && (await S()).pins.length === 0, 'clear all');
  await p.evaluate(() =>
    localStorage.setItem('bodyPainMap.v1', '{"pins":[{"p":[1],"id":"x"},null,5],"op":{"skin":"a"}}'),
  );
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok((await n()) === 0, 'corrupt storage does not break the page');
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
