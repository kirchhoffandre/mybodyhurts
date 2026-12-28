import { $ } from '../scene/view.js';
import { toast } from './panel.js';
import { ui } from '../data/texts.js';

/** Installing the app and opening it without internet. Only for the build that runs on a web server. */
export function offerInstall() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register('./sw.js').catch(() => {}); // without it the app still runs, only not offline
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    navigator.storage?.persist?.(); // asks the browser not to clear the marked spots when space runs low
    return;
  }
  // iPhones and iPads have no install question, only the share menu. New iPads call themselves Macs.
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (!apple && !/Android/.test(navigator.userAgent)) {
    // only phones and tablets: without the manifest, browsers on computers see an ordinary page, not an app
    document.querySelector('link[rel=manifest]')?.remove();
    return;
  }
  $('instios').hidden = !apple;
  $('instsec').hidden = !apple;
  let ask = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ask = e;
    $('instsec').hidden = $('instgo').hidden = false;
  });
  $('instgo').onclick = async () => {
    const e = ask;
    ask = null;
    $('instsec').hidden = $('instgo').hidden = true; // the question can be asked only once
    await e?.prompt();
  };
  addEventListener('appinstalled', () => {
    $('instsec').hidden = true;
    toast(ui('instok'));
  });
}
