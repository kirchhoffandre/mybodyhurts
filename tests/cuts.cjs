const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm',
  W = +(process.argv[3] || 390),
  Hh = +(process.argv[4] || 664);
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html =
    'window.__s=()=>({structs,cut,cutS,camera,THREE,renderer,cutG,common,body,fromBody,get pins(){return pins},get solo(){return solo},pdfPics,compose});';
  const { b, p } = await L.open(
    { viewport: { width: W, height: Hh }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(400);
  const open = () => p.locator('#layers > summary').tap(),
    btn = async (x) => {
      await p.locator(`[data-x=${x}]`).scrollIntoViewIfNeeded();
      await p.tap(`[data-x=${x}]`);
    };
  // every structure crossed by the plane can be found on the cut face
  await open();
  await btn('y');
  ok(await p.locator('#cutrow').isVisible(), 'slider appears');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  const set = async (v) => {
    await p.evaluate((v) => {
      const i = document.querySelector('#cutpos');
      i.value = v * 1000;
      i.dispatchEvent(new Event('input', { bubbles: true }));
      i.dispatchEvent(new Event('change', { bubbles: true }));
    }, v);
    await p.waitForTimeout(80);
  };
  await p.locator('#cutrow').scrollIntoViewIfNeeded();
  await p.waitForTimeout(700);
  await p.screenshot({ path: `r6_${sx}.png` });
  await set((0.7 - 0.01) / 1.79);
  let f = await p.evaluate(() => {
    const S = __s().cutS,
      c = {};
    for (const i of S.lab) if (i) c[S.ids[i].userData.id] = (c[S.ids[i].userData.id] || 0) + 1;
    return c;
  });
  const need = [
    'femur',
    'rectusFem',
    'vastusLat',
    'vastusMed',
    'bicepsFemL',
    'semitend',
    'semimemb',
    'sartorius',
    'gracilis',
    'nvSci',
  ];
  console.log(
    Object.entries(f)
      .sort((a, b) => b[1] - a[1])
      .map((e) => e.join(' '))
      .join(', '),
  );
  await open();
  await p.waitForTimeout(1200);
  // tap a spot: aim at the middle of a structure on the face
  const spot = (id) =>
    p.evaluate((id) => {
      const s = __s(),
        S = s.cutS;
      let sx = 0,
        sy = 0,
        n = 0;
      const P = [];
      for (let i = 0; i < S.lab.length; i++) {
        const m = S.ids[S.lab[i]];
        if (
          m &&
          m.userData.id === id &&
          m.userData.side !== 'r' &&
          s.body(
            ...(() => {
              const q = [0, 0, 0];
              q[S.k] = S.c;
              q[S.iu] = S.u0 + ((i % S.W) + 0.5) * S.h;
              q[S.iv] = S.v1 - (Math.floor(i / S.W) + 0.5) * S.h;
              return s.fromBody(q, 'skin');
            })(),
          ) < -0.012
        ) {
          P.push([i % S.W, Math.floor(i / S.W)]);
        }
      }
      if (!P.length) return null;
      const set = new Set(P.map((q) => q.join()));
      let best = null,
        bs = -1;
      for (const [x, y] of P) {
        let r = 0;
        while (
          r < 8 &&
          [
            [r, 0],
            [-r, 0],
            [0, r],
            [0, -r],
          ].every(([a, b]) => set.has(x + a + ',' + (y + b)))
        )
          r++;
        if (r > bs) {
          bs = r;
          best = [x, y];
        }
      }
      const q = [0, 0, 0];
      q[S.k] = S.c;
      q[S.iu] = S.u0 + (best[0] + 0.5) * S.h;
      q[S.iv] = S.v1 - (best[1] + 0.5) * S.h;
      const v = new s.THREE.Vector3(...q).project(s.camera),
        r = s.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, q };
    }, id);
  for (const id of ['femur', 'semimemb', 'rectusFem']) {
    const s = await spot(id);
    if (!s) {
      ok(false, 'found ' + id);
      continue;
    }
    const n = await p.evaluate(() => __s().pins.length);
    await p.touchscreen.tap(s.x, s.y);
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const s = __s(),
        q = s.pins.at(-1);
      return (
        q && {
          n: s.pins.length,
          id: q.id,
          p: q.p,
          w: s.body(...q.p),
          txt: document.querySelector('#entry')?.innerText.slice(0, 60),
        }
      );
    });
    ok(r && r.n === n + 1 && r.id === id, 'tap marks ' + id, JSON.stringify(r));
    await p.evaluate(() => document.querySelector('#close').click());
  }
  await p.waitForTimeout(500);
  await p.screenshot({ path: `r6p_${sx}.png` });
  // cavity gives nothing
  await p.evaluate(() => {
    const s = __s();
    s.cut.pos.y = 1.12;
  });
  await open();
  await set((1.12 - 0.01) / 1.79);
  await open();
  await p.waitForTimeout(500);
  const cav = await p.evaluate(() => {
    const s = __s(),
      v = new s.THREE.Vector3(0.05, 1.12, 0.03).project(s.camera),
      r = s.renderer.domElement.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  });
  let n = await p.evaluate(() => __s().pins.length);
  await p.touchscreen.tap(...cav);
  await p.waitForTimeout(400);
  ok(n === (await p.evaluate(() => __s().pins.length)), 'tap into the empty belly marks nothing');
  // other half, other axes, off
  await open();
  await p.locator('#cutflip').tap();
  await p.waitForTimeout(900);
  ok(
    await p.evaluate(
      () => __s().cut.flip && __s().camera.position.y < 1.12 && __s().renderer.clippingPlanes[0].normal.y === 1,
    ),
    'other half is seen from below',
  );
  await btn('x');
  ok(
    await p.evaluate(
      () =>
        __s().cut.ax === 'x' && !__s().cut.flip && document.querySelectorAll('#cutax [aria-pressed=true]').length === 1,
    ),
    'side cut',
  );
  const pdf = await p.evaluate(() => {
    const s = __s();
    s.pdfPics(100, 200, 1);
    return s.cutG.visible && s.renderer.clippingPlanes.length === 1;
  });
  ok(pdf, 'PDF pictures leave the cut as it was');
  for (const k of ['pSkin', 'pBone', 'pMuscle', 'pJoint', 'pNerv', 'pFasc', 'pXray', 'pLig', 'pTend', 'pAll']) {
    await p.evaluate((k) => document.querySelector(`[data-p=${k}]`).click(), k);
  }
  ok(await p.evaluate(() => __s().cut.ax === 'x'), 'cut stays while layers change');
  await btn('x');
  ok(
    await p.evaluate(
      () =>
        !__s().cut.ax &&
        !__s().cutG.visible &&
        !__s().renderer.clippingPlanes.length &&
        document.querySelector('#cutrow').hidden,
    ),
    'second tap closes the cut',
  );
  await btn('z');
  await p.evaluate(() => document.querySelector('[data-p=pLine]').click());
  ok(await p.evaluate(() => !__s().cut.ax), 'muscle chains end the cut');
  await p.evaluate(() => {
    document.querySelector('[data-p=pAll]').click();
    document.querySelector('#layers').open = true;
  });
  await btn('z');
  ok(await p.locator('#solo').isVisible(), 'button to show the whole body');
  await p.evaluate(() => document.querySelector('#solo').click());
  ok(await p.evaluate(() => !__s().cut.ax && document.querySelector('#solo').hidden), 'whole body back');
  await p.evaluate(() => (document.querySelector('#layers').open = true));
  await btn('z');
  await p.tap('[data-l=de]');
  ok(/Schieb den Regler/.test(await p.innerText('#cutrow')), 'German');
  ok(!errs.length, 'no errors', errs.join());
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 600));
  process.exit(1);
});
