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
    'window.__s=()=>({structs,show,shown,JOINT,LINKS,DICT,SUPPLIES,CONN,common,INJ,get jointV(){return jointV},get solo(){return solo},get pins(){return pins}});';
  const { b, p } = await L.open(
    { viewport: { width: W, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(400);
  const q = await p.evaluate(() => {
    const s = __s();
    return {
      n: s.JOINT.length,
      bad: s.JOINT.filter(
        (i) =>
          s.structs.filter((m) => m.userData.id === i && m.geometry.attributes.position?.count > 60).length !== 2 ||
          !s.LINKS[i] ||
          !s.SUPPLIES[i] ||
          /undefined/.test(JSON.stringify([s.DICT[i], s.SUPPLIES[i], s.CONN[i]])),
      ),
    };
  });
  ok(q.n === 20 && !q.bad.length, '20 parts, both sides', JSON.stringify(q));
  const seen = await p.evaluate(() => {
    const s = __s();
    return s.JOINT.flatMap((id) =>
      ['l', 'r'].map((sd) => [
        id + sd,
        s.show(s.structs.find((m) => m.userData.id === id && m.userData.side === sd)),
        !!s.solo,
      ]),
    );
  });
  console.log(
    seen
      .filter((e) => e[0].endsWith('l'))
      .map((e) => e[0] + ':' + e[1] + (e[2] ? ' solo' : ''))
      .join(', '),
  );
  ok(
    seen.every((e) => e[1] >= 2),
    'all can be shown',
    seen.filter((e) => e[1] < 2).join(' '),
  );
  await p.locator('#layers summary').tap();
  await p.locator('[data-p=pJoint]').scrollIntoViewIfNeeded();
  await p.tap('[data-p=pJoint]');
  const st = await p.evaluate(() => {
    const s = __s(),
      v = s.structs.filter(s.shown).map((m) => m.userData.id);
    return {
      j: s.jointV,
      n: new Set(v.filter((i) => s.JOINT.includes(i))).size,
      oth: v.filter((i) => /^(nv|bu|lm|sh|ap|fa|si|fd|ts)[A-Z]/.test(i || '')),
      lab: document.querySelector('label[for=o-lig]').textContent,
      pr: [...document.querySelectorAll('#presets [aria-pressed=true]')].map((b) => b.dataset.p).join(),
      w: document.documentElement.scrollWidth <= innerWidth,
    };
  });
  ok(
    st.j && st.n === 20 && !st.oth.length && st.lab === 'Joints' && st.pr === 'pJoint' && st.w,
    'joint view',
    JSON.stringify(st),
  );
  if (sx === 'm') await p.screenshot({ path: 'r5a.png' });
  await p.locator('#layers summary').tap();
  const at = async (id, sel) => {
    await p.evaluate((id) => {
      const s = __s();
      s.show(s.structs.find((m) => m.userData.id === id && m.userData.side === 'l'));
    }, id);
    await p.waitForFunction(() => !app.move); // the camera has arrived
    await p.waitForTimeout(950);
    const c = await p.locator('#view canvas').boundingBox(),
      R = [];
    for (let y = -60; y <= 60; y += 12)
      for (let x = -48; x <= 48; x += 12) {
        R.push(
          await p.evaluate(
            async ([x, y]) => {
              const c = document.querySelector('#view canvas');
              c.dispatchEvent(
                new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType: 'mouse', bubbles: true }),
              );
              while (app.queued) await new Promise((done) => setTimeout(done, 5)); // the label comes with the next picture
              return document.querySelector('#hover').hidden ? '' : document.querySelector('#hover').textContent;
            },
            [c.x + c.width / 2 + x, c.y + c.height * 0.45 + y],
          ),
        );
      }
    return [...new Set(R)];
  };
  const kn = await at('jcKnee');
  ok(
    kn.some((t) => /Knee joint capsule/.test(t)) && kn.some((t) => /cartilage/i.test(t)),
    'knee: capsule and the cartilage behind it can both be picked',
    kn.join('; '),
  );
  await p.evaluate(() => {
    const s = __s();
    s.show(s.structs.find((m) => m.userData.id === 'jcKnee' && m.userData.side === 'l'));
  });
  await p.evaluate(() => document.querySelector('#toast').lastElementChild.onclick());
  let e = await p.evaluate(() => {
    document.querySelector('#about').open = true;
    document.querySelector('#links').open = true;
    const s = __s();
    return { id: s.pins.at(-1).id, t: document.querySelector('#entry').innerText, c: s.common(s.pins.at(-1)) };
  });
  ok(
    e.id === 'jcKnee' && /Connects: thigh bone/.test(e.t) && e.c.c.includes('b_synov') && /Patella|Kneecap/i.test(e.t),
    'capsule pin',
    e.id + e.t,
  );
  const mark = (id) =>
    p.evaluate((id) => {
      const s = __s();
      s.show(s.structs.find((m) => m.userData.id === id && m.userData.side === 'l'));
      document.querySelector('#toast').lastElementChild.onclick();
      const q = s.pins.at(-1);
      return { id: q.id, c: s.common(q), t: document.querySelector('#entry').innerText };
    }, id);
  for (const [id, c] of [
    ['caHipF', 'hipoa'],
    ['caPat', 'chondromal'],
    ['caKnF', 'kneeoa'],
    ['jcShould', 'frozen'],
    ['caHum', 'shoulderoa'],
    ['caAnkA', 'ankleoa'],
    ['caWrR', 'wristoa'],
    ['caElbH', 'elbowoa'],
  ]) {
    e = await mark(id);
    ok(
      e.id === id && [...e.c.i, ...e.c.c].includes(c) && !/undefined/.test(e.t),
      id + ' offers ' + c,
      JSON.stringify(e.c),
    );
  }
  await p.tap('[data-l=de]');
  ok(/Aufgabe: lässt die Knochen/.test(await p.innerText('#entry')), 'German');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok(await p.evaluate(() => __s().jointV && __s().pins.some((q) => q.id === 'caPat')), 'survives a reload');
  for (const k of ['pAll', 'pLig', 'pTend', 'pNerv', 'pFasc', 'pXray', 'pLine'])
    ok(
      await p.evaluate((k) => {
        document.querySelector(`[data-p=${k}]`).click();
        const s = __s();
        return !s.structs.some((m) => s.JOINT.includes(m.userData.id) && s.shown(m));
      }, k),
      'none left in ' + k,
    );
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
