import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "single" packs everything into one page that opens without a server; "test" also opens the app's inside to the tests.
const folders = { single: 'dist-single', test: 'dist-test' };

/** Writes sw.js with the list of all built files. Its version changes whenever any of them does. */
const serviceWorker = () => ({
  name: 'service-worker',
  apply: 'build',
  closeBundle() {
    const files = readdirSync('dist', { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && f.name !== 'sw.js')
      .map((f) => path.relative('dist', path.join(f.parentPath, f.name)).split(path.sep).join('/'))
      .sort();
    const code = readFileSync('src/service-worker.js', 'utf8'),
      hash = createHash('sha256').update(code);
    for (const f of files) hash.update(f).update(readFileSync(path.join('dist', f)));
    const list = files.map((f) => (f === 'index.html' ? './' : './' + f));
    writeFileSync(
      'dist/sw.js',
      code.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace("'__FILES__'", JSON.stringify(list)),
    );
  },
});

export default defineConfig(({ mode }) => ({
  base: './',
  publicDir: folders[mode] ? false : 'public',
  plugins: [
    folders[mode] ? viteSingleFile() : serviceWorker(),
    folders[mode] && {
      name: 'one-page',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/<!-- web -->.*?<!-- \/web -->\n/s, '') },
    },
    mode === 'test' && {
      name: 'start-with-test-hook',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replace('src/main.js', 'src/main-test.js') },
    },
  ],
  build: { outDir: folders[mode] ?? 'dist', chunkSizeWarningLimit: 1500 },
}));
