import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "single" packs everything into one page that opens without a server; "test" also opens the app's inside to the tests.
const folders = { single: 'dist-single', test: 'dist-test' };

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    folders[mode] && viteSingleFile(),
    mode === 'test' && {
      name: 'start-with-test-hook',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replace('src/main.js', 'src/main-test.js') },
    },
  ],
  build: { outDir: folders[mode] ?? 'dist', chunkSizeWarningLimit: 1500 },
}));
