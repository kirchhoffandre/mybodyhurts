// open every injury by name: is its spot reachable, and does the pin made there offer that same injury back?
const fs = require('fs'),
  L = require('./lib.cjs');
(async () => {
  const [a, n] = [+process.argv[2], +process.argv[3]];
  const h = 'window.__s=()=>({setSex,INJ,injMeshes,show,common,get pins(){return pins},shut,THREE});';
  const { b, p } = await L.open({}, h);
  const r = await p.evaluate(
    ([a, n]) => {
      const s = __s();
      s.setSex('f');
      const o = { c: 0, unseen: [], lost: [], off: [] };
      Object.keys(s.INJ)
        .filter((id) => !s.INJ[id].basic && s.INJ[id].sx !== 'm')
        .forEach((id, i) => {
          if (i % n !== a) return;
          for (const m of s.injMeshes(id).slice(-1)) {
            o.c++;
            const k = s.show(m, id);
            if (k < 1) {
              o.unseen.push(id);
              continue;
            }
            document.querySelector('#toast button').onclick();
            const q = s.pins[s.pins.length - 1];
            if (q.inj?.id !== id) o.lost.push(id + '!');
            const C = s.common(q);
            if (![...C.i, ...C.c].includes(id)) o.lost.push(id);
            const e = s.INJ[id].at,
              d = Math.hypot(Math.abs(q.p[0]) - Math.abs(e[0]), q.p[1] - e[1], q.p[2] - e[2]);
            if (d > 0.04) o.off.push(id + ' ' + (d * 1000).toFixed(0));
            s.shut();
          }
        });
      return o;
    },
    [a, n],
  );
  const bad = r.unseen.length + r.lost.length;
  console.log(JSON.stringify(r));
  console.log(!r.c || bad ? 'FAILED' : 'ALL OK');
  await b.close();
})();
