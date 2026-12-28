import { state } from '../state.ts';
import { ui, score } from '../data/texts.js';
import { label } from '../data/names.js';
import { nerveLine } from '../data/nerve-supply.js';
import { connWord, connects } from '../data/links.js';
import { tissue } from '../data/lookup.js';
import { $ } from '../scene/view.js';
import { below } from '../scene/layers.js';
import { lineText } from '../pins/spread.js';
import { askLines, commit, typeList } from '../ui/panel.js';
import { serLine } from '../ui/trend.js';
import { injLine } from '../ui/injuries.js';
import { about, flush } from '../ui/health.js';
import { when } from '../ui/log.js';

export function report() {
  flush();
  commit();
  const pad = (k) => `   ${ui(k)}: `,
    L = [
      ui('report'),
      `${ui('date')}: ${when(Date.now(), { dateStyle: 'long', timeStyle: 'short' })}`,
      `${ui('body')}: ${ui(state.sex)}`,
      `${ui('count')}: ${state.pins.length}`,
      ui('more'),
      '',
      ...about().flatMap(([h, a]) => [`${h}:`, ...a.map((t) => `   - ${t}`), '']),
    ];
  state.pins.forEach((p, i) => {
    L.push(`${i + 1}. ${label(p.id, p.side)}`);
    if (connects(p.id)) L.push(`   ${connWord(p.id)}: ${connects(p.id)}`);
    if (nerveLine(p.id)) L.push(pad('nby') + nerveLine(p.id));
    if (below(p).length)
      L.push(
        pad('beneath') +
          below(p)
            .map((u) => label(...u))
            .join('; '),
      );
    L.push(
      pad('layer') +
        ui(
          { nerve: 'pNerv', vess: 'pVess', tendon: 'pTend', fasc: 'pFasc', caps: 'pJoint' }[tissue(p.id, p.layer)] ||
            p.layer,
        ),
      pad('intensity') + (p.v == null ? ui('pno') : score(p.v)),
      ...(p.ser.length > 1 ? [pad('trend') + serLine(p)] : []),
      pad('type') + (typeList(p) || ui('unspec')),
      ...(p.spread.length ? [pad('sprl') + lineText(p)] : []),
      ...askLines(p.ask).map(([a, b]) => `   ${a} ${b}`),
      ...(p.inj ? [pad('injr') + injLine(p.inj)] : []),
      pad('notes') + (p.notes ? p.notes.replace(/\n/g, '\n     ') : '–'),
      pad('marked') + when(p.at),
      '',
    );
  });
  if (!state.pins.length) L.push(ui('none'), '');
  L.push(ui('self'));
  return L.join('\n');
}
export async function copyReport() {
  const t = $('rep');
  let ok = false;
  try {
    await navigator.clipboard.writeText(t.value);
    ok = true;
  } catch {
    t.focus();
    t.select();
    try {
      ok = document.execCommand('copy');
    } catch {}
  }
  const b = $('copy');
  b.textContent = ui(ok ? 'copied' : 'copyno');
  setTimeout(() => (b.textContent = ui('copy')), ok ? 1800 : 5000);
}
