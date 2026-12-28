const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm',
  part = +(process.argv[3] || 0);
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html =
    'window.__s=()=>({structs,show,common,label,shown,MARKS,get pins(){return pins},get solo(){return solo}});';
  const { b, p } = await L.open(
    { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(600);
  const nb = () => p.evaluate(() => __s().structs.filter((m) => /^lm/.test(m.userData.id) && __s().shown(m)).length),
    tot = await p.evaluate(() => __s().structs.filter((m) => /^lm/.test(m.userData.id)).length);
  for (const [k, n] of [
    ['pAll', 0],
    ['pMuscle', 0],
    ['pTend', 0],
    ['pNerv', 0],
    ['pLig', 0],
    ['pBone', tot],
    ['pXray', tot],
  ]) {
    await p.evaluate((k) => document.querySelector(`[data-p=${k}]`).click(), k);
    ok((await nb()) === n, 'points in ' + k, await nb());
  }
  await p.evaluate(() => (document.querySelector('#about').open = true));
  const mark = (id, sd = 'l') =>
    p.evaluate(
      ([id, sd]) => {
        const s = __s(),
          n = s.show(s.structs.find((m) => m.userData.id === id && (!m.userData.side || m.userData.side === sd)));
        const so = s.solo?.userData.id;
        document.querySelector('#toast').lastElementChild.onclick();
        const q = s.pins.at(-1),
          c = s.common(q);
        const r = {
          id: q.id,
          c: [...c.i, ...c.c],
          t: document.querySelector('#entry').innerText,
          n,
          so,
          g: document.querySelector('#links').textContent,
        };
        document.querySelector('#close').click();
        return r;
      },
      [id, sd],
    );
  const ids = await p.evaluate(() => __s().MARKS.map((m) => m.id));
  let solo = [],
    wrong = [];
  for (const id of ids.filter((_, i) => i % 2 === part)) {
    const sd = ids.indexOf(id) % 4 < 2 ? 'l' : 'r',
      r = await mark(id, sd);
    if (r.id !== id || !r.c.includes('b_ins') || /undefined|NaN|null/.test(r.t + r.g) || r.n < 1)
      wrong.push(id + '>' + r.id + ' ' + r.n);
    if (r.so) solo.push(id);
  }
  ok(!wrong.length, 'every point can be shown and marked', wrong.join(', '));
  console.log('shown alone:', solo.join());
  for (const [id, inj] of [
    ['lmIschium', 'hamtend'],
    ['lmEpiLat', 'tenniselbow'],
    ['lmEpiMed', 'golferelbow'],
    ['lmTibTub', 'osgood'],
    ['lmTrochMaj', 'gtps'],
    ['lmPatApex', 'jumper'],
    ['lmHeelMed', 'plantarfasc'],
    ['tsA1', 'trigger'],
    ['tsA2', 'pulleyinj'],
    ['tsA4', 'pulleyinj'],
    ['tsCru', 'pulleyinj'],
    ['tsPoA1', 'b_tendon'],
    ['tsPoOb', 'b_tendon'],
    ['tsPoA2', 'b_tendon'],
    ['tsA3', 'pulleyinj'],
    ['tsA5', 'b_tendon'],
  ]) {
    const r = await mark(id);
    ok(
      r.id === id &&
        (r.c.includes(inj) || (inj === 'plantarfasc' && r.c.some((x) => /plant|heel/.test(x)))) &&
        !/undefined|NaN/.test(r.t),
      id + ' ' + inj,
      r.id + ' ' + r.c.slice(0, 6) + ' hits ' + r.n,
    );
  }
  const g = await mark('lmIschium', 'r');
  ok(
    /Biceps femoris/.test(g.g) && /Sacrotuberous/.test(g.g) && /Lies at: Hip bone/.test(g.t),
    'sit bone lists its muscles',
    g.g.slice(0, 200),
  );
  const h = await mark('semitend');
  ok(/Exact spot on the bone/.test(h.g) && /Sit bone/.test(h.g), 'muscle names its exact spots', h.g.slice(0, 200));
  const c = await mark('coxae');
  ok(/Points on this bone/.test(c.g), 'bone lists its points');
  for (const [w, re] of [
    ['sit bone', /Sit bone/],
    ['sitzbeinhöcker', /Sit bone/],
    ['ASIS', /ASIS/],
    ['epicondylus', /epicondyle/],
    ['ringband', /pulley A/],
    ['pulley', /pulley A/],
    ['beckenkamm', /iliac crest/],
  ]) {
    await p.fill('#find', w);
    const a = await p.locator('#found button').allTextContents();
    ok(re.test(a.slice(0, 4).join()), 'search ' + w, a.slice(0, 4).join(' | '));
  }
  await p.fill('#find', '');
  if (!part) {
    const old = await p.evaluate(() => {
      const s = JSON.parse(localStorage['bodyPainMap.v1']),
        A = (id) => s.pins.find((p) => p.id === id);
      return A('tsA4')
        ? JSON.stringify({
            ...s,
            pins: [
              { ...A('tsA4'), key: 'q1', id: 'tsPulley' },
              { ...A('tsA2'), key: 'q2', id: 'tsPulley' },
            ],
          })
        : '';
    });
    await p.evaluate((o) => {
      Storage.prototype.setItem.call(localStorage, 'bodyPainMap.v1', o);
      Storage.prototype.setItem = () => {};
    }, old);
    await p.reload();
    await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
    ok(
      (await p.evaluate(() => __s().pins.map((p) => p.id))).join() === 'tsA4,tsA2',
      'old pulley pins',
      await p.evaluate(() => __s().pins.map((p) => p.id)),
    );
  }
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
