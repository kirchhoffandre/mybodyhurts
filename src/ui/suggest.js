import { state } from '../state.ts';
import { ui } from '../data/texts.js';
import { $ } from '../scene/view.js';
import { toast } from './panel.js';

const URL_ = './api/suggest';
let offered = false,
  about = '',
  kind = 'missing';

/** The form for corrections and missing things. It appears only where a server takes suggestions (see api/suggest.js). */
export async function offerSuggestions() {
  if (!/^https?:$/.test(location.protocol)) return;
  $('sugkind').append(
    ...['missing', 'wrong', 'idea'].map((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.k = k;
      b.onclick = () => choose(k);
      return b;
    }),
  );
  $('suggo').onclick = () => openForm('', 'missing');
  $('sugx').onclick = () => $('dsug').close();
  $('sugform').onsubmit = send;
  $('sugtext').oninput = () => ($('sugerr').hidden = true);
  try {
    offered = (await fetch(URL_, { cache: 'no-store' })).status === 204;
  } catch {} // no internet: the app works without the form
  $('sugsec').hidden = !offered;
}

/** A small button under an explanation, or nothing where there is no form. */
export function suggestButton(name) {
  if (!offered) return [];
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sugbtn';
  b.textContent = ui('sugwrong');
  b.onclick = () => openForm(name, 'wrong');
  return [b];
}

function choose(k) {
  kind = k;
  for (const b of $('sugkind').children) {
    b.textContent = ui('sug_' + b.dataset.k);
    b.setAttribute('aria-pressed', b.dataset.k === k);
  }
}
function openForm(name, k) {
  about = name;
  choose(k);
  $('sugabout').textContent = name;
  $('sugabout').hidden = !name;
  $('sugerr').hidden = true;
  $('dsug').showModal();
  $('sugtext').focus();
}
async function send(e) {
  e.preventDefault();
  const text = $('sugtext').value.trim();
  $('sugerr').hidden = text.length >= 5;
  if (text.length < 5) return void ($('sugerr').textContent = ui('sugshort'));
  $('sugsend').disabled = true;
  let ok = false;
  try {
    const r = await fetch(URL_, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind, about, text, lang: state.lang === 'de' ? 'de' : 'en', website: $('sugweb').value }),
    });
    ok = r.status === 201;
  } catch {}
  $('sugsend').disabled = false;
  if (!ok) {
    $('sugerr').textContent = ui('sugfail'); // the text stays in the form
    $('sugerr').hidden = false;
    return;
  }
  $('sugtext').value = '';
  $('dsug').close();
  toast(ui('sugok'));
}
