const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm',
  W = +(process.argv[3] || 390);
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html =
    'window.__s=()=>({structs,show,shown,VESS,isVess,isNerve,DICT,SUPPLIES,CONN,common,INJ,INFO,cut,cutSet,cutShow,get cutS(){return cutS},get vessV(){return vessV},get solo(){return solo},get pins(){return pins}});';
  const { b, p } = await L.open(
    { viewport: { width: W, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(400);
  const q = await p.evaluate(() => {
    const s = __s();
    return {
      n: s.VESS.length,
      bad: s.VESS.map((v) => v[0]).filter((i) => {
        const m = s.structs.filter((m) => m.userData.id === i);
        return (
          !m.length ||
          m.some(
            (m) =>
              !(m.geometry.attributes.position?.count > 50) ||
              [...m.geometry.attributes.position.array].some((v) => !isFinite(v)),
          ) ||
          /undefined/.test(JSON.stringify([s.DICT[i], s.SUPPLIES[i], s.CONN[i]]))
        );
      }),
    };
  });
  ok(!q.bad.length, 'all vessels built', JSON.stringify(q));
  const seen = await p.evaluate(() => {
    const s = __s();
    return s.structs
      .filter((m) => s.isVess(m.userData.id))
      .map((m) => [m.userData.id + (m.userData.side || ''), s.show(m), s.shown(m)]);
  });
  ok(
    seen.every((e) => e[1] >= 1 && e[2]),
    'all can be shown',
    seen.filter((e) => e[1] < 3).join(' '),
  );
  await p.locator('#layers summary').tap();
  await p.locator('[data-p=pVess]').scrollIntoViewIfNeeded();
  await p.tap('[data-p=pVess]');
  const st = await p.evaluate(() => {
    const s = __s(),
      v = s.structs.filter(s.shown);
    return {
      v: s.vessV,
      n: new Set(v.filter((m) => s.isVess(m.userData.id)).map((m) => m.userData.id)).size,
      oth: v.filter((m) => (m.userData.layer === 'lig' && !s.isVess(m.userData.id)) || m.userData.layer === 'muscle')
        .length,
      mk: v.filter((m) => m.userData.kind === 'mark').length,
      lab: document.querySelector('label[for=o-lig]').textContent,
      pr: [...document.querySelectorAll('#presets [aria-pressed=true]')].map((b) => b.dataset.p).join(),
      tip: !document.querySelector('#vstip').hidden,
      w: document.documentElement.scrollWidth <= innerWidth,
    };
  });
  ok(
    st.v && st.n === q.n && !st.oth && !st.mk && st.lab === 'Blood vessels' && st.pr === 'pVess' && st.tip && st.w,
    'vessel view',
    JSON.stringify(st),
  );
  await p.screenshot({ path: `r7_${sx}.png` });
  await p.locator('#layers summary').tap();
  // tap on the thigh artery
  await p.evaluate(() => {
    const s = __s();
    s.show(s.structs.find((m) => m.userData.id === 'vaFem' && m.userData.side === 'l'));
  });
  await p.waitForTimeout(1000);
  const tip = await p.evaluate(() => {
    const c = document.querySelector('#view canvas'),
      r = c.getBoundingClientRect(),
      R = new Set();
    for (let x = 0; x < r.width; x += 6)
      for (let y = 30; y < r.height - 60; y += 30) {
        c.dispatchEvent(
          new PointerEvent('pointermove', {
            clientX: r.left + x,
            clientY: r.top + y,
            pointerType: 'mouse',
            bubbles: true,
          }),
        );
      }
    return 1;
  });
  const mark = (id) =>
    p.evaluate((id) => {
      const s = __s();
      s.show(s.structs.find((m) => m.userData.id === id && m.userData.side !== 'r'));
      document.querySelector('#toast').lastElementChild.onclick();
      const q = s.pins.at(-1);
      document.querySelector('#about').open = true;
      document.querySelector('#links').open = true;
      return { id: q.id, c: s.common(q), t: document.querySelector('#entry').innerText };
    }, id);
  for (const [id, c] of [
    ['vvPop', 'dvt'],
    ['vvTibP', 'dvt'],
    ['vvFem', 'dvt'],
    ['vvSaphM', 'varices'],
    ['vvSaphP', 'phlebitis'],
    ['vaPop', 'pad'],
    ['vaFem', 'artocc'],
    ['vaAortaAb', 'aaa'],
    ['vaAorta', 'aodiss'],
    ['vaCar', 'cervdiss'],
    ['vaVert', 'cervdiss'],
    ['vaTemp', 'gcart'],
    ['vvSubcl', 'armdvt'],
    ['vaRad', 'artocc'],
    ['vvCavaS', 'b_vess'],
  ]) {
    const e = await mark(id);
    ok(
      e.id === id && [...e.c.i, ...e.c.c].includes(c) && !/undefined/.test(e.t) && /Connects/.test(e.t),
      id + ' offers ' + c,
      JSON.stringify(e.c.c.slice(0, 6)),
    );
  }
  let e = await mark('vvPop');
  ok(
    /Flows into\s+Femoral vein/.test(e.t) && /Collects from/.test(e.t) && /Connected vessels/.test(e.t),
    'vein links',
    e.t.slice(0, 300).replace(/\n+/g, ' | '),
  );
  e = await mark('vaPop');
  ok(/Comes from\s+Femoral artery/.test(e.t) && /Branches/.test(e.t), 'artery links');
  await p.evaluate(() => document.querySelector('#close').click());
  for (const [w, id] of [
    ['carotid', 'vaCar'],
    ['halsschlagader', 'vaCar'],
    ['thrombose', 'dvt'],
    ['krampfadern', 'varices'],
    ['aorta', 'vaAorta'],
    ['schaufenster', 'pad'],
  ]) {
    await p.fill('#find', w);
    await p.waitForTimeout(120);
    const t = await p.evaluate(() => document.querySelector('#find').parentElement.innerText);
    const nm = await p.evaluate((id) => (__s().DICT[id] || __s().INJ[id].n)[1], id);
    ok(t.includes(nm), 'search ' + w);
  }
  await p.fill('#find', '');
  await p.tap('[data-l=de]');
  await mark('vaFem');
  ok(
    /Oberschenkelarterie/.test(await p.innerText('#entry')) && /Kommt aus/.test(await p.innerText('#entry')),
    'German',
  );
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok(await p.evaluate(() => __s().vessV && __s().pins.some((q) => q.id === 'vaFem')), 'survives a reload');
  for (const k of ['pAll', 'pLig', 'pTend', 'pNerv', 'pFasc', 'pJoint', 'pXray', 'pLine'])
    ok(
      await p.evaluate((k) => {
        document.querySelector(`[data-p=${k}]`).click();
        const s = __s();
        return !s.structs.some((m) => s.isVess(m.userData.id) && s.shown(m));
      }, k),
      'none left in ' + k,
    );
  const c = await p.evaluate(() => {
    const s = __s();
    document.querySelector('[data-p=pAll]').click();
    s.cutSet('y');
    s.cut.pos.y = 0.7;
    s.cutShow();
    const f = new Set([...s.cutS.lab].map((i) => s.cutS.ids[i]?.userData.id));
    s.cut.pos.y = 1.09;
    s.cutShow();
    const g = new Set([...s.cutS.lab].map((i) => s.cutS.ids[i]?.userData.id));
    return [
      ['vaFem', 'vvFem', 'vvSaphM'].filter((i) => !f.has(i)),
      ['vaAortaAb', 'vvCavaI'].filter((i) => !g.has(i)),
    ].flat();
  });
  ok(!c.length, 'vessels are on the cut face', c.join());
  ok(!errs.length, 'no errors', errs.join());
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 500));
  process.exit(1);
});
