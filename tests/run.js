/** Builds the app and runs all tests, a few at a time. `npm test pdf phone` runs only tests with these words in the name. */
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';

const HERE = import.meta.dirname,
  OUT = path.join(HERE, 'out');
const TESTS = `attachments
structures
links m
links f
bone-points m 0
bone-points f 1
fascia m
fascia f 320
chains m
chains f 320
joints m
joints f 320
cuts m
cuts f 320 568
vessels m
vessels f 320
muscle-nerves m
muscle-nerves f
nerves
tendon-sheaths
ligament-basics m
ligament-basics f
tendons-and-reset
pins
pins-more
find-and-ligaments
conditions
condition-spots 0 4
condition-spots 1 4
condition-spots 2 4
condition-spots 3 4
condition-spots-female 0 4
condition-spots-female 1 4
condition-spots-female 2 4
condition-spots-female 3 4
condition-texts
female-conditions
general-conditions
medicines
ligament-view click
layer-views
body-switch m
body-switch f
backup-and-tracking
pdf typ de
pdf-more
spread
spread-on-phone
spread-on-screen-sizes 844 390
phone 390 664
phone-female 320 568
phone-peeling 390 664 f
phone-explanations 390 664
image-with-cut
install`.split('\n');

mkdirSync(path.join(OUT, 'pdfs'), { recursive: true });
for (const mode of ['test', 'production'])
  execSync(`npx vite build --mode ${mode} --logLevel warn`, { cwd: path.join(HERE, '..'), stdio: 'inherit' });

const words = process.argv.slice(2),
  todo = TESTS.filter((t) => !words.length || words.some((w) => t.includes(w))),
  failed = [];
let missing = todo.length ? 0 : 1;

const run = (test) =>
  new Promise((done) => {
    const [name, ...args] = test.split(' '),
      t = Date.now();
    let log = '';
    const child = spawn('node', [path.join(HERE, name + '.cjs'), ...args], { cwd: OUT, timeout: 240000 });
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    child.on('close', (code) => {
      writeFileSync(path.join(OUT, test.replaceAll(' ', '_') + '.log'), log);
      // Every test ends by saying "ALL OK"; a test that stops half-way must not count as passed.
      const ok = code === 0 && /^ALL OK/m.test(log) && !/^(FAIL|ERR)/m.test(log);
      if (!ok) failed.push(test);
      console.log(ok ? 'ok  ' : 'FAIL', test, Math.round((Date.now() - t) / 1000) + ' s');
      if (!ok)
        console.log(
          log
            .split('\n')
            .filter((l) => /FAIL|ERR|Error/.test(l))
            .slice(0, 8)
            .join('\n'),
        );
      done();
    });
  });

const worker = async () => {
  while (todo.length) await run(todo.shift());
};
await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism())) }, worker));
if (missing) console.log('No test has that name.');
console.log(failed.length ? `${failed.length} FAILED: ${failed.join(', ')}` : missing ? '' : 'ALL OK');
process.exitCode = failed.length || missing ? 1 : 0;
