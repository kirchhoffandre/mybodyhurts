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
    'window.__s=()=>({structs,show,common,shown,isNerve,isVeil,NERVES,SUPPLIES,CONN,DICT,INJ,pick,camera,body,fromBody,get pins(){return pins},THREE});';
  const { b, p } = await L.open(
    { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(700);
  const v = () =>
      p.evaluate(() => {
        const s = __s();
        return [
          s.structs.filter((m) => s.isNerve(m.userData.id) && s.shown(m)).length,
          s.structs.filter((m) => !s.isNerve(m.userData.id) && m.userData.layer === 'lig' && s.shown(m)).length,
        ];
      }),
    go = (k) => p.evaluate((k) => document.querySelector(`[data-p=${k}]`).click(), k);
  for (const k of ['pAll', 'pMuscle', 'pLig', 'pXray', 'pTend', 'pBone']) {
    await go(k);
    ok((await v())[0] === 0, 'nerves hidden in ' + k);
  }
  await go('pNerv');
  const n = await p.evaluate(() => __s().NERVES.length),
    a = await v();
  ok(a[0] === n * 2 - 2 && a[1] === 0, 'all nerves, nothing else of the ligament layer', n + ' ' + a);
  ok(await p.evaluate(() => document.querySelectorAll('#presets [aria-pressed=true]').length === 1), 'one view marked');
  const q = await p.evaluate(() => {
    const s = __s(),
      o = [];
    let tri = 0,
      all = 0;
    for (const m of s.structs) {
      all += m.geometry.index.count / 3;
      const id = m.userData.id;
      if (!s.isNerve(id)) continue;
      const g = m.geometry,
        P = g.attributes.position;
      tri += g.index.count / 3;
      let out = 0,
        worst = 0;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i),
          y = P.getY(i),
          z = P.getZ(i);
        if (x !== x) {
          o.push(id + ' NaN');
          break;
        }
        const d = s.body(...s.fromBody([x, y, z], 'lig'));
        if (d > 0.0005) {
          out++;
          worst = Math.max(worst, d);
        }
      }
      if (out > P.count * 0.01)
        o.push(id + ' outside ' + ((out / P.count) * 100).toFixed(0) + '% ' + (worst * 1000).toFixed(1) + 'mm');
      if (!s.SUPPLIES[id] || !s.CONN[id] || s.DICT[id].length !== 3) o.push(id + ' text');
    }
    return { o, tri, all };
  });
  ok(!q.o.length, 'inside the body, with all texts', q.o.join(' | ') + ' triangles ' + q.tri + ' of ' + q.all);
  // every nerve: show, mark by name, basics and explanations
  const R = await p.evaluate(() => {
    const s = __s(),
      o = [];
    for (const m of s.structs) {
      const u = m.userData;
      if (!s.isNerve(u.id) || u.side === 'r') continue;
      if (s.show(m) < 1) o.push(u.id + ' not seen');
      const k = s.pins.length;
      document.querySelector('#toast').lastElementChild.onclick();
      const p = s.pins[k];
      if (p?.id !== u.id) {
        o.push(u.id + ' marked as ' + p?.id);
        continue;
      }
      const c = s.common(p),
        t = document.querySelector('#entry').textContent;
      if (!c.i.includes('b_nervinj') || !c.c.includes('b_nerve')) o.push(u.id + ' basics');
      if (/undefined|NaN|null/.test(t) || !/What it does/.test(t)) o.push(u.id + ' text');
    }
    return { o, n: s.pins.length };
  });
  ok(!R.o.length && R.n === n, 'every nerve can be shown and marked', R.n + ' ' + R.o.join(' | '));
  for (const [id, c] of Object.entries({
    nvMed: 'carpaltunnel',
    nvUln: 'cubital',
    nvRad: 'radialpalsy',
    nvSci: 'sciatica',
    nvLFC: 'meralgia',
    nvTib: 'tarsaltun',
    nvPlM: 'morton',
    nvTrig: 'trigem',
    nvFac: 'bell',
    nvInt: 'intercostneur',
    nvFibC: 'footdrop',
    nvPlexB: 'cervrad',
    nvCauda: 'stenosis',
  })) {
    const l = await p.evaluate((id) => {
      const s = __s(),
        c = s.common(s.pins.find((p) => p.id === id));
      return [...c.i, ...c.c];
    }, id);
    ok(l.includes(c), id + ' offers ' + c, l.slice(0, 5).join());
  }
  for (const [t, re] of [
    ['ischias', /^Sciatic/],
    ['sciatic nerve', /^Sciatic/],
    ['funny bone', /^Ulnar/],
    ['nervus medianus', /^Median/],
    ['peroneal', /fibular/],
    ['vagus', /^Vagus/],
    ['nerve', /nerve/i],
    ['fazialis', /^Facial/],
    ['rückenmark', /^Spinal cord/],
  ]) {
    await p.fill('#find', t);
    const a = await p.locator('#found button').allTextContents();
    ok(
      a.some((x) => re.test(x)),
      'search ' + t,
      a.slice(0, 3).join(' | '),
    );
  }
  await p.fill('#find', 'ischias');
  await p.locator('#found button', { hasText: /^Sciatic nerve \(left/ }).tap();
  await p.waitForTimeout(1000);
  ok((await v())[0] > 0, 'search opens the nerve view');
  await p.screenshot({ path: `ns${sx}_sci.png` });
  // a finger beside the thin line still finds the nerve
  const hit = await p.evaluate(() => {
    const s = __s(),
      m = s.structs.find((m) => m.userData.id === 'nvSci' && m.userData.side === 'l'),
      P = m.geometry.attributes.position,
      w = new s.THREE.Vector3(),
      r = document.querySelector('#view canvas').getBoundingClientRect();
    let k = 0,
      n = 0;
    s.camera.updateMatrixWorld();
    for (let i = 0; i < P.count; i += Math.floor(P.count / 15)) {
      w.fromBufferAttribute(P, i).project(s.camera);
      const x = ((w.x + 1) / 2) * r.width + r.left + 6,
        y = ((1 - w.y) / 2) * r.height + r.top;
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      n++;
      const h = s.pick({ clientX: x, clientY: y, pointerType: 'touch' });
      if (s.isNerve(h?.object.userData.id)) k++;
    }
    return [k, n];
  });
  ok(hit[1] > 5 && hit[0] >= hit[1] * 0.9, 'near miss finds a nerve', hit.join('/'));
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok((await p.evaluate(() => __s().pins.length)) === n && (await v())[0] > 0, 'kept after reload');
  await p.evaluate(() => {
    document.querySelector('#layers').open = true;
    document.querySelector('[data-l=de]').click();
  });
  await p.waitForTimeout(300);
  ok((await p.textContent('label[for=o-lig]')) === 'Nerven', 'slider named after the view');
  await p.screenshot({ path: `ns${sx}_lay.png` });
  ok(!(await p.evaluate(() => /undefined|NaN/.test(document.body.innerText))), 'no gaps in German');
  await go('pLig');
  ok((await p.textContent('label[for=o-lig]')) === 'Bänder', 'and back');
  const rep = await p.evaluate(() => {
    document.querySelector('[data-t=btxt]').click();
    const t = document.querySelector('dialog[open] textarea, dialog[open] pre');
    return t ? t.value || t.textContent : '';
  });
  ok(/Nerven/.test(rep), 'report says nerve', (rep.match(/.*Nerven$/m) || [''])[0]);
  await p.evaluate(() => {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    document.querySelector('#wipe').click();
    document.querySelector('#wipeyes').click();
  });
  ok((await v())[0] === 0, 'delete everything leaves the nerve view');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 500));
  process.exit(1);
});
