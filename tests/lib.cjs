/** Opens the test build of the app in a browser. `inside` is code that runs with every name of the app in reach. */
const { chromium } = require('playwright'),
  path = require('path'),
  url = require('url');
const PAGE = url.pathToFileURL(path.join(__dirname, '../dist-test/index.html')).href;

exports.open = async (options = {}, inside = '') => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const c = await b.newContext({ viewport: { width: 1280, height: 860 }, acceptDownloads: true, ...options });
  c.setDefaultTimeout(90000); // machines without a graphics card need long for a picture
  const p = await c.newPage();
  p.on('console', (m) => /GPU stall/.test(m.text()) || console.log('LOG', m.type(), m.text().slice(0, 400)));
  p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 600)));
  await p.addInitScript((code) => {
    let app;
    Object.defineProperty(window, 'app', {
      get: () => app,
      set(v) {
        app = v;
        new Function('app', `with(app){${code}}`)(v);
      },
    });
  }, inside);
  const t = Date.now();
  await p.goto(PAGE);
  await p.waitForSelector('#load', { state: 'hidden', timeout: 120000 });
  console.log('built in', Date.now() - t, 'ms');
  return { b, c, p };
};
