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
    'window.__s=()=>({structs,show,hasTen,tenName,label,DICT,CONN,NOTEN,TEND,common,get pins(){return pins},get tendV(){return tendV},get gen(){return gen}});';
  const { b, p } = await L.open(
    { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('bodyPainMap.v1')));
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(700);
  const q = await p.evaluate(() => {
    const s = __s(),
      ids = [
        ...new Set(
          s.structs
            .filter((m) => m.userData.layer === 'muscle' && m.userData.id && m.userData.id !== 'fascia')
            .map((m) => m.userData.id),
        ),
      ];
    return {
      ids: ids.length,
      ten: new Set(s.structs.filter(s.hasTen).map((m) => m.userData.id)).size,
      miss: ids.filter((i) => !s.NOTEN.has(i) && !s.DICT[i + '~']),
      orphan: Object.keys(s.DICT).filter(
        (k) => /~$/.test(k) && !s.structs.some((m) => m.userData.id === k.slice(0, -1) && s.hasTen(m)),
      ),
      notenUnknown: [...s.NOTEN].filter((i) => !s.DICT[i]),
      nan: s.structs.some((m) => m.geometry.attributes.position.array.some((v) => v !== v)),
      conn: s.TEND.filter((i) => !s.CONN[i] && !/^ts(A\d|Cru|Po)/.test(i)),
    };
  });
  console.log('  ', JSON.stringify(q));
  ok(
    !q.miss.length && !q.orphan.length && !q.nan && !q.conn.length && q.notenUnknown.every((i) => i === 'fascia'),
    'every muscle has a tendon name or a reason not to',
    JSON.stringify(q).slice(0, 500),
  );
  // each tendon can be shown and marked, and the mark carries the tendon's name
  const R = await p.evaluate(() => {
    const s = __s(),
      o = [];
    for (const m of s.structs) {
      if (m.userData.side === 'r') continue;
      const T = s.TEND.includes(m.userData.id) && /^(ts|sh[A-Z]|ap[A-Z])/.test(m.userData.id);
      if (!T && !s.hasTen(m)) continue;
      const id = s.tenName(m.userData.id),
        n = s.show(m, null, true),
        t = document.querySelector('#shown');
      if (t.hidden || !t.firstElementChild.textContent.includes(s.label(id)) || n < 1) {
        o.push(id + ' not offered ' + n);
        continue;
      }
      const k = s.pins.length;
      document.querySelector('#markit').onclick();
      const q = s.pins[k];
      document.querySelector('#save').click();
      if (q?.id !== id) o.push(id + ' marked as ' + q?.id);
    }
    const n = s.pins.length;
    return { n, o };
  });
  ok(!R.o.length, 'every tendon can be shown and marked by name', R.n + ' ' + R.o.join(' | '));
  await p.evaluate(() => {
    document.querySelector('#wipe').click();
    document.querySelector('#wipeyes').click();
  });
  await p.waitForTimeout(300);
  let d = await st();
  ok(!d.pins.length && !d.tv && d.op.skin === 100, 'delete everything');
  ok(await p.isVisible('#toast button'), 'undo offered');
  await p.tap('#toast button');
  ok((await st()).pins.length === R.n, 'undo brings all back');
  await p.evaluate(() => {
    document.querySelector('#wipe').click();
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: `w2${sx}_wipe.png` });
  await p.tap('#wipeno');
  ok((await st()).pins.length === R.n, 'cancel keeps all');
  await p.evaluate(() => {
    document.querySelector('#wipe').click();
    document.querySelector('#wipeyes').click();
  });
  await p.waitForTimeout(1500);
  // search
  for (const [t, re] of [
    ['achilles', /Achilles/],
    ['biceps tendon', /^Biceps tendon/],
    ['rotator', /rotator/],
    ['galea', /scalp/],
    ['linea', /linea alba/],
    ['sehne', /tendon|sheet/i],
  ]) {
    await p.fill('#find', t);
    const a = await p.locator('#found button').allTextContents();
    ok(
      a.some((x) => re.test(x)),
      'search ' + t,
      a.slice(0, 3).join(' | '),
    );
  }
  await p.fill('#find', 'biceps tendon');
  await p.locator('#found button', { hasText: /^Biceps tendon \(left/ }).tap();
  await p.waitForTimeout(900);
  ok(await p.evaluate(() => __s().tendV), 'opens the tendon view');
  await p.tap('#markit');
  await p.screenshot({ path: `w2${sx}_biceps.png` });
  await p.waitForTimeout(300);
  d = await st();
  ok(d.pins[0].id === 'biceps~', 'pin on the tendon');
  const inj = await p.evaluate(() => {
    const s = __s(),
      c = s.common(s.pins[0]);
    return [...c.i, ...c.c];
  });
  ok(inj.some((i) => /^biceps/.test(i)) && inj.includes('b_tendon'), 'tendon problems offered', inj.join(','));
  ok(/shoulder blade/i.test(await p.textContent('#entry')), 'Connects line');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  d = await st();
  ok(d.pins[0].id === 'biceps~' && d.tv === true && (await p.evaluate(() => __s().tendV)), 'kept after reload');
  await p.evaluate(() => document.querySelector('[data-p=pAll]').click());
  ok(!(await p.evaluate(() => __s().tendV)), 'All layers leaves the tendon view');
  ok(
    await p.evaluate(() => [...document.querySelectorAll('#presets [aria-pressed=true]')].length === 1),
    'one view marked as on',
  );
  await p.evaluate(() => document.querySelector('#all').click());
  console.log('  ', (await p.locator('#list summary').allTextContents()).join(' | '));
  await p.evaluate(() => document.querySelector('[data-l=de]').click());
  ok(!(await p.evaluate(() => /undefined|NaN|~/.test(document.body.innerText))), 'no gaps in German');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  await p.evaluate(() => {
    document.querySelector('#layers').open = true;
    document.querySelector('[data-p=pTend]').click();
  });
  await p.waitForTimeout(400);
  await p.screenshot({ path: `w2${sx}_layers.png` });
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 500));
  process.exit(1);
});
