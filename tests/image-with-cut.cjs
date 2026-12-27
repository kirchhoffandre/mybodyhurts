const fs = require('fs'),
  L = require('./lib.cjs');
(async () => {
  const html =
    'window.__s=()=>({cutSet,cut,cutShow,cutHit,compose,camera,renderer,THREE,structs,get cutS(){return cutS}});';
  const { b, p } = await L.open({ viewport: { width: 900, height: 800 } }, html);
  await p.evaluate(() => __s().cutSet('z'));
  await p.waitForTimeout(1200);
  const q = await p.evaluate(() => {
    const s = __s(),
      v = new s.THREE.Vector3(0.1, 0.7, 0).project(s.camera),
      r = s.renderer.domElement.getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  });
  await p.mouse.click(...q);
  await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('#close').click());
  fs.writeFileSync(
    'cp.png',
    Buffer.from((await p.evaluate(() => __s().compose().toDataURL('image/png'))).split(',')[1], 'base64'),
  );
  console.log(await p.evaluate(() => (!!__s().cutS && __s().renderer.clippingPlanes.length === 1 ? 'ALL OK' : 'FAIL')));
  await b.close();
})();
