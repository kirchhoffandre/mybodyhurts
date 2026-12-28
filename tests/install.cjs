// The app as it is on the web: can it be installed, does it open without internet, does it update itself and keep the spots?
const { chromium } = require('playwright'),
  fs = require('fs'),
  http = require('http'),
  path = require('path');
let bad = 0;
const ok = (c, t, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'FAIL', t, c ? '' : x);
};
const TYPES = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  png: 'image/png',
  woff2: 'font/woff2',
  webmanifest: 'application/manifest+json',
};

(async () => {
  // served from a folder below the address, which also covers running at the top
  const site = path.join(process.cwd(), 'site');
  fs.rmSync(site, { recursive: true, force: true });
  fs.cpSync(path.join(__dirname, '../dist'), site, { recursive: true });
  let asked = 0;
  const server = http.createServer((q, r) => {
    asked++;
    const f = path.join(site, new URL(q.url, 'http://x').pathname.replace('/app/', '/').replace(/\/$/, '/index.html'));
    if (!q.url.startsWith('/app/') || !fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] }).end(fs.readFileSync(f));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const url = `http://127.0.0.1:${server.address().port}/app/`;

  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const c = await b.newContext({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
    userAgent:
      'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
  });
  c.setDefaultTimeout(90000);
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 400)));
  const ready = () => p.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  await p.goto(url);
  await ready();
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller);

  const cdp = await c.newCDPSession(p);
  const problems = (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(
    (e) => e.errorId !== 'in-incognito', // the test browser has no permanent profile
  );
  ok(!problems.length, 'the browser finds nothing against installing', JSON.stringify(problems));
  const { errors } = await cdp.send('Page.getAppManifest');
  ok(!errors.length, 'manifest without errors', JSON.stringify(errors));

  await p.evaluate(() =>
    dispatchEvent(
      Object.assign(new Event('beforeinstallprompt'), {
        prompt() {
          window.asked = 1;
        },
      }),
    ),
  );
  await p.click('#who');
  await p.click('[data-l=de]');
  await p.click('#who');
  ok((await p.innerText('#instgo')) === 'Installieren', 'install button appears, in German');
  ok(!(await p.isVisible('#instios')), 'no iPhone hint on other phones');
  await p.screenshot({ path: 'install.png' });
  await p.tap('#instgo');
  ok((await p.evaluate(() => window.asked)) === 1, 'the button opens the question of the browser');
  ok(!(await p.isVisible('#instsec')), 'and then goes away');

  await p.evaluate(() => scrollTo(0, 0));
  const v = await p.locator('#view canvas').boundingBox();
  await p.touchscreen.tap(v.x + v.width / 2, v.y + v.height * 0.4);
  await p.waitForTimeout(500);
  const spots = await p.locator('#log li').count();
  ok(spots === 1, 'a spot is marked', spots);

  // really without a server: the network is off and nothing answers
  await c.setOffline(true);
  const before = asked;
  await p.reload();
  await ready();
  ok(asked === before, 'opens without internet');
  ok((await p.locator('#log li').count()) === 1, 'the spot is still there without internet');
  ok(
    await p.evaluate(() => [...document.fonts].some((f) => /Atkinson/.test(f.family) && f.status === 'loaded')),
    'its typeface as well',
  );
  await c.setOffline(false);

  // a new version on the server
  const sw = path.join(site, 'sw.js'),
    page = path.join(site, 'index.html');
  fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<html lang="en"', '<html data-new="1" lang="en"'));
  fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/'[0-9a-f]{12}'/, "'0000newer000'"));
  await p.evaluate(() => caches.open('someone-elses'));
  await p.reload();
  await ready();
  await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
  await p.evaluate(async () => {
    const old = async () =>
      (await caches.keys()).some((k) => k.startsWith('mybodyhurts-') && !k.endsWith('0000newer000'));
    for (let i = 0; i < 100 && (await old()); i++) await new Promise((done) => setTimeout(done, 100));
  });
  await p.reload();
  await ready();
  ok(await p.evaluate(() => document.documentElement.dataset.new === '1'), 'the new version arrives by itself');
  ok((await p.locator('#log li').count()) === 1, 'the spot survives the update');
  ok(await p.evaluate(() => caches.has('someone-elses')), 'copies of other pages are left alone');

  const i = await b.newContext({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
  });
  const q = await i.newPage();
  await q.goto(url);
  await q.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  ok(await q.isVisible('#instios'), 'iPhone: the way through the share menu is explained');
  ok(!(await q.isVisible('#instgo')), 'iPhone: no button that would do nothing');
  await q.locator('#instsec').screenshot({ path: 'install-iphone.png' });

  const d = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await d.goto(url);
  await d.waitForSelector('#load', { state: 'hidden', timeout: 60000 });
  await d.evaluate(() => dispatchEvent(new Event('beforeinstallprompt')));
  ok(!(await d.isVisible('#instsec')), 'computer: installing is not offered');
  const dcdp = await d.context().newCDPSession(d);
  const { url: manifest } = await dcdp.send('Page.getAppManifest');
  ok(!manifest, 'computer: the browser finds no app to install', manifest);
  ok(await d.evaluate(() => navigator.serviceWorker.ready.then(() => true)), 'computer: still works without internet');
  await b.close();
  server.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
