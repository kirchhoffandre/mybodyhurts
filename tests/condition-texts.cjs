const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const h = 'window.__s=()=>({INJ,INFO,WARN,AID,GEN,GENAID,infoBox,setLang});';
  const { b, p } = await L.open({ viewport: { width: 1280, height: 1000 } }, h);
  const w = (t) => p.waitForTimeout(t);
  ok(
    await p.evaluate(() => {
      const s = __s();
      return Object.keys(s.INJ).every((k) => s.INFO[k]) && Object.keys(s.INFO).every((k) => s.INJ[k]);
    }),
    'every entry explained',
  );
  ok(
    await p.evaluate(() => {
      const s = __s(),
        same = (a, b) => Object.keys(a).sort().join() === Object.keys(b).sort().join(),
        full = (t) => Object.values(t).every((x) => x.en?.length > 40 && x.de?.length > 40);
      return same(s.INJ, s.AID) && same(s.GEN, s.GENAID) && full(s.AID) && full(s.GENAID);
    }),
    'every entry says what usually helps, in both languages',
  );
  for (const l of ['en', 'de', 'all', 'la']) {
    const q = p.locator(`[data-l=${l}]`);
    if (!(await q.count())) continue;
    await q.evaluate((e) => e.click());
    const x = await p.evaluate(() => {
      const s = __s();
      return Object.keys(s.INFO).filter((k) => {
        const t = s.infoBox(k);
        return t.children.length < 3 || /undefined|\|/.test(t.textContent);
      });
    });
    ok(!x.length, 'complete in ' + l, x.join());
  }
  await p.click('[data-l=en]');
  await p.fill('#find', 'Anterior cruciate');
  await p.locator('#found button').first().click();
  await w(1200);
  await p.locator('#toast button').click();
  await w(400);
  ok(await p.locator('#injlist .sug').first().isVisible(), 'suggestions visible right away');
  ok(
    await p.evaluate(() => {
      const r = document.querySelector('#save').getBoundingClientRect();
      return r.bottom <= innerHeight && r.top > 0;
    }),
    'save stays in view',
  );
  await p.locator('.sug .nm').first().click();
  ok(/When to get help/.test(await p.innerText('.sug .info')), 'explanation unfolds');
  ok(/What usually helps/.test(await p.innerText('.sug .info')), 'help shown');
  ok((await p.locator('.info').count()) === 1 && !(await p.locator('#injset').isVisible()), 'reading does not add it');
  await p.screenshot({ path: process.cwd() + '/w1.png' });
  await p.locator('.sug .nm').nth(1).click();
  ok((await p.locator('.sug .info').count()) === 1, 'one open at a time');
  await p.locator('.sug .add').first().click();
  ok(
    /ACL/.test(await p.textContent('#injname')) && /pop/.test(await p.innerText('#injinfo')),
    'added, still explained',
  );
  await w(200);
  await p.screenshot({ path: process.cwd() + '/w2.png' });
  await p.click('#save');
  await p.click('#txt');
  ok(!/Typical signs|What usually helps/.test(await p.inputValue('#rep')), 'explanations stay out of the report');
  await p.click('#txtx');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.fill('#find', 'calf strain');
  await p.locator('#found button').first().click();
  await w(1200);
  await p.locator('#toast button').click();
  await w(500);
  await p.click('[data-l=de]');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll on phone');
  await p.click('#injx');
  await p.locator('.sug .nm').first().click();
  await w(200);
  await p.screenshot({ path: process.cwd() + '/w3.png' });
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
