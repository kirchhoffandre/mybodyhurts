/** Opens the test build of the app in a browser. `inside` is code that runs with every name of the app in reach. */
const { chromium } = require('playwright'),
  path = require('path'),
  url = require('url');
const PAGE = url.pathToFileURL(path.join(__dirname, '../dist-test/index.html')).href;

exports.open = async ({ first = false, ...options } = {}, inside = '') => {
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
  // SLOW=300 delays every picture by that many milliseconds, to find tests that only pass on fast machines
  if (process.env.SLOW)
    await p.addInitScript((ms) => {
      const next = requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (f) => setTimeout(() => next(f), ms);
    }, +process.env.SLOW);
  const t = Date.now();
  await p.goto(PAGE);
  await p.waitForSelector('#load', { state: 'hidden', timeout: 120000 });
  console.log('built in', Date.now() - t, 'ms');
  // Buttons in the menus of the top bar, the layer panel and "Your data": open these first, as a person would.
  for (const how of ['click', 'tap']) {
    const act = p[how].bind(p);
    p[how] = async (q, o) => {
      const menu = await p.evaluate((q) => {
        // the tests mean the names as well when they choose a language
        if (/^\[data-l=(en|de)\]$/.test(q)) document.querySelector('[data-n=own]').click();
        let e = document.querySelector(q);
        if (e?.closest('#general, #history')) document.querySelector('#extra').open = true;
        if (e?.tagName === 'SUMMARY') return false;
        const d = e?.closest('.menu, #layers, #data details');
        if (d) d.open = true;
        if (e?.closest('#fine')) document.querySelector('#fine').open = true;
        return !!d?.matches('.menu');
      }, q);
      await act(q, o);
      if (menu) await p.evaluate(() => document.querySelectorAll('.menu[open]').forEach((m) => (m.open = false)));
    };
  }
  // Most tests are about muscles and three languages at once; `first` keeps what a new visitor sees.
  if (!first)
    await p.evaluate(() => {
      document.querySelector('[data-p=pAll]').click();
      document.querySelector('[data-n=all]').click();
    });
  return { b, c, p };
};
