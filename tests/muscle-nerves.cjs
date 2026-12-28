const fs = require('fs'),
  L = require('./lib.cjs');
const sx = process.argv[2] || 'm';
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html = 'window.__s=()=>({structs,show,NERVE,NX,MOVES,DOES,BRANCH,SUPPLIED,DICT,get pins(){return pins}});';
  const { b, p } = await L.open(
    { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(500);
  const q = await p.evaluate(() => {
    const s = __s(),
      ids = new Set(s.structs.map((m) => m.userData.id)),
      mus = [...new Set(s.structs.filter((m) => m.userData.layer === 'muscle').map((m) => m.userData.id))].filter(
        (i) => i && !['fascia', 'itb', 'achilles', 'plantar'].includes(i),
      );
    return {
      n: mus.length,
      noNerve: mus.filter((i) => !s.NERVE[i]),
      extra: Object.keys(s.NERVE).filter((i) => !mus.includes(i)),
      badN: Object.values(s.NERVE)
        .flatMap((e) => e.n)
        .filter((k) => !s.NX[k] && !ids.has(k)),
      badM: Object.values(s.MOVES)
        .flatMap((m) => m.m)
        .filter((i) => !mus.includes(i)),
      opp: Object.entries(s.MOVES)
        .filter(([k, m]) => m.opp && m.opp !== '=' && k !== 'fiB' && s.MOVES[m.opp]?.opp !== k)
        .map((e) => e[0]),
      dup: Object.entries(s.MOVES)
        .filter(([, m]) => new Set(m.m).size !== m.m.length)
        .map((e) => e[0]),
      noMove: mus.filter((i) => !s.DOES[i]),
      br: Object.entries(s.BRANCH)
        .flat(2)
        .filter((i) => !ids.has(i)),
      unusedNX: Object.keys(s.NX).filter((k) => !s.SUPPLIED[k]),
      lonely: [...ids].filter((i) => /^nv/.test(i) && !s.SUPPLIED[i] && !s.BRANCH[i]),
    };
  });
  console.log(JSON.stringify(q));
  ok(
    q.n === 221 &&
      !q.noNerve.length &&
      !q.extra.length &&
      !q.badN.length &&
      !q.badM.length &&
      !q.opp.length &&
      !q.dup.length &&
      !q.br.length &&
      !q.unusedNX.length,
    'tables complete',
  );
  const mark = (id, sd = 'l') =>
    p.evaluate(
      ([id, sd]) => {
        const s = __s();
        s.show(s.structs.find((m) => m.userData.id === id && (!m.userData.side || m.userData.side === sd)));
        document.querySelector('#toast').lastElementChild.onclick();
        for (const d of ['about', 'links', 'moves']) document.querySelector('#' + d).open = true;
        return {
          id: s.pins.at(-1).id,
          nby: document.querySelector('#nby').textContent,
          h: document.querySelector('#nby').hidden,
          mv: document.querySelector('#moves').hidden ? '' : document.querySelector('#moves').innerText,
          l: document.querySelector('#links').innerText,
        };
      },
      [id, sd],
    );
  for (const [id, re] of [
    ['deltoid', /Axillary nerve \(usually C5–C6\)/],
    ['trapezius', /Accessory nerve.*\+ Front branches/],
    ['gluteMed', /Superior gluteal/],
    ['masseter', /Trigeminal nerve$/],
    ['tibAnt', /Deep fibular/i],
  ]) {
    const r = await mark(id);
    ok(re.test(r.nby) && !/undefined|null/.test(r.nby + r.mv + r.l), id, r.nby);
  }
  let r = await mark('biceps', 'r');
  ok(
    /\)\s*Bend the elbow[\s\S]*Brachialis[\s\S]*Works against[\s\S]*Triceps/.test(r.mv),
    'biceps partners',
    r.mv.replace(/\n/g, ' ').slice(0, 300),
  );
  if (sx === 'm') await p.screenshot({ path: 'n1a.png' });
  await p.evaluate(() => document.querySelector('#moves').scrollIntoView());
  await p.waitForTimeout(200);
  if (sx === 'm') await p.screenshot({ path: 'n1b.png' });
  await p.locator('#movesb button', { hasText: 'Triceps' }).first().tap();
  await p.waitForTimeout(400);
  ok(/Triceps.*right/.test(await p.textContent('#toast')), 'partner opens on the same side');
  r = await mark('nvRad');
  ok(
    /Muscles this nerve moves[\s\S]*Triceps/.test(r.l) && /Comes from[\s\S]*Brachial plexus/i.test(r.l) && !r.mv && r.h,
    'radial nerve lists muscles',
    r.l.replace(/\n/g, ' ').slice(0, 250),
  );
  r = await mark('nvSci');
  ok(/Branches[\s\S]*Tibial/.test(r.l) && /Semitendinosus/.test(r.l), 'sciatic nerve');
  r = await mark('lgACL');
  ok(!r.mv && r.h, 'ligament has neither');
  r = await mark('scm');
  ok(/same muscles there/.test(r.mv), 'tilt note');
  await p.tap('[data-l=de]');
  const g = await p.innerText('#moves');
  ok(
    /Arbeitet zusammen mit/.test(g) && /meist C2/.test(await p.textContent('#nby')),
    'German',
    await p.textContent('#nby'),
  );
  await p.tap('[data-l=all]');
  ok(
    !/undefined/.test(await p.innerText('#entry')) &&
      (await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)),
    'all languages, no sideways scroll',
  );
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
