const fs = require('fs'),
  L = require('./lib.cjs');
(async () => {
  const mode = process.argv[2];
  const h =
    'window.__s=()=>({structs,show,op,pick,shown,isSolo:()=>!!solo,THREE,camera,renderer,ray,DICT,view:(t,d,r)=>{move=null;controls.minDistance=.01;controls.target.set(...t);camera.position.set(...d).setLength(r).add(controls.target);controls.update();camera.updateMatrixWorld();dirty=true}});';
  const { b, p } = await L.open({ viewport: { width: 1280, height: 1000 } }, h);
  const w = (t) => p.waitForTimeout(t);
  await p.click('[data-l=en]');
  await p.click('[data-p=pLig]');
  await w(300);
  if (mode === 'pics') {
    const c = p.locator('canvas').first();
    for (const v of await p.locator('#cams [data-t]').evaluateAll((a) => a.map((x) => x.dataset.t))) {
      await p.click(`#cams [data-t=${v}]`);
      await w(1200);
      await c.screenshot({ path: `${process.cwd()}/lig_${v}.png` });
      console.log(
        v,
        await p.evaluate(() => {
          const s = __s(),
            r = s.renderer.domElement.getBoundingClientRect(),
            n = {},
            k = {};
          for (let y = 20; y < r.height - 20; y += 16)
            for (let x = r.width * 0.28; x < r.width * 0.72; x += 16) {
              const q = s.pick({ clientX: r.left + x, clientY: r.top + y });
              if (q) {
                const u = q.object.userData;
                k[u.layer] = (k[u.layer] || 0) + 1;
                if (u.layer === 'lig') n[u.id] = 1;
              }
            }
          return JSON.stringify([k, Object.keys(n).length]);
        }),
      );
    }
  }
  if (mode === 'reach') {
    console.log(
      await p.evaluate(() => {
        const s = __s(),
          { THREE } = s,
          ligs = s.structs.filter((m) => m.userData.layer === 'lig' && m.userData.side !== 'r'),
          on = s.structs.filter((m) => s.shown(m) && m.userData.layer !== 'skin'),
          bad = [],
          poor = [],
          O = new THREE.Vector3(),
          N = new THREE.Vector3();
        let noId = 0;
        for (const m of ligs) {
          if (!m.userData.id) {
            noId++;
            continue;
          }
          const P = m.geometry.attributes.position,
            Q = m.geometry.attributes.normal,
            K = 24;
          let ok = 0;
          for (let i = 0; i < K; i++) {
            const j = Math.floor(((i + 0.5) * P.count) / K);
            O.fromBufferAttribute(P, j);
            N.fromBufferAttribute(Q, j);
            O.addScaledVector(N, 0.6);
            s.ray.near = 0;
            s.ray.far = 0.61;
            s.ray.set(O, N.negate());
            const g = s.ray.intersectObjects(on, false)[0];
            if (g && g.object === m) ok++;
          }
          if (!ok) bad.push(m.userData.id);
          else if (ok < 3) poor.push(m.userData.id + ':' + ok);
        }
        s.ray.far = Infinity;
        return JSON.stringify({ ligs: ligs.length, shown: ligs.filter(s.shown).length, noId, bad, poor });
      }),
    );
  }
  if (mode === 'close') {
    await p.evaluate(() => {
      for (const q of ['#layers', '#cams']) document.querySelector(q).style.display = 'none';
    });
    for (const [n, ...a] of [
      ['knee', [0.1, 0.49, 0], [0.5, 0.1, 1], 0.55],
      ['ankle', [0.1, 0.08, 0], [0.4, 0.3, 1], 0.5],
      ['kneef', [0.1, 0.49, 0], [-0.2, 0, 1], 0.45],
      ['kneeb', [0.1, 0.49, 0], [0.1, 0.1, -1], 0.45],
      ['kneel', [0.1, 0.49, 0], [1, 0, 0.35], 0.45],
      ['shoulder', [0.16, 1.44, 0], [0.3, 0.2, 1], 0.6],
    ]) {
      await p.evaluate((a) => __s().view(...a), a);
      await w(500);
      await p
        .locator('canvas')
        .first()
        .screenshot({ path: `${process.cwd()}/ligc_${n}.png` });
    }
  }
  if (mode === 'click') {
    let bad = 0;
    const ok = (c, m, x = '') => {
      if (!c) bad++;
      console.log(c ? 'ok  ' : 'FAIL', m, x);
    };
    await p.click('#cams [data-t=front]');
    await w(1300);
    const q = await p.evaluate(() => {
      const s = __s(),
        r = s.renderer.domElement.getBoundingClientRect();
      let t = performance.now(),
        n = 0,
        out = null;
      for (let y = 560; y < 720; y += 4)
        for (let x = r.width * 0.4; x < r.width * 0.6; x += 5) {
          n++;
          const at = (dx, dy) => s.pick({ clientX: r.left + x + dx, clientY: r.top + y + dy })?.object.userData,
            u = at(0, 0);
          // not at the edge of the ligament: the mouse may land a fraction of a pixel beside the spot
          const inside = () => [-3, 3].every((d) => at(d, 0)?.id === u.id && at(0, d)?.id === u.id);
          if (!out && u?.layer === 'lig' && inside()) out = [r.left + x, r.top + y, u.id];
        }
      return [out, (performance.now() - t) / n];
    });
    console.log('ms per pick', q[1].toFixed(1));
    const [x, y, id] = q[0];
    await p.mouse.move(x, y);
    await w(400);
    const tip = await p.innerText('#hover');
    await p.mouse.click(x, y);
    await w(400);
    await p.click('#save');
    const pin = await p.evaluate(() => JSON.parse(localStorage['bodyPainMap.v1']).pins[0]);
    ok(pin && pin.id === id && pin.layer === 'lig', 'click marks the ligament', id + ' / ' + tip);
    const col = () =>
      p.evaluate(() => {
        const m = __s().structs.find((m) => m.userData.layer === 'lig').material;
        return [m.vertexColors, m.color.getHexString()].join();
      });
    ok(/^false,2f86e0/.test(await col()), 'blue in ligament view');
    await p.click('[data-p=pAll]');
    ok(/^true,ffffff/.test(await col()), 'natural in all layers');
    await p.click('[data-p=pLig]');
    ok(/^false/.test(await col()), 'blue again');
    await p.reload();
    await p.waitForSelector('#load', { state: 'hidden' });
    ok(/^false,2f86e0/.test(await col()), 'blue after reload');
    await p.click('[data-l=de]');
    ok((await p.textContent('[data-p=pLig]')) === 'Bänder', 'German');
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#png')]);
    await d.saveAs(process.cwd() + '/export5.png');
    console.log(bad ? bad + ' FAILED' : 'ALL OK');
  }
  if (mode === 'show') {
    const [a, n] = [+process.argv[3], +process.argv[4]];
    console.log(
      await p.evaluate(
        ([a, n]) => {
          const s = __s(),
            miss = [],
            op = [];
          let c = 0;
          s.structs
            .filter((m) => m.userData.layer === 'lig' && m.userData.id && m.userData.side !== 'r')
            .forEach((m, i) => {
              if (i % n !== a) return;
              c++;
              if (s.show(m) < 1) miss.push(m.userData.id);
              if (s.isSolo()) op.push(m.userData.id);
              const N = s.DICT[m.userData.id];
              if (!N) miss.push('noname ' + m.userData.id);
            });
          return JSON.stringify({ c, miss, solo: op });
        },
        [a, n],
      ),
    );
  }
  await b.close();
})();
