const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm';
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html = 'window.__s=()=>({structs,show,common,label,shown,bare,get pins(){return pins}});';
  const { b, p } = await L.open(
    { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(700);
  const v = () =>
    p.evaluate(() => __s().structs.filter((m) => /^(sh|ap)[A-Z]/.test(m.userData.id) && __s().shown(m)).length);
  ok((await v()) === 0, 'sheaths hidden in the normal view');
  for (const k of ['pMuscle', 'pLig', 'pXray']) {
    await p.evaluate((k) => document.querySelector(`[data-p=${k}]`).click(), k);
    ok((await v()) === 0, 'hidden in ' + k);
  }
  await p.evaluate(() => document.querySelector('[data-p=pTend]').click());
  ok((await v()) === 46, 'all 23 on both sides in the tendon view', await v());
  const f = await p.evaluate(() => {
    const o = [];
    for (const m of __s().structs)
      if (/^(sh|ap)[A-Z]/.test(m.userData.id)) {
        const g = m.geometry,
          P = g.attributes.position;
        if (!g.index.count || P.array.some((v) => v !== v)) o.push(m.userData.id);
      }
    return o;
  });
  ok(!f.length, 'none empty or broken', f.join());
  for (const [t, re] of [
    ['sheath', /sheath/],
    ['carpal tunnel', /Common flexor/],
    ['rectus sheath', /Rectus sheath/],
    ['peroneus', /peroneus/],
    ['sehnenscheide', /sheath/],
  ]) {
    await p.fill('#find', t);
    const a = await p.locator('#found button').allTextContents();
    ok(
      a.some((x) => re.test(x)),
      'search ' + t,
      a.slice(0, 2).join(' | '),
    );
  }
  for (const [id, inj] of [
    ['shWristA', 'dequervain'],
    ['shFib', 'peroneal'],
    ['shTibPost', 'tibpostd'],
    ['shBiceps', 'bicepstend'],
    ['shDigH', 'trigger'],
    ['shFlexH', 'wristtendon'],
  ]) {
    const r = await p.evaluate((id) => {
      const s = __s();
      s.show(s.structs.find((m) => m.userData.id === id && m.userData.side === 'l'));
      document.querySelector('#toast').lastElementChild.onclick();
      const q = s.pins.at(-1),
        c = s.common(q);
      return [q.id, [...c.i, ...c.c], document.querySelector('#entry').innerText, q.under];
    }, id);
    ok(
      r[0] === id && r[1].includes(inj) && !/undefined|NaN|null/.test(r[2]),
      id + ' offers ' + inj,
      r[1].slice(0, 5).join() + ' under ' + JSON.stringify(r[3]),
    );
  }
  await p.evaluate(() => {
    const s = __s();
    s.show(s.structs.find((m) => m.userData.id === 'apRect' && m.userData.side === 'l'));
  });
  await p.waitForTimeout(900);
  await p.evaluate(() => {
    const e = document.querySelector('#entry [data-t=close],#entry .x');
    e && e.click();
  });
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok(
    (await p.evaluate(() => __s().pins.map((p) => p.id))).filter((i) => /^sh/.test(i)).length === 6,
    'kept after reload',
  );
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
