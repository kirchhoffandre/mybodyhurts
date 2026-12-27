const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const h = 'window.__s=()=>({op,peel,pick,shown,alpha,structs,renderer,camera,solid,ALSO_DEEP,reveal,mats});';
  const { b, c, p } = await L.open({ viewport: { width: 1280, height: 860 } }, h);
  const W = (t) => p.waitForTimeout(t),
    set = async (v) => {
      await p.locator('#o-muscle').evaluate((e, v) => {
        e.value = v;
        e.dispatchEvent(new Event('input', { bubbles: true }));
        e.dispatchEvent(new Event('change', { bubbles: true }));
      }, v);
    };
  const part = process.argv[2];
  for (const sx of part === 's' ? [] : [part]) {
    await p.click(`[data-s=${sx}]`);
    await p.click('[data-p=pAll]');
    await p.click('#cams [data-t=back]');
    await W(1300);
    const grid = () =>
      p.evaluate(() => {
        const s = __s(),
          r = s.renderer.domElement.getBoundingClientRect(),
          o = { d1: 0, d2: 0, d3: 0, faint: 0, other: 0 };
        for (let y = 60; y < r.height - 90; y += 17)
          for (let x = r.width * 0.3; x < r.width * 0.7; x += 17) {
            const h = s.pick({ clientX: r.left + x, clientY: r.top + y });
            if (!h) continue;
            const u = h.object.userData;
            if (s.solid(h.object) < 40 && u.layer !== 'skin') o.faint++;
            if (u.layer === 'muscle') o['d' + (u.depth ?? 1)]++;
            else o.other++;
          }
        return o;
      });
    let g = await grid();
    ok(g.d1 > 70 && !g.d2 && !g.d3, sx + ' in place: only surface muscles', JSON.stringify(g));
    await set(40);
    g = await grid();
    ok(g.d1 > 70 && !g.faint, sx + ' slightly peeled: surface still takes the click', JSON.stringify(g));
    await set(65);
    g = await grid();
    ok(!g.faint && g.d2 > 8, sx + ' mostly peeled: click reaches the deep ones', JSON.stringify(g));
    await set(100);
    g = await grid();
    ok(g.d2 > 8 && g.d3 > 0 && !g.faint, sx + ' deep, deepest seen beneath', JSON.stringify(g));
    await set(200);
    g = await grid();
    ok(!g.d1 && !g.d2 && g.d3 > 4, sx + ' deepest only', JSON.stringify(g));
    await set(300);
    g = await grid();
    ok(
      !g.d1 && !g.d2 && !g.d3 && g.other > 10 && (await p.textContent('#v-muscle')) === 'None',
      sx + ' none left',
      JSON.stringify(g),
    );
  }
  if (part === 's') {
    await set(110);
    ok((await p.evaluate(() => __s().peel)) === 1, 'snaps to a step nearby');
    await set(150);
    ok((await p.evaluate(() => __s().peel)) === 1.5, 'stays between steps');
    ok(
      await p.evaluate(() => {
        const s = __s();
        return s.structs
          .filter((m) => m.userData.layer === 'muscle' && m.userData.depth !== 0)
          .every((m) => {
            s.reveal(m);
            return (s.shown(m) && s.solid(m) >= 40) || m.userData.id === 'cremaster';
          });
      }),
      'every muscle reached by name is solid',
    );
    await set(150);
    await W(200);
    await p.reload();
    await p.waitForSelector('#load', { state: 'hidden', timeout: 40000 });
    ok(
      (await p.evaluate(() => __s().peel)) === 1.5 && (await p.inputValue('#o-muscle')) === '150',
      'kept after reopening',
    );
    for (const [a, w] of [
      [{ depth: 2, m: 100 }, 1],
      [{ depth: 1, m: 100 }, 0],
      [{ depth: 3, m: 100 }, 2],
      [{ depth: 1, m: 0 }, 3],
      [{ depth: 1, m: 60 }, 0],
    ]) {
      await p.evaluate((a) => {
        const k = 'bodyPainMap.v1',
          d = JSON.parse(localStorage[k]);
        delete d.peel;
        d.depth = a.depth;
        d.op.muscle = a.m;
        window.addEventListener('pagehide', () => (localStorage[k] = JSON.stringify(d)));
        localStorage[k] = JSON.stringify(d);
      }, a);
      await p.reload();
      await p.waitForSelector('#load', { state: 'hidden', timeout: 40000 });
      ok(
        (await p.evaluate(() => __s().peel)) === w,
        'old setting ' + JSON.stringify(a) + ' -> ' + w,
        await p.evaluate(() => __s().peel),
      );
    }
    await p.click('[data-p=pSkin]');
    await set(100);
    ok(await p.evaluate(() => __s().op.skin === 30 && __s().op.bone === 100), 'peeling from skin only shows something');
    await p.focus('#o-muscle');
    await p.keyboard.press('ArrowRight');
    await p.click('[data-l=de]');
    ok(/Tief/.test(await p.textContent('#v-muscle')), 'German step name');
    ok((await p.getAttribute('#o-muscle', 'aria-valuetext')) === 'Tief', 'read out loud');
  }
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
