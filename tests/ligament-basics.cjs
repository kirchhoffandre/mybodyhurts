const L = require('./lib.cjs');
(async () => {
  const { b, p } = await L.open({});
  const t = Date.now(),
    mk = (k, x, s) => ({
      key: k,
      p: [x, 0.35, -0.07],
      n: [0, 0, -1],
      id: 'gastroc',
      side: s,
      layer: 'muscle',
      under: [['soleus', s]],
      v: 4,
      types: [],
      notes: 'old ' + k,
      at: t,
    });
  await p.evaluate(
    (a) => localStorage.setItem('bodyPainMap.v1', JSON.stringify({ pins: a })),
    [mk('a', 0.13, 'l'), mk('b', 0.07, 'l'), mk('c', -0.13, 'r')],
  );
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  await p.click('[data-l=en]');
  const n = await p.locator('#log li b').allTextContents();
  console.log(n.join(' | '));
  console.log(
    n.length === 3 && /lateral/.test(n[0]) && /medial/.test(n[1]) && /lateral.*right/.test(n[2])
      ? 'ALL OK'
      : '1 FAILED',
  );
  await b.close();
})();
