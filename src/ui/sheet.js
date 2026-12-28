import { $ } from '../scene/view.js';

/** Small screens: the layer panel opens as a sheet exactly over the side column. */
export const SHEET = matchMedia('(max-width:1199px),(max-aspect-ratio:5/4),(max-height:560px)');
/** Phones: the body stands above the form. */
export const PHONE = matchMedia('(max-width:820px) and (min-height:561px),(max-width:599px)');
export function sheet() {
  const a = document.querySelector('aside'),
    l = $('layers'),
    q = a.getBoundingClientRect();
  for (const [k, v] of [
    ['--sl', q.left],
    ['--st', q.top],
    ['--sw', q.width],
    ['--sh', q.height],
  ]) {
    l.style.setProperty(k, v + 'px');
    $('tracebar').style.setProperty(k, v + 'px');
  }
  // Messages never cover the form. On small screens they stand over the bar, where they hide nothing of the body.
  const v = $('view').getBoundingClientRect(),
    d = $('deep').getBoundingClientRect();
  $('toast').style.setProperty('--tx', v.left + v.width / 2 + 'px');
  $('toast').style.setProperty('--ty', innerHeight - (SHEET.matches ? v.bottom : d.top) + 8 + 'px');
  $('toast').style.setProperty('--tw', v.width - 16 + 'px');
  a.inert = SHEET.matches && l.open;
}
/** Close the menus of the top bar; true if one was open. */
export function closeMenus(but) {
  let was = false;
  for (const m of document.querySelectorAll('.menu[open]'))
    if (m !== but) {
      m.open = false;
      was = true;
    }
  return was;
}
export function closeSheet() {
  if (SHEET.matches && $('layers').open) {
    $('layers').open = false;
    sheet();
  }
}
