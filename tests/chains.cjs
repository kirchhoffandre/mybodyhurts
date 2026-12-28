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
    'window.__s=()=>({structs,show,TRAILS,shown,get trail(){return trail},get side(){return trailS},get pins(){return pins},op});';
  const { b, p } = await L.open(
    { viewport: { width: W, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(400);
  await p.locator('#layers > summary').tap();
  await p.locator('[data-p=pLine]').scrollIntoViewIfNeeded();
  await p.tap('[data-p=pLine]');
  await p.waitForTimeout(1200);
  const st = () =>
    p.evaluate(() => {
      const s = __s(),
        v = s.structs
          .filter(s.shown)
          .map((m) => ({ id: m.userData.id, side: m.userData.side, layer: m.userData.layer }));
      return {
        t: s.trail,
        side: s.side,
        n: v.length,
        want: s.TRAILS[s.trail]?.has.size,
        ids: [...new Set(v.map((u) => u.id))],
        vis: v,
        open: document.querySelector('#layers').open,
        box: !document.querySelector('#trail').hidden,
        tx: document.querySelector('#trail').innerText,
        pr: [...document.querySelectorAll('#presets [aria-pressed=true]')].map((b) => b.dataset.p).join(),
        all: !document.querySelector('#solo').hidden,
        w: document.documentElement.scrollWidth <= innerWidth,
      };
    });
  let q = await st();
  ok(
    q.t === 'back' && q.ids.length === q.want && !q.open && q.box && q.pr === 'pLine' && q.all && q.w,
    'button opens the back line and closes the layers',
    q.ids.join(' '),
  );
  ok(/not a structure of its own/.test(q.tx) && /14 studies/.test(q.tx), 'says it is a model, with evidence');
  await p.screenshot({ path: `r4_${sx}.png` });
  const box = await p.locator('#view canvas').boundingBox();
  for (let i = 0; i < 6; i++) {
    await p.locator('#trpick button').nth(i).tap();
    const x = await st();
    const cr = await p.evaluate(() => __s().TRAILS[__s().trail].x);
    const sd = x.vis.every((u) => !u.side || x.side === 'b' || u.side === ({}.x, u.side));
    ok(
      x.ids.length === x.want &&
        x.w &&
        !/undefined/.test(x.tx) &&
        x.side === (cr ? 'l' : 'b') &&
        (!cr || x.n === x.want),
      'chain ' + x.t + ' complete, ' + (cr ? 'one side' : 'both sides'),
      x.n,
    );
  }
  await p.locator('#trpick button').nth(1).tap();
  await p.locator('#trsides button').nth(2).tap();
  q = await st();
  ok(
    q.vis.find((u) => u.id === 'latissimus').side === 'r' && q.vis.find((u) => u.id === 'gluteMax').side === 'l',
    'right side: crosses over',
  );
  await p.locator('#trpick button').nth(0).tap();
  await p.waitForTimeout(1000);
  await p.evaluate(() => scrollTo(0, 0));
  const pt = await p.evaluate(() => {
    const s = __s(),
      c = document.querySelector('#view canvas').getBoundingClientRect();
    return [c.x, c.y, c.width, c.height];
  });
  let hit = null;
  for (let i = -24; i <= 24 && !hit; i += 3) {
    await p.touchscreen.tap(pt[0] + pt[2] / 2 + i, pt[1] + pt[3] * 0.6);
    await p.waitForTimeout(120);
    hit = await p.evaluate(() => __s().pins.at(-1)?.id);
  }
  ok(/bicepsFem|semi|gastroc/.test(hit || ''), 'tap marks a muscle of the chain', hit);
  let e = await p.evaluate(() => {
    document.querySelector('#about').open = true;
    document.querySelector('#links').open = true;
    return document.querySelector('#entry').innerText;
  });
  ok(/Part of these muscle chains \(a model\)[\s\S]*Back line/.test(e), 'muscle names its chains');
  await p.locator('#linksb button', { hasText: 'Back line' }).tap();
  ok((await st()).t === 'back', 'chip opens the chain');
  await p.locator('#trlist button', { hasText: 'Plantar' }).first().tap();
  await p.waitForTimeout(300);
  q = await st();
  ok(!q.t && /Plantar/.test(await p.textContent('#shownt')), 'station opens the structure');
  await p.fill('#find', 'anatomy train');
  ok((await p.locator('#found button').count()) === 6, 'search');
  await p.locator('#found button').nth(3).tap();
  ok((await st()).t === 'spir', 'search opens the chain');
  await p.tap('[data-l=de]');
  q = await st();
  ok(/Muskelkette \(ein Modell\)/.test(q.tx) && /5 von 9/.test(q.tx) && !/undefined/.test(q.tx) && q.w, 'German');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  q = await st();
  ok(q.t === 'spir' && q.side === 'l' && q.box, 'survives a reload');
  await p.tap('#solo');
  q = await st();
  ok(!q.t && !q.box && q.pr === 'pAll', 'whole body again', q.pr);
  await p.evaluate(() => document.querySelector('[data-p=pLine]').click());
  await p.evaluate(() => document.querySelector('[data-p=pNerv]').click());
  q = await st();
  ok(
    !q.t && q.pr === 'pNerv' && q.vis.every((u) => u.layer !== 'lig' || /^nv/.test(u.id)),
    'leaves nothing behind in the nerve view',
  );
  await p.evaluate(() => document.querySelector('[data-p=pLine]').click());
  await p.tap(`[data-s=${sx === 'm' ? 'f' : 'm'}]`);
  await p.waitForTimeout(900);
  ok((await st()).t === 'spir', 'body switch keeps the chain');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
