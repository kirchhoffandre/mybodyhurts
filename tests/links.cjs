const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm';
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html =
    'window.__s=()=>({structs,show,common,label,shown,LINKS,linksOf,connects,get pins(){return pins},get solo(){return solo}});';
  const { b, p } = await L.open(
    { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(600);
  const nb = () =>
    p.evaluate(() => __s().structs.filter((m) => /^bu[A-Z]/.test(m.userData.id) && __s().shown(m)).length);
  for (const [k, n] of [
    ['pAll', 0],
    ['pMuscle', 0],
    ['pTend', 0],
    ['pNerv', 0],
    ['pLig', 20],
  ]) {
    await p.evaluate((k) => document.querySelector(`[data-p=${k}]`).click(), k);
    ok((await nb()) === n, 'bursae in ' + k, await nb());
  }
  const mark = (id, sd = 'l') =>
    p.evaluate(
      ([id, sd]) => {
        const s = __s(),
          n = s.show(s.structs.find((m) => m.userData.id === id && (!m.userData.side || m.userData.side === sd)));
        const so = s.solo?.userData.id;
        document.querySelector('#toast').lastElementChild.onclick();
        const q = s.pins.at(-1),
          c = s.common(q);
        return { id: q.id, side: q.side, c: [...c.i, ...c.c], t: document.querySelector('#entry').innerText, n, so };
      },
      [id, sd],
    );
  for (const [id, inj] of [
    ['buSubacr', 'shoulderburs'],
    ['buOlec', 'olecbursitis'],
    ['buTroch', 'gtps'],
    ['buIsch', 'ischburs'],
    ['buPrepat', 'prepat'],
    ['buAns', 'pesans'],
    ['buCalc', 'b_burs'],
    ['buSuprapat', 'b_burs'],
    ['buInfrapat', 'b_burs'],
    ['buIliopec', 'b_burs'],
    ['lbGlen', 'slap'],
    ['lbAcet', 'hiplabrum'],
    ['tmjDisc', 'tmd'],
    ['sesFm', 'sesamoid'],
    ['sesFl', 'sesamoid'],
    ['sesH', 'b_fx'],
    ['dL4', 'lumbdisc'],
    ['dL5', 'lumbdisc'],
    ['dC5', 'cervdisc'],
    ['dC6', 'cervdisc'],
    ['dT6', 'b_wear'],
  ]) {
    for (const sd of /^d[CTL]/.test(id) ? ['l'] : ['l', 'r']) {
      const r = await mark(id, sd);
      ok(
        r.id === id && r.c.includes(inj) && !/undefined|NaN|null/.test(r.t),
        id + ' ' + sd + ' ' + inj,
        r.id + ' ' + r.c.slice(0, 3) + ' hits ' + r.n + ' alone ' + r.so,
      );
    }
  }
  const c = await mark('coxae', 'r');
  await p.evaluate(() => document.querySelectorAll('#about, #links').forEach((e) => (e.open = true)));
  const g = await p.evaluate(() =>
    [...document.querySelectorAll('#linksb .f')].map((e) => e.textContent + ': ' + e.nextSibling.children.length),
  );
  ok(g.length === 4, 'hip bone: four groups', g.join('; '));
  const t = await p.locator('#linksb button').allTextContents();
  ok(
    ['Biceps femoris', 'Semitendinosus', 'Semimembranosus', 'Adductor magnus', 'Sacrotuberous'].every((w) =>
      t.some((x) => x.includes(w)),
    ),
    'hamstrings, adductor magnus and sacrotuberous ligament listed',
  );
  if (sx === 'm') await p.locator('#links').screenshot({ path: 'r1.png' });
  await p.locator('#linksb button', { hasText: 'Semitendinosus' }).first().tap();
  await p.waitForTimeout(500);
  ok(
    /Semitendinosus.*right/i.test(await p.textContent('#toast')),
    'button shows the muscle on the same side',
    await p.textContent('#toast'),
  );
  const q = await mark('lgACL');
  ok(/Connects: .*Thigh|Connects: .*Femur/i.test(q.t), 'ligament has a Connects line', q.t.match(/Connects.*/)?.[0]);
  const bu = await mark('buPrepat');
  ok(/Lies at: /.test(bu.t), 'bursa has a Lies at line', bu.t.match(/Lies at.*/)?.[0]);
  const d = await mark('dL5');
  ok(/L5 ↔ /.test(d.t), 'disc', d.t.match(/Connects.*/)?.[0]);
  await p.tap('[data-l=de]');
  ok(/Was hier befestigt ist/.test(await p.textContent('#links')), 'German');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  await p.tap('[data-l=en]');
  await p.evaluate(() => document.querySelector('#close').click());
  for (const [w, re] of [
    ['bandscheibe', /L4\/L5/],
    ['L5/S1', /L5\/S1/],
    ['bursa', /Bursa/],
    ['schleimbeutel', /Bursa/],
    ['labrum', /labrum/],
    ['sesamoid', /sesamoid/i],
    ['sesambein', /sesamoid/i],
  ]) {
    await p.fill('#find', w);
    const a = await p.locator('#found button').allTextContents();
    ok(re.test(a.slice(0, 4).join()), 'search ' + w, a.slice(0, 2).join(' | '));
  }
  await p.fill('#find', '');
  await p.evaluate(() => document.querySelector('#all').click());
  console.log((await p.locator('#list summary').allTextContents()).join(', '));
  // a pin from the version with one single disc structure
  await p.evaluate(() => {
    const s = JSON.parse(localStorage['bodyPainMap.v1']),
      o = { ...s.pins.find((p) => p.id === 'dL5'), key: 'olddisc', id: 'disc' };
    s.pins = [o, { ...o, key: 'o2', id: 'L5', under: [['disc', null]] }];
    window.__k = 1;
    localStorage['x'] = JSON.stringify(s);
  });
  const old = await p.evaluate(() => localStorage['x']);
  await p.evaluate((o) => {
    const set = Storage.prototype.setItem;
    set.call(localStorage, 'bodyPainMap.v1', o);
    Storage.prototype.setItem = () => {};
  }, old);
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  const z = await p.evaluate(() => __s().pins.map((p) => [p.id, p.under]));
  ok(z[0]?.[0] === 'dL5' && z[1]?.[1][0]?.[0] === 'dL5', 'old disc pins move to the right level', JSON.stringify(z));
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
