const fs = require('fs'),
  L = require('./lib.cjs');
let bad = 0;
const ok = (c, m, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x);
};
(async () => {
  const h = 'window.__s=()=>({structs,DICT,op,get pins(){return pins},camera,controls,objs,THREE,region,names});';
  const { b, c, p } = await L.open({}, h);
  await c.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const a = await p.evaluate(() => {
    const s = __s(),
      ids = new Set(s.structs.map((m) => m.userData.id).filter(Boolean)),
      dict = Object.keys(s.DICT);
    return {
      noMesh: dict.filter(
        (k) =>
          !'cranium carpi metacarpi phalManus tarsi metatarsi phalPedis thenar hypothenar infrahyoid scaleni adductors'
            .split(' ')
            .includes(k) &&
          !/^r[A-Z]/.test(k) &&
          !ids.has(k.replace('~', '')),
      ),
      noName: [...ids].filter((k) => !s.DICT[k] && k !== 'fascia'),
      nan: s.structs
        .filter(
          (m) =>
            m.geometry.attributes.position.array.some((v) => !Number.isFinite(v)) ||
            m.geometry.attributes.normal.array.some((v) => !Number.isFinite(v)),
        )
        .map((m) => m.userData.id),
      n: ids.size,
      tri: s.structs.reduce((t, m) => t + m.geometry.index.count / 3, 0),
      empty: s.structs.filter((m) => !m.geometry.index.count).map((m) => m.userData.id),
      short: dict.filter((k) => s.DICT[k].length !== 3 || s.DICT[k].some((v) => !v)),
      // which regions actually occur on the skin
      reg: (() => {
        const seen = new Set();
        for (const m of s.structs)
          if (!m.userData.id) {
            const q = m.geometry.attributes.position.array;
            for (let i = 0; i < q.length; i += 9) seen.add(s.region(q[i], q[i + 1], q[i + 2])[0]);
          }
        return dict
          .filter((k) => /^r[A-Z]/.test(k) && !seen.has(k))
          .concat([...seen].filter((k) => !s.DICT[k]).map((k) => '?' + k));
      })(),
    };
  });
  ok(!a.noMesh.length, 'every named muscle/bone has a mesh', a.noMesh);
  ok(!a.noName.length, 'every mesh has a name', a.noName);
  ok(!a.nan.length, 'no broken vertices', a.nan);
  ok(!a.empty.length, 'no empty mesh', a.empty);
  ok(!a.short.length, 'all names in 3 languages', a.short);
  ok(a.reg.join() === 'rBreast', 'skin regions all reachable', a.reg);
  console.log('     structures', a.n, 'triangles', a.tri);
  const xy = (x, y, z) =>
    p.evaluate(
      ([x, y, z]) => {
        const s = __s(),
          v = new s.THREE.Vector3(x, y, z).project(s.camera),
          r = document.querySelector('#view canvas').getBoundingClientRect();
        return [((v.x + 1) / 2) * r.width + r.left, ((1 - v.y) / 2) * r.height + r.top];
      },
      [x, y, z],
    );
  const at = async (q) => {
    await p.mouse.move(...(await xy(...q)));
    await p.waitForTimeout(160);
    return (await p.locator('#hover').isVisible()) ? p.locator('#hover').innerText() : null;
  };
  const preset = async (k) => {
      await p.click(`[data-p=${k}]`);
    },
    cam = async (k) => {
      await p.click(`#cams [data-t=${k}]`);
      await p.waitForTimeout(1300);
    };
  await p.click('[data-l=en]');
  const T = [
    ['pMuscle', 'front', [0.07, 1.36, 0.1], /Pectoralis major \(left\)/],
    ['pMuscle', 'front', [-0.07, 1.36, 0.1], /Pectoralis major \(right\)/],
    ['pMuscle', 'front', [0.22, 1.38, 0.04], /Deltoid \(left\)/],
    ['pMuscle', 'front', [0.035, 1.12, 0.1], /Rectus abdominis/],
    ['pMuscle', 'front', [0.105, 1.09, 0.07], /External oblique/],
    ['pMuscle', 'front', [0.238, 1.25, 0.03], /Biceps brachii/],
    ['pMuscle', 'front', [0.1, 0.74, 0.08], /Rectus femoris/],
    ['pMuscle', 'front', [0.15, 0.66, 0.03], /Vastus lateralis/],
    ['pMuscle', 'front', [0.03, 1.0, 0.1], /Rectus abd/],
    ['pMuscle', 'front', [0.1, 0.02, 0.17], /^Toes/],
    ['pMuscle', 'front', [0.115, 0.33, 0.04], /Tibialis anterior/],
    ['pMuscle', 'back', [0.05, 1.4, -0.1], /Trapezius/],
    ['pMuscle', 'back', [0.09, 1.2, -0.1], /Latissimus/],
    ['pMuscle', 'back', [0.07, 0.92, -0.12], /Gluteus maximus/],
    ['pMuscle', 'back', [0.122, 0.7, -0.08], /Biceps femoris/],
    ['pMuscle', 'back', [0.08, 0.36, -0.07], /Gastrocnemius/],
    ['pMuscle', 'back', [0.1, 0.13, -0.05], /Achilles/],
    ['pMuscle', 'back', [0.03, 1.06, -0.1], /Erector/],
    ['pMuscle', 'back', [0.24, 1.27, -0.07], /Triceps/],
    ['pMuscle', 'back', [0.118, 0.225, -0.05], /Soleus/],
    ['pBone', 'front', [0, 1.76, 0.08], /Frontal bone/],
    ['pBone', 'front', [0.02, 1.6, 0.055], /Mandible/],
    ['pBone', 'front', [0, 1.35, 0.09], /Sternum/],
    ['pBone', 'front', [0.1, 0.52, 0.04], /Patella \(left\)/],
    ['pBone', 'front', [-0.097, 0.3, 0], /Tibia \(right\)/],
    ['pBone', 'front', [0.23, 1.27, 0], /Humerus/],
    ['pBone', 'front', [0, 1.045, 0], /Lumbar vertebra L|discs/],
    ['pXray', 'front', [0.128, 0.76, 0.0], /Femur/],
    ['pSkin', 'front', [0.07, 1.36, 0.1], /^Chest \(left\)/],
    ['pSkin', 'front', [0.1, 0.51, 0.06], /^Knee/],
    ['pSkin', 'front', [0, 1.055, 0.1], /Navel/],
    ['pSkin', 'back', [0.03, 1.06, -0.1], /Lower back/],
    ['pSkin', 'back', [0.08, 0.92, -0.1], /Buttock/],
    ['pAll', 'front', [0.07, 1.36, 0.1], /Pectoralis major/],
  ];
  let last;
  for (const [pr, cm, q, re] of T) {
    if (last !== cm) {
      await cam(cm);
      last = cm;
    }
    await preset(pr);
    const t = await at(q);
    ok(re.test(t || ''), `${pr}/${cm} ${re}`, t);
  }
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
