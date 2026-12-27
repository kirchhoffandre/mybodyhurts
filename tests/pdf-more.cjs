const fs = require('fs'),
  L = require('./lib.cjs');
(async () => {
  let bad = 0;
  const ok = (c, t, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t, x);
  };
  const html =
    'window.__s=()=>({pdfMarks,PV,CAMS,V,onSkin,body,grad,cleanPins,persist,refresh,set pins(v){pins=v},get pins(){return pins},setSex});';
  const { b, p } = await L.open(
    { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
    html,
  );
  await p.tap('[data-l=en]');
  const m = await p.evaluate(() => {
    const s = __s();
    s.setSex('f');
    const P = [
      [0.17, 0.98, 0],
      [-0.17, 0.98, 0],
      [0, 1.3, 0.12],
      [0, 1.3, -0.12],
      [0.3, 1.0, 0.0],
      [0.02, 1.7, 0.1],
      [0.08, 0.03, 0.12],
      [-0.1, 0.5, -0.05],
    ];
    s.pins = s.cleanPins(
      P.map((q, i) => {
        const a = s.onSkin(q, s.body, 14);
        return { key: 'k' + i, p: a, n: s.grad(s.body, ...a), id: 'rHip', side: 'l', layer: 'skin', v: i + 1 };
      }),
    );
    s.persist();
    s.refresh();
    const f = s.pdfMarks(s.PV.map((k) => s.V.norm([...s.CAMS[k]])));
    return s.PV.map((k, i) => [k, f(i).map((i) => i + 1)]);
  });
  console.log('  ', JSON.stringify(m));
  ok(new Set(m.flatMap((q) => q[1])).size === 8, 'every spot shown somewhere');
  const at = Object.fromEntries(m);
  ok(
    at.left.includes(1) && !at.right.includes(1) && at.right.includes(2) && !at.left.includes(2),
    'hip spots on the correct side',
  );
  ok(
    at.front.includes(3) && !at.back.includes(3) && at.back.includes(4) && !at.front.includes(4),
    'chest front, back behind',
  );
  await p.evaluate(() => {
    navigator.canShare = () => true;
    navigator.share = async (d) => {
      window.shared = d.files[0];
    };
  });
  await p.tap('#pdf');
  await p.waitForSelector('#dpdf[open]');
  ok(await p.isVisible('#pshare'), 'share offered');
  await p.fill('#pname', 'Late Typed');
  await p.tap('#pshare');
  await p.waitForFunction(() => window.shared);
  const x = await p.evaluate(async () => [
    shared.name,
    shared.type,
    [...new Uint8Array(await shared.arrayBuffer())].map((v) => String.fromCharCode(v)).join(''),
  ]);
  ok(
    x[1] === 'application/pdf' && x[2].includes(Buffer.from('Late Typed').toString('hex')),
    'shared file holds what was typed a moment before',
    x[0],
  );
  fs.writeFileSync('pdfs/fem.pdf', Buffer.from(x[2], 'latin1'));
  await p.screenshot({ path: 'p2_dlg.png' });
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    HTMLCanvasElement.prototype.toBlob = function (f) {
      f(null);
    };
  });
  await p.tap('#pdf');
  await p.waitForTimeout(3500);
  ok(/could not/.test(await p.textContent('#toast')) && !(await p.$('#dpdf[open]')), 'failure is said plainly');
  ok(await p.evaluate(() => __s().pins.length === 8), 'spots still there');
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
  await b.close();
})().catch((e) => {
  console.log('ERR', e.message.slice(0, 500));
  process.exit(1);
});
