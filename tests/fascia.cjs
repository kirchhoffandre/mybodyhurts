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
    'window.__s=()=>({structs,show,FASC,WRAPS,WRAPPED,LINKS,INJ,CONN,SUPPLIES,DICT,op,shown,common,setPeel,applyOpacity,get peel(){return peel},get solo(){return solo},get fascV(){return fascV},get pins(){return pins}});';
  const { b, p } = await L.open(
    {
      viewport: { width: +(process.argv[3] || 390), height: 664 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 1,
    },
    html,
  );
  await p.tap('[data-l=en]');
  await p.tap(`[data-s=${sx}]`);
  await p.waitForTimeout(400);
  const q = await p.evaluate(() => {
    const s = __s(),
      ids = new Set(s.structs.map((m) => m.userData.id));
    return {
      n: s.FASC.length,
      miss: s.FASC.filter(
        (i) =>
          !ids.has(i) ||
          !s.LINKS[i] ||
          !s.WRAPS[i] ||
          !s.CONN[i] ||
          !s.SUPPLIES[i] ||
          /undefined/.test(JSON.stringify([s.CONN[i], s.SUPPLIES[i], s.DICT[i]])),
      ),
      w: Object.values(s.WRAPS)
        .flat(2)
        .filter((i) => !ids.has(i)),
      extra: Object.keys(s.WRAPS).filter((i) => !s.FASC.includes(i)),
      dup: s.FASC.filter((i) => new Set(s.WRAPS[i].flat()).size !== s.WRAPS[i].flat().length),
    };
  });
  ok(
    q.n === 22 && !q.miss.length && !q.w.length && !q.extra.length && !q.dup.length,
    'tables complete',
    JSON.stringify(q),
  );
  const seen = await p.evaluate(() => {
    const s = __s(),
      o = [];
    for (const id of s.FASC)
      for (const sd of ['l', 'r']) {
        const n = s.show(s.structs.find((m) => m.userData.id === id && m.userData.side === sd));
        const t = document.querySelector('#toast');
        o.push([id + sd, n, !!s.solo, t.textContent.slice(0, 40)]);
      }
    return o;
  });
  console.log(
    seen
      .filter((e) => e[0].endsWith('l'))
      .map((e) => e[0] + ':' + e[1] + (e[2] ? ' solo' : ''))
      .join(', '),
  );
  ok(
    seen.every((e) => e[1] >= 3),
    'every fascia can be shown from the list',
    seen.filter((e) => e[1] < 3).join('; '),
  );
  await p.evaluate(() => {
    const s = __s();
    s.show(s.structs.find((m) => m.userData.id === 'nvSci'));
  });
  await p.evaluate(() => document.querySelector('#layers')?.setAttribute('open', ''));
  await p.evaluate(() => document.querySelector('[data-p=pFasc]').click());
  const st = await p.evaluate(() => {
    const s = __s(),
      v = s.structs.filter(s.shown).map((m) => m.userData.id);
    return {
      f: s.fascV,
      nv: v.filter((i) => /^(nv|sh|ap|bu|lm)[A-Z]/.test(i || '')),
      fa: new Set(v.filter((i) => s.FASC.includes(i))).size,
      pr: [...document.querySelectorAll('#presets [aria-pressed=true]')].map((b) => b.dataset.p),
      lab: document.querySelector('label[for=o-lig]').textContent,
      over: [...document.querySelectorAll('#presets button')].some((b) => b.scrollWidth > b.clientWidth + 1),
    };
  });
  ok(
    st.f && !st.nv.length && st.fa === 22 && st.pr.join() === 'pFasc' && st.lab === 'Fascia' && !st.over,
    'fascia view',
    JSON.stringify(st),
  );
  if (sx === 'm') await p.screenshot({ path: 'r3a.png' });
  await p.evaluate(() => {
    const l = document.querySelector('#layers');
    l && l.removeAttribute('open');
  });
  await p.waitForTimeout(200);
  await p.evaluate(() => {
    const s = __s();
    s.show(s.structs.find((m) => m.userData.id === 'faLata' && m.userData.side === 'l'));
  });
  await p.waitForTimeout(900);
  const box = await p.locator('#view canvas').boundingBox();
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height * 0.45);
  await p.waitForTimeout(400);
  let r = await p.evaluate(() => {
    document.querySelector('#about').open = true;
    document.querySelector('#links').open = true;
    const s = __s(),
      q = s.pins.at(-1);
    return { id: q?.id, under: q?.under, t: document.querySelector('#entry').innerText };
  });
  ok(
    r.id === 'faLata' &&
      r.under.length > 0 &&
      /What it does: wraps the thigh/.test(r.t) &&
      /Muscles it wraps[\s\S]*Rectus femoris/.test(r.t),
    'tap on the thigh gives the fascia lata, with what lies beneath',
    r.id + ' ' + JSON.stringify(r.under),
  );
  ok(/Sore or tight fascia/.test(r.t), 'general complaint listed', r.t.slice(-420).replace(/\n/g, ' '));
  if (sx === 'm') await p.screenshot({ path: 'r3b.png' });
  const mark = (id) =>
    p.evaluate((id) => {
      const s = __s();
      s.show(s.structs.find((m) => m.userData.id === id && m.userData.side !== 'r'));
      document.querySelector('#toast').lastElementChild.onclick();
      document.querySelector('#about').open = true;
      document.querySelector('#links').open = true;
      document.querySelector('#injlist .more')?.click();
      return { id: s.pins.at(-1).id, t: document.querySelector('#entry').innerText, c: s.common(s.pins.at(-1)) };
    }, id);
  r = await mark('faCrur');
  ok(
    /compartment/i.test(r.t) && /muscle hernia/i.test(r.t),
    'lower leg fascia: compartment syndrome and muscle hernia',
    JSON.stringify(r.c).slice(0, 200),
  );
  r = await mark('siCrAnt');
  ok(
    r.id === 'siCrAnt' &&
      /on one side[\s\S]*Tibialis anterior[\s\S]*on the other side[\s\S]*(Fibularis|Peroneus)/i.test(r.t),
    'wall: two sides',
    r.id,
  );
  r = await mark('tibAnt');
  ok(/Wrapped or bordered by[\s\S]*Lower leg fascia/.test(r.t), 'muscle names its fascia');
  await p.locator('#linksb button', { hasText: 'Lower leg fascia' }).first().tap();
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => __s().fascV), 'chip opens the fascia view');
  await p.tap('[data-l=de]');
  r = await mark('fdCrur');
  ok(/trennt die Wadenmuskeln/.test(r.t) && /Muskeln auf der einen Seite/.test(r.t), 'German');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok(
    await p.evaluate(() => __s().fascV && __s().pins.some((q) => q.id === 'faLata')),
    'view and pins survive a reload',
  );
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  for (const k of ['pAll', 'pLig', 'pTend', 'pNerv'])
    ok(
      await p.evaluate((k) => {
        document.querySelector(`[data-p=${k}]`).click();
        const s = __s();
        return !s.structs.some((m) => s.FASC.includes(m.userData.id) && s.shown(m));
      }, k),
      'no fascia left in ' + k,
    );
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 400));
  process.exit(1);
});
