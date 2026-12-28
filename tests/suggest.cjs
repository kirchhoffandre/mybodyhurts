// The suggestion form, the function behind it, and a stand-in for GitHub.
const { chromium } = require('playwright'),
  fs = require('fs'),
  http = require('http'),
  path = require('path');
let bad = 0;
const ok = (c, t, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', t, c ? '' : x);
};
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png' };

(async () => {
  const api = await import('../api/suggest.js');
  const sent = [];
  let github = 201;
  global.fetch = async (url, o) => {
    sent.push({ url, auth: o.headers.authorization, ...JSON.parse(o.body) });
    return new Response(null, { status: github });
  };
  const setUp = (on) => {
    if (on) Object.assign(process.env, { SUGGESTIONS_REPO: 'someone/box', SUGGESTIONS_TOKEN: 'secret' });
    else for (const k of ['SUGGESTIONS_REPO', 'SUGGESTIONS_TOKEN']) delete process.env[k];
  };

  // the function alone
  const post = async (d, origin = 'https://app.example') =>
    (
      await api.POST(
        new Request('https://app.example/api/suggest', {
          method: 'POST',
          headers: { host: 'app.example', ...(origin ? { origin } : {}) },
          body: typeof d === 'string' ? d : JSON.stringify(d),
        }),
      )
    ).status;
  const good = { kind: 'wrong', about: 'Tennis elbow', text: 'The nerve is missing here.', lang: 'de', website: '' };
  setUp(false);
  ok(api.GET().status === 503 && (await post(good)) === 503, 'without settings: closed');
  setUp(true);
  ok(api.GET().status === 204, 'with settings: open');
  ok((await post(good, 'https://other.example')) === 403 && (await post(good, '')) === 403, 'other sites are refused');
  for (const [d, t] of [
    ['{', 'broken'],
    ['null', 'empty'],
    [{ ...good, kind: 'toString' }, 'unknown kind'],
    [{ ...good, text: ' a ' }, 'too short'],
    [{ ...good, text: 'x'.repeat(2001) }, 'too long'],
    [{ ...good, text: ['a', 'b'] }, 'not a text'],
  ])
    ok((await post(d)) === 400, 'refused: ' + t);
  ok((await post('x'.repeat(20001))) === 413, 'refused: huge');
  ok(
    (await post({ ...good, website: 'http://spam' })) === 201 && !sent.length,
    'a program that fills the hidden field reaches nobody',
  );
  ok((await post({ ...good, text: 'Look ```\n@someone ![x](http://y) ````' })) === 201, 'accepted');
  const i = sent.pop();
  ok(
    i.url === 'https://api.github.com/repos/someone/box/issues' && i.auth === 'Bearer secret',
    'goes to the chosen repository',
  );
  ok(/`````text\nLook ```\n@someone[^\n]*````\n`````$/.test(i.body), 'the text cannot break out of its block', i.body);
  ok(/^Mistake: Tennis elbow - Look/.test(i.title) && !/\n/.test(i.title), 'title in one line', i.title);
  github = 401;
  ok((await post(good)) === 502, 'a refusal by GitHub is reported');
  github = 201;
  sent.length = 0;

  // the form in the app
  const server = http.createServer(async (q, r) => {
    if (q.url === '/api/suggest') {
      const body = [];
      for await (const c of q) body.push(c);
      const a = await api[q.method](
        new Request('http://' + q.headers.host + q.url, {
          method: q.method,
          headers: q.headers,
          ...(q.method === 'POST' ? { body: Buffer.concat(body) } : {}),
        }),
      );
      return r.writeHead(a.status).end();
    }
    const f = path.join(__dirname, '../dist', new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'));
    if (!fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }).end(fs.readFileSync(f));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const c = await b.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
  c.setDefaultTimeout(90000);
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 400)));
  const go = async () => {
    await p.goto(`http://127.0.0.1:${server.address().port}/`);
    await p.waitForSelector('#load', { state: 'hidden' });
    await p.waitForTimeout(300);
  };
  setUp(false);
  await go();
  ok(!(await p.isVisible('#suggo')), 'no form where nobody would receive it');
  setUp(true);
  await go();
  await p.tap('#who');
  await p.tap('[data-l=de]');
  await p.tap('#who');
  await p.tap('#suggo');
  ok((await p.innerText('#sugsend')) === 'Senden', 'form opens, in German');
  await p.tap('#sugsend');
  ok((await p.isVisible('#sugerr')) && !sent.length, 'an empty form is not sent');
  await p.fill('#sugtext', 'Die Kniekehle fehlt in der Suche.');
  ok(!(await p.isVisible('#sugerr')), 'the warning goes away while writing');
  await p.screenshot({ path: 'suggest.png' });
  github = 500;
  await p.tap('#sugsend');
  await p.waitForFunction(() => /nicht geklappt/.test(document.querySelector('#sugerr').textContent));
  ok((await p.inputValue('#sugtext')).startsWith('Die Kniekehle'), 'a failure keeps the text');
  github = 201;
  sent.length = 0;
  await p.tap('#sugsend');
  await p.waitForSelector('#dsug', { state: 'hidden' });
  ok(/Danke/.test(await p.innerText('#toast')), 'thanks');
  ok(
    sent.length === 1 && /^Missing: Die Kniekehle/.test(sent[0].title) && /German/.test(sent[0].body),
    'one suggestion arrives',
    JSON.stringify(sent),
  );

  // from an explanation
  await p.tap('#who');
  await p.tap('[data-l=en]');
  await p.tap('#who');
  await p.fill('#find', 'tennis elbow');
  await p.locator('#found button').first().tap();
  await p.waitForTimeout(1200);
  await p.locator('#toast button').tap();
  await p.locator('#injinfo .sugbtn').tap();
  ok(/Tennis elbow/.test(await p.innerText('#sugabout')), 'the topic is filled in');
  await p.fill('#sugtext', 'Please add the source.');
  await p.tap('#sugsend');
  await p.waitForSelector('#dsug', { state: 'hidden' });
  ok(/^Mistake: Tennis elbow/.test(sent[1]?.title), 'and arrives', sent[1]?.title);
  const all = JSON.stringify(sent),
    pin = await p.evaluate(() => JSON.parse(localStorage.getItem('bodyPainMap.v1')).pins[0]);
  ok(pin && !all.includes(pin.key) && !all.includes(String(pin.p[0])), 'nothing about the marked spot is sent');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  await b.close();
  server.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
