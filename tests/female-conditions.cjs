const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const h =
    'window.__s=()=>({INJ,WARN,infoBox,common,region,toBody,fromBody,structs,report,V,objs,camera,THREE,get pins(){return pins},get sex(){return sex}});';
  const phone = process.argv[2] === 'phone';
  const { b, p, c } = await L.open(
    phone
      ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
      : { viewport: { width: 1280, height: 900 } },
    h,
  );
  const w = (t) => p.waitForTimeout(t),
    D = process.cwd() + '/';
  const at = async (q, layer) => {
    const s = await p.evaluate(
      ([q, l]) => {
        const s = __s(),
          v = new s.THREE.Vector3(...s.toBody(q, l)).project(s.camera),
          r = document.querySelector('#view canvas').getBoundingClientRect();
        return [((v.x + 1) / 2) * r.width + r.left, ((1 - v.y) / 2) * r.height + r.top];
      },
      [q, layer],
    );
    return s;
  };
  await p.click('[data-l=en]');
  await p.click('[data-t=front]');
  await w(1000);
  if (phone) await p.evaluate(() => 0);
  const setSkin = async () => {
    if (!phone) {
      await p.click('[data-p=pSkin]');
    } else {
      await p.click('#layers summary');
      await p.click('[data-p=pSkin]');
      await p.click('#layers summary');
    }
    await w(300);
  };
  await setSkin();
  const click = async (q) => {
    const [x, y] = await at(q, 'skin');
    phone ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y);
    await w(500);
  };
  const sug = () => p.$$eval('#injlist .nm', (e) => e.map((x) => x.textContent)),
    all = async () => {
      for (;;) {
        const m = p.locator('#injlist .more').first();
        if (!(await m.count())) break;
        await m.click();
      }
      return sug();
    };
  await click([0.088, 1.29, 0.095]);
  ok(/Chest \(left/.test(await p.textContent('#name')), 'male chest', await p.textContent('#name'));
  ok(!(await all()).some((t) => /mastitis|Breast pain/.test(t)), 'male: no female entries');
  ok(/heart/.test(await p.textContent('#chest')) && !/Women/.test(await p.textContent('#chest')), 'male chest note');
  await p.fill('#notes', 'keep me');
  await p.click('[data-s=f]');
  await w(900 + 500);
  ok(/Breast \(left/.test(await p.textContent('#name')), 'becomes breast', await p.textContent('#name'));
  ok((await p.inputValue('#notes')) === 'keep me', 'notes kept');
  let A = await all();
  ok(
    ['Breast pain', 'Lump in the breast', 'Inflamed breast (mastitis)'].every((t) => A.includes(t)),
    'breast entries',
    A.join(),
  );
  ok(/Women/.test(await p.textContent('#chest')), 'female chest note');
  const onSkin = () =>
    p.evaluate(() => {
      const s = __s(),
        ray = new s.THREE.Raycaster();
      return s.pins.map((q, i) => {
        const o = s.objs.get(q.key),
          P = o.g.position,
          n = new s.THREE.Vector3(...o.nw);
        ray.set(P.clone().addScaledVector(n, 0.03), n.clone().negate());
        ray.near = 0;
        ray.far = 0.06;
        const m = s.structs.filter((m) => m.userData.layer === q.layer);
        const h = ray.intersectObjects(m, false)[0];
        return h ? +(Math.abs(h.distance - 0.03) * 1000).toFixed(2) : 99;
      });
    });
  ok(Math.max(...(await onSkin())) < 1.2, 'pin sits on breast', await onSkin());
  await p.locator('#injlist .nm', { hasText: 'mastitis' }).click();
  const box = await p.textContent('.info');
  ok(/swollen, hot/.test(box), 'mastitis text');
  await p.locator('#injury').screenshot({ path: D + 'f_mast.png' });
  await p.click('#save');
  await w(200);
  await click([0.012, 0.978, 0.1]);
  A = await all();
  ok(
    ['Period pain', 'Endometriosis', 'Ovarian cyst', 'Bladder infection (UTI)'].every((t) => A.includes(t)),
    'belly entries',
    A.join(),
  );
  ok(/pregnant.*appendix/.test(await p.textContent('#chest')), 'belly warning');
  ok(!A.some((t) => /testic|prostate/.test(t)), 'no male entries');
  ok(
    await p.evaluate(() => {
      const s = __s(),
        q = { p: [0, 0.91, 0.1], id: 'rHypo', layer: 'skin', under: [] },
        C = s.common(q).c;
      return C.includes('pgp') && C.includes('prolapse') && !C.includes('torsion');
    }),
    'pubic entries',
  );
  const gs = await p.evaluate(() => [__s().infoBox('groinstrain').textContent, 0]);
  ok(/vagina/.test(gs[0]) && !/testicle/.test(gs[0]), 'groin warns for women');
  if (!phone) await p.screenshot({ path: D + 'f_belly.png' });
  await p.click('#save');
  await w(200);
  await p.click('[data-s=m]');
  await w(1600);
  ok(
    await p.evaluate(
      () =>
        /testicle/.test(__s().infoBox('groinstrain').textContent) &&
        !/vagina/.test(__s().infoBox('groinstrain').textContent),
    ),
    'groin warns for men',
  );
  ok(await p.evaluate(() => __s().pins[0].id === 'rChest'), 'back to chest');
  ok(Math.max(...(await onSkin())) < 1.2, 'pins on male skin', await onSkin());
  await p.locator('#log li').nth(1).click();
  await w(900);
  await p.click('#del');
  await p.click('[data-t=front]');
  await w(1000);
  await click([0.03, 0.885, 0.09]);
  A = await all();
  ok(
    A.some((t) => /torsion/.test(t)) && !A.some((t) => /Period/.test(t)),
    'male groin entries',
    A.join() + (await p.textContent('#name')),
  );
  ok(/testicle/.test(await p.textContent('#chest')), 'male low note');
  await p.click('#save');
  for (const [q, want, not, t] of [
    [[0.04, 1.06, 0.1], /emergency.*appendix/, /kidney|testicle|heart/, 'navel note'],
    [[0.1, 1.08, 0.07], /emergency.*appendix.*kidney stone/, /testicle|heart/, 'flank note'],
    [[0.03, 0.96, 0.1], /emergency.*appendix.*testicle/, /pregnant|kidney/, 'male lower belly note'],
  ]) {
    await click(q);
    const n = await p.textContent('#chest');
    ok(want.test(n) && !not.test(n), t, (await p.textContent('#name')) + ': ' + n);
    await p.click('#del');
    await w(300);
  }
  await p.fill('#find', 'endometriosis');
  ok(!(await p.locator('#found button').count()), 'search hides other sex');
  await p.fill('#find', '');
  await p.click('[data-s=f]');
  await w(900 + 400);
  await p.fill('#find', 'period pain');
  await p.locator('#found button').first().click();
  await w(1000);
  await p.locator('#toast button').click();
  await p.screenshot({ path: D + 'f_show' + (phone ? '_ph' : '') + '.png' });
  await w(400);
  ok((await p.textContent('#injname')) === 'Period pain', 'mark from search');
  await p.click('#save');
  await p.fill('#find', 'cremaster');
  ok(!/Cremaster/.test(await p.textContent('#found')), 'no cremaster in women');
  await p.fill('#find', '');
  await p.click('#genh');
  ok(
    /Pregnancy/.test(await p.textContent('#genlist')) && !/prostate/.test(await p.textContent('#genlist')),
    'general f',
  );
  const rep = await p.evaluate(() => __s().report());
  ok(/Body shown: Female/.test(rep) && /Breast \(left/.test(rep), 'report', rep);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  const n = await p.evaluate(() => __s().pins.length);
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 90000 });
  ok(await p.evaluate(() => __s().sex === 'f'), 'sex remembered');
  ok((await p.evaluate(() => __s().pins.length)) === n, 'pins remembered');
  ok(Math.max(...(await onSkin())) < 1.2, 'pins on skin after reload', await onSkin());
  await p.click('[data-l=de]');
  ok(/Mann.*Frau/.test(await p.textContent('#sex')), 'German switch');
  await p.screenshot({ path: D + 'f_end' + (phone ? '_ph' : '') + '.png' });
  if (!phone) {
    await p.click('#png');
    await w(1500);
    const src = await p.$eval('#shot', async (i) => {
      const r = await fetch(i.src),
        a = new Uint8Array(await r.arrayBuffer());
      let s = '';
      for (const c of a) s += String.fromCharCode(c);
      return btoa(s);
    });
    fs.writeFileSync(D + 'f_png.png', Buffer.from(src, 'base64'));
  }
  console.log(bad ? bad + ' BAD' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('CRASH', e.message.slice(0, 600));
  process.exit(1);
});
