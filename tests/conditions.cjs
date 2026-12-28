const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const h = 'window.__s=()=>({structs,INJ,DICT,common,body,region,THREE,show,beneath,tissue,BASIC,pins});';
  const { b, p } = await L.open({}, h);
  const r = await p.evaluate(() => {
    const { structs, INJ, body, common, DICT } = __s(),
      o = { badId: [], names: [], out: [], far: [], dup: [] },
      seen = {};
    for (const id in INJ) {
      const e = INJ[id];
      e.n.forEach((n, i) => {
        if (!n) o.names.push(id);
        const k = i + n;
        if (seen[k]) o.dup.push(n);
        seen[k] = 1;
      });
      if (e.basic) continue;
      for (const t of e.st) if (!(t === 'skin' || structs.some((m) => m.userData.id === t))) o.badId.push(id + ':' + t);
      const d = body(...e.at);
      if (!(d < 0.006)) o.out.push(id + ' ' + (d * 1000).toFixed(0));
      let best = 9;
      for (const m of structs.filter(
        (m) =>
          (e.st[0] === 'skin' ? m.userData.layer === 'skin' : m.userData.id === e.st[0]) && m.userData.side !== 'r',
      )) {
        const P = m.geometry.attributes.position;
        for (let i = 0; i < P.count; i++)
          best = Math.min(best, Math.hypot(P.getX(i) - e.at[0], P.getY(i) - e.at[1], P.getZ(i) - e.at[2]));
      }
      if (best > 0.022) o.far.push(id + ' ' + (best * 1000).toFixed(0));
    }
    // every structure must offer something; list those without any named entry
    o.none = [];
    o.plain = [];
    o.counts = [];
    for (const m of structs) {
      const u = m.userData;
      if (!u.id || u.id === 'fascia' || u.side === 'r') continue;
      const P = m.geometry.attributes.position,
        I = m.geometry.index.array;
      let mx = 0,
        mn = 99;
      for (let k = 0; k < 5; k++) {
        const i = I[Math.floor(((k + 0.5) / 5) * I.length)],
          C = common({ p: [P.getX(i), P.getY(i), P.getZ(i)], id: u.id, layer: u.layer, under: [] }),
          n = C.i.length + C.c.length;
        if (!n) o.none.push(u.id);
        mn = Math.min(mn, n);
        mx = Math.max(mx, [...C.i, ...C.c].filter((x) => !INJ[x].basic).length);
      }
      if (!mx) o.plain.push(u.id);
      o.counts.push(mx);
    }
    o.max = Math.max(...o.counts);
    o.n = [
      Object.values(INJ).filter((e) => !e.basic && e.k === 'i').length,
      Object.values(INJ).filter((e) => !e.basic && e.k === 'c').length,
    ];
    delete o.counts;
    const top = (x, y, z, id, layer = 'muscle') => {
      const C = common({ p: [x, y, z].map((v) => v / 1000), id, layer, under: [] });
      return id + ': ' + [...C.i.slice(0, 5), '|', ...C.c.slice(0, 5)].join(' ');
    };
    o.top = [
      top(300, 1130, -20, 'ecr'),
      top(100, 700, -90, 'bicepsFem'),
      top(100, 495, 60, 'rKneeF', 'skin'),
      top(35, 1050, -100, 'rLumb', 'skin'),
      top(98, 8, -35, 'rHeel', 'skin'),
      top(60, 1350, 95, 'rChest', 'skin'),
      top(345, 880, 28, 'rWrist', 'skin'),
      top(172, 1460, 20, 'rShould', 'skin'),
      top(-122, 75, 0, 'lgATFL', 'lig'),
      top(70, 1650, 40, 'masseter'),
      top(125, 1270, 10, 'rib7', 'bone'),
      top(225, 1270, 10, 'biceps'),
      top(160, 1420, 5, 'lgGlenohum', 'lig'),
      top(340, 870, 10, 'capitatum', 'bone'),
    ];
    // pain felt away from its cause
    o.felt = [
      ['dvt', 100, 700, 40, 'rThF'],
      ['dvt', 100, 700, -90, 'rThB'],
      ['sciatica', 100, 700, -90, 'rThB'],
      ['sciatica', 90, 350, -80, 'rCalf'],
      ['carpaltunnel', 370, 745, 33, 'rFing'],
      ['sciatica', -100, 700, -90, 'bicepsFem', 'muscle'],
    ]
      .filter(
        ([want, x, y, z, id, layer = 'skin']) =>
          !common({ p: [x, y, z].map((v) => v / 1000), id, layer, under: [] }).c.includes(want),
      )
      .map(String);
    o.stray = common({ p: [0.1, 0.7, 0], id: 'femur', layer: 'bone', under: [] }).c.filter((x) => x === 'sciatica');
    return o;
  });
  for (const k of ['felt', 'stray', 'badId', 'names', 'out', 'far', 'dup', 'none'])
    ok(!r[k].length, k, r[k].join(', '));
  console.log('injuries, conditions', r.n, 'max offered', r.max, '\nonly basics:', r.plain.join(' '));
  console.log(r.top.join('\n'));
  const S = () => p.evaluate(() => JSON.parse(localStorage['bodyPainMap.v1'] || '{}').pins || []),
    w = (t) => p.waitForTimeout(t);
  await p.click('[data-l=en]');
  await p.fill('#find', 'tennis elbow');
  ok((await p.locator('#found button').count()) === 2, 'injury search gives left and right');
  await p.locator('#found button').nth(1).click();
  await w(1000);
  await p.click('#toast button');
  await w(300);
  ok(await p.locator('#injury').evaluate((e) => e.open), 'injury section opens');
  ok(/Tennis elbow/.test(await p.textContent('#injname')), 'injury prefilled');
  await p.locator('#injby button').first().click();
  await p.fill('#injdate', 'March 2026');
  await p.fill('#injhow', '<b>gardening</b>');
  ok(!(await p.locator('#injgw').isVisible()), 'no grade for tennis elbow');
  await p.locator('aside').screenshot({ path: process.cwd() + '/i1.png' });
  await p.click('#save');
  let q = await S();
  ok(
    q[0].inj.id === 'tenniselbow' && q[0].inj.by === 'dx' && q[0].side === 'r' && q[0].inj.how === '<b>gardening</b>',
    'stored',
    JSON.stringify(q[0]),
  );
  await p.click('#cams [data-t=front]');
  await w(1200);
  await p.mouse.click(500, 300);
  await w(400);
  await p.locator('aside').screenshot({ path: process.cwd() + '/i2.png' });
  ok((await p.locator('#injlist .sug').count()) > 3, 'suggestions shown');
  await p.fill('#injfind', 'my odd injury');
  await p.locator('#injfound button').last().click();
  ok(await p.locator('#injgw').isVisible(), 'grade offered for own words');
  await p.locator('#injgrade button').nth(1).click();
  await p.click('#save');
  q = await S();
  ok(q[1].inj.own === 'my odd injury' && q[1].inj.g === 2, 'own words stored');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden' });
  q = await S();
  ok(q.length === 2 && q[0].inj.id === 'tenniselbow', 'survives reload');
  await p.click('#log li:nth-child(1)');
  ok(/Tennis elbow/.test(await p.textContent('#injname')), 'edit shows it');
  await p.click('#injx');
  ok(await p.locator('#injpick').isVisible(), 'can be removed');
  await p.locator('#injfind').fill('golfer');
  await p.keyboard.press('Enter');
  ok(/Golfer/.test(await p.textContent('#injname')), 'enter picks first match');
  await p.click('#close');
  await p.click('#txt');
  const t = await p.inputValue('#rep');
  ok(
    /Injury or condition: Golfer.s elbow · Suspected/.test(t) && /my odd injury · .*Grade 2/.test(t),
    'in text report',
    t,
  );
  await p.click('#txtx');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#png')]);
  await d.saveAs(process.cwd() + '/export2.png');
  await p.click('#pngx');
  await p.click('[data-l=de]');
  await p.click('#all');
  console.log(await p.locator('#list summary').allTextContents());
  ok((await p.locator('#list summary').count()) === 13, 'list groups');
  await p.evaluate(() => {
    const d = JSON.parse(localStorage['bodyPainMap.v1']);
    d.pins[0].inj = { id: 'constructor', own: '' };
    d.pins[1].inj = 'x';
    window.__x = JSON.stringify(d);
  });
  await p.evaluate(() => (localStorage['bodyPainMap.v1'] = window.__x));
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden' });
  ok((await p.locator('#log li').count()) === 2, 'broken injury data ignored');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click('#log li:nth-child(1)');
  await p.locator('#injury').evaluate((e) => (e.open = true));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll on phone');
  // a part picked by name, not by a click, so that the spot is the same on every machine
  await p.click('[data-l=en]');
  await p.evaluate(() => {
    const s = __s();
    s.show(s.structs.find((m) => m.userData.id === 'faCrur' && m.userData.side !== 'r'));
    document.querySelector('#toast').lastElementChild.onclick();
    document.querySelector('#injury').open = true;
  });
  const list = () =>
    p.evaluate(() => ({
      heads: [...document.querySelectorAll('#injlist .f')].map((e) => e.textContent),
      rows: [...document.querySelectorAll('#injlist .sug')].map((e) => [
        e.querySelector('.nm').dataset.id,
        e.querySelector('.kind').textContent,
      ]),
      ...(({ INJ, common, pins }) => ({ want: common(pins.at(-1)).all.map((id) => [id, INJ[id].k]) }))(__s()),
    }));
  let l = await list();
  ok(l.heads.join() === 'Common injuries and conditions here', 'one list', l.heads.join());
  ok(l.want.length > 7 && l.rows.length === 6, 'six shown at first', l.rows.length + ' of ' + l.want.length);
  await p.click('#injlist .more');
  l = await list();
  ok(
    l.rows.join() === l.want.map(([id, k]) => [id, k === 'i' ? 'Injury' : 'Condition']).join(),
    'show more gives all, nearest first, each labelled',
    l.rows.join(' '),
  );
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})();
