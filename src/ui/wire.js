import * as THREE from 'three';
import { state } from '../state.ts';
import { TYPES, ui } from '../data/texts.js';
import { toBody, toBodyN } from '../geometry/figure.js';
import { op } from '../scene/structs.js';
import { $, camera, controls, reduced, renderer, view } from '../scene/view.js';
import { DEPTHS, HOME, PRESET, applyOpacity, depthOf, peel, setDepth, setOps, setPeel } from '../scene/layers.js';
import { fit } from '../scene/build.js';
import { setSex } from '../scene/figure.js';
import { CUTR, CUTV, cut, cutCam, cutOff, cutSet, cutShow, kept } from '../scene/cut.js';
import { CAMS, cam, climb, glide, stay, zoom } from '../scene/camera.js';
import { HK, cleanHist } from '../pins/clean.js';
import { objs, persist } from '../pins/store.js';
import { addSpread, near, setSpread, setTracing, tracing, unmount } from '../pins/spread.js';
import { pick, pickPin, setHover } from '../scene/picking.js';
import { drop, moveTo, moving, setMoving } from '../pins/place.js';
import { browse, dropOffer, markShown } from '../scene/show.js';
import { findUI } from './find.js';
import { askCount, closeEntry, commit, draft, entryUI, open, remove, setTrail, shut, toList, toast } from './panel.js';
import { firstTap, saveToday } from './trend.js';
import { injUI } from './injuries.js';
import { addGen, addHist, flush, genUI, histUI } from './health.js';
import { logUI, refresh, setLang } from './log.js';
import { copyReport, report } from '../report/text.js';
import { compose } from '../report/image.js';
import { openPdf, pdfRun, savePdf, sharePdf, shutPdf } from '../report/pdf.js';
import { download, readFile, saveFile, takeIn } from './files.js';
import { SHEET, closeMenus, sheet } from './sheet.js';

let down = null,
  touches = 0;
function preset(k) {
  if (k === 'pLine') return setTrail(state.lastTrail);
  state.solo = null;
  state.tendV = k === 'pTend';
  state.nervV = k === 'pNerv';
  state.fascV = k === 'pFasc';
  state.jointV = k === 'pJoint';
  state.vessV = k === 'pVess';
  setHover(null);
  setOps(PRESET[k]);
  applyOpacity();
  persist();
}
/** Everything as it looks when the app is opened for the first time. Marked spots, body and language stay. */
function resetView() {
  shut();
  dropOffer();
  cutOff();
  setHover(null);
  setDepth(0);
  persist();
  $('find').value = '';
  findUI();
  if (!$('list').hidden) browse(false);
  cam('reset');
  toast(ui('rstok'));
}
export function wire() {
  $('types').append(
    ...Object.keys(TYPES).map((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.k = k;
      b.onclick = () => {
        draft.types = draft.types.includes(k) ? draft.types.filter((t) => t !== k) : [...draft.types, k];
        entryUI();
      };
      return b;
    }),
  );
  for (const [h, L] of [
    ['prw', ['pAll', 'pSkin', 'pMuscle', 'pBone', 'pXray']],
    ['prs', ['pLig', 'pTend', 'pNerv', 'pVess', 'pFasc', 'pJoint', 'pLine']],
  ]) {
    const t = document.createElement('div'),
      g = document.createElement('div');
    t.className = 'f';
    t.id = h;
    t.dataset.t = h;
    g.className = 'pre';
    g.setAttribute('role', 'group');
    g.setAttribute('aria-labelledby', h);
    g.append(
      ...L.map((k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.p = b.dataset.t = k;
        b.onclick = () => preset(k);
        return b;
      }),
    );
    $('presets').append(t, g);
  }
  $('cutax').append(
    ...['z', 'x', 'y'].map((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.x = k;
      b.dataset.t = CUTV[k][0];
      b.onclick = () => cutSet(k);
      return b;
    }),
  );
  $('cutpos').oninput = (e) => {
    const [a, b] = CUTR[cut.ax],
      v = a + ((b - a) * e.target.value) / 1000,
      d = v - cut.pos[cut.ax];
    cut.pos[cut.ax] = v;
    setHover(null);
    if (cut.ax === 'y') {
      state.move = null;
      controls.target.y += d;
      camera.position.y += d;
    }
    cancelAnimationFrame(state.cutLater);
    state.cutLater = requestAnimationFrame(() => cutShow(true));
  };
  $('cutpos').onchange = () => {
    cancelAnimationFrame(state.cutLater);
    cutShow();
  };
  $('cutflip').onclick = () => {
    cut.flip = !cut.flip;
    setHover(null);
    cutShow();
    cutCam();
  };
  $('cams').append(
    ...Object.keys(CAMS).map((k) => {
      const b = document.createElement('button');
      b.dataset.t = k;
      b.onclick = () => cam(k);
      return b;
    }),
  );
  let sliding = 0;
  const depth = (v) => {
    cancelAnimationFrame(sliding);
    setHover(null);
    setDepth(v);
  };
  $('depth').oninput = (e) => depth(e.target.value / 100);
  $('depth').onchange = (e) => {
    const v = e.target.value / 100,
      n = Math.round(v);
    depth(Math.abs(v - n) <= 0.15 ? n : v);
    persist();
  };
  $('stops').append(
    ...DEPTHS.map((k, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.t = k;
      b.style.setProperty('--i', i);
      b.onclick = () => {
        const a = depthOf(),
          t0 = performance.now(),
          ms = reduced ? 1 : 260 * Math.sqrt(Math.abs(i - a)) + 1,
          go = (now) => {
            const q = Math.min(1, Math.max(0, now - t0) / ms);
            depth(q < 1 ? a + (i - a) * q * (2 - q) : i);
            if (q < 1) sliding = requestAnimationFrame(go);
            else persist();
          };
        cancelAnimationFrame(sliding);
        go(reduced ? Infinity : t0);
      };
      return b;
    }),
  );
  const peelTo = (v) => {
    const was = peel;
    state.solo = null;
    state.trail = '';
    setPeel(v);
    if (op.skin > 60) op.skin = 30; // solid skin would hide it all
    if (v > 0 && (!was || was === 3) && op.bone < 40) {
      state.boneWas = op.bone;
      op.bone = 100;
    } else if (!v && state.boneWas != null) {
      if (op.bone === 100) op.bone = state.boneWas;
      state.boneWas = null;
    }
    setHover(null);
    applyOpacity();
  };
  $('o-muscle').oninput = (e) => peelTo(e.target.value / 100);
  $('o-muscle').onchange = (e) => {
    const v = e.target.value / 100,
      n = Math.round(v);
    peelTo(Math.abs(v - n) <= 0.15 ? n : v);
    persist();
  };
  for (const k of ['skin', 'bone', 'lig']) {
    $('o-' + k).oninput = (e) => {
      state.solo = null;
      state.trail = '';
      op[k] = +e.target.value;
      applyOpacity();
    };
    $('o-' + k).onchange = persist;
  }
  for (const b of $('sex').children)
    b.onclick = () => {
      if (b.dataset.s === state.sex) return;
      for (const c of $('sex').children) c.setAttribute('aria-pressed', c === b);
      $('load').hidden = false;
      setTimeout(() => {
        setSex(b.dataset.s);
        $('load').hidden = true;
      }, 40);
    };
  for (const b of $('lang').children)
    b.onclick = () => {
      setLang(b.dataset.l);
      persist();
    };
  for (const b of $('namesin').children)
    b.onclick = () => {
      setLang(state.lang, b.dataset.n);
      persist();
    };
  $('zin').onclick = () => zoom(0.6);
  $('zout').onclick = () => zoom(1 / 0.6);
  $('zup').onclick = () => climb(1);
  $('zdown').onclick = () => climb(-1);
  const el = renderer.domElement;
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) state.queued = e;
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
      down.moved = true;
      stay();
    }
  });
  el.addEventListener('wheel', stay, { passive: true });
  // The form may take the place of the body under the finger: without this, the same tap would also press what appears there.
  el.addEventListener('touchend', (e) => e.cancelable && e.preventDefault(), { passive: false });
  el.addEventListener('pointerleave', () => {
    state.queued = null;
    setHover(null);
    $('hover').hidden = true;
  });
  el.addEventListener('pointerdown', (e) => {
    touches++;
    state.move = null;
    state.queued = null;
    $('hover').hidden = true;
    down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: closeMenus() || e.button !== 0 || touches > 1 };
  });
  addEventListener('pointercancel', () => {
    touches = 0;
    down = null;
  });
  addEventListener('pointerup', (e) => {
    touches = Math.max(0, touches - 1);
    const d = down;
    if (touches) return;
    down = null;
    if (
      !d ||
      d.moved ||
      e.target !== el ||
      performance.now() - d.t > 700 ||
      Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6
    )
      return;
    const p = moving || tracing ? null : pickPin(e);
    if (p) return open(p);
    const h = pick(e) || (tracing ? near(e) : null);
    if (h) tracing && state.sel ? addSpread(h) : moving && state.sel ? moveTo(h) : drop(h);
  });
  $('sprgo').onclick = () => setTracing(!tracing);
  $('traced').onclick = () => setTracing(false);
  $('traceu').onclick = () => setSpread(state.sel.spread.slice(0, -1));
  $('sprx').onclick = () => {
    const p = state.sel,
      old = p.spread;
    setTracing(false);
    setSpread([]);
    toast(ui('sprx'), () => {
      p.spread = old;
      persist();
      refresh();
    });
  };
  $('int').oninput = (e) => {
    draft.v = +e.target.value;
    refresh();
  };
  firstTap($('int'), () => {
    draft.v = null;
    refresh();
  });
  $('since').oninput = (e) => {
    draft.ask.since = e.target.value;
    const n = askCount(draft.ask);
    $('askh').textContent = ui('ask') + (n ? ` · ${n}/5` : '');
  };
  $('daysave').onclick = saveToday;
  $('bsave').onclick = saveFile;
  $('bload').onclick = () => $('bfile').click();
  $('bfile').onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) readFile(f);
  };
  $('ladd').onclick = () => takeIn(true);
  $('lrep').onclick = () => takeIn(false);
  $('lno').onclick = () => $('dload').close();
  $('notes').oninput = (e) => (draft.notes = e.target.value);
  $('injfind').oninput = injUI;
  const own = () => {
    const v = $('genown').value.trim();
    if (!v) return;
    $('genown').value = '';
    addGen({ own: v });
  };
  $('genadd').onclick = own;
  for (const k of HK) {
    $('add_' + k).onclick = () => {
      addHist(k);
      $('a_' + k).focus();
    };
    for (const c of ['a_', 'b_'])
      $(c + k).onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addHist(k);
          $('a_' + k).focus();
        }
      };
  }
  $('genown').onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      own();
    }
  };
  $('injfind').onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      ($('injfound').querySelector('.add') || $('injfound').querySelector('button'))?.click();
    }
  };
  $('injx').onclick = () => {
    draft.inj = null;
    injUI();
    logUI();
  };
  $('injdate').oninput = (e) => {
    if (draft.inj) draft.inj.date = e.target.value;
  };
  $('injhow').oninput = (e) => {
    if (draft.inj) draft.inj.how = e.target.value;
  };
  $('entry').onsubmit = (e) => {
    e.preventDefault();
    const p = state.sel;
    shut();
    toList(p);
    toast(ui('saved'));
  };
  $('close').onclick = closeEntry;
  $('move').onclick = () => setMoving(!moving);
  $('find').oninput = findUI;
  $('find').onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault(); // the focus moves to "Mark it", which this key press must not reach
    $('found').querySelector('button')?.click();
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && moving) setMoving(false);
    if (e.key === 'Escape' && tracing) setTracing(false);
  });
  $('solo').onclick = () => {
    cutOff();
    if (state.trail) setOps(PRESET.pAll);
    state.solo = null;
    setHover(null);
    applyOpacity();
  };
  $('all').onclick = () => browse($('list').hidden);
  $('del').onclick = () => {
    if (!state.sel) return;
    remove(state.sel);
    toList();
  };
  $('markit').onclick = markShown;
  $('shownx').onclick = () => {
    dropOffer();
    document.querySelector('aside').focus({ preventScroll: true });
  };
  const go = (e) => {
    const li = e.target.closest('li');
    if (!li || (e.type === 'keydown' && !['Enter', ' '].includes(e.key))) return;
    e.preventDefault();
    const p = state.pins.find((q) => q.key === li.dataset.key);
    if (!p) return;
    if (!kept(new THREE.Vector3(...toBody(p.p, p.layer)))) cutOff();
    open(p);
    if (e.type === 'keydown') $('int').focus();
    glide(new THREE.Vector3(...toBody(p.p, p.layer)), toBodyN(p.p, p.n, p.layer), camera.aspect < 0.8 ? 1.15 : 0.95);
  };
  $('log').onclick = go;
  $('log').onkeydown = go;
  for (const m of document.querySelectorAll('.menu')) {
    m.ontoggle = () => m.open && closeMenus(m);
    m.onkeydown = (e) => {
      if (e.key !== 'Escape' || !m.open) return;
      m.open = false;
      m.querySelector('summary').focus();
    };
    for (const b of m.querySelectorAll('.drop > button')) b.addEventListener('click', () => closeMenus());
  }
  // the 3D view closes them itself, so that this tap marks no spot
  document.addEventListener('pointerdown', (e) => {
    if (e.target !== el && !e.target.closest('.menu')) closeMenus();
  });
  $('rst').onclick = () => $('drst').showModal();
  $('rstno').onclick = () => $('drst').close();
  $('rstview').onclick = () => {
    $('drst').close();
    resetView();
  };
  $('rstall').onclick = () => {
    $('drst').close();
    $('dwipe').showModal();
  };
  $('wipe').onclick = () => $('dwipe').showModal();
  $('wipeno').onclick = () => $('dwipe').close();
  $('wipeyes').onclick = () => {
    $('dwipe').close();
    shut();
    const old = { pins: state.pins, gen: state.gen, hist: state.hist },
      put = (d) => {
        shut(false);
        objs.forEach(unmount);
        objs.clear();
        state.tod = {};
        ({ pins: state.pins, gen: state.gen, hist: state.hist } = d);
        persist();
        genUI();
        histUI();
        refresh();
      };
    for (const k of HK) $('a_' + k).value = $('b_' + k).value = '';
    dropOffer();
    put({ pins: [], gen: [], hist: cleanHist() });
    cutOff();
    setHover(null);
    setDepth(0);
    persist();
    document.querySelector('#cams [data-t=reset]').click();
    toast(ui('wiped'), () => put(old));
  };
  $('clear').onclick = () => $('dclear').showModal();
  $('clearno').onclick = () => $('dclear').close();
  $('clearyes').onclick = () => {
    $('dclear').close();
    setTracing(false);
    commit();
    const old = state.pins;
    state.pins = [];
    state.sel = null;
    persist();
    refresh();
    toast(ui('cleared'), () => {
      state.pins = [...old, ...state.pins];
      persist();
      refresh();
    });
  };
  $('txt').onclick = () => {
    $('rep').value = report();
    refresh();
    $('dtxt').showModal();
  };
  $('txtx').onclick = () => $('dtxt').close();
  $('copy').onclick = copyReport;
  $('pdf').onclick = openPdf;
  $('psave').onclick = savePdf;
  $('pshare').onclick = sharePdf;
  $('pdfx').onclick = () => $('dpdf').close();
  $('dpdf').addEventListener('close', shutPdf);
  for (const i of ['pname', 'pborn'])
    $(i).oninput = () => {
      clearTimeout(state.pdfWait);
      state.pdfWait = setTimeout(pdfRun, 350);
    };
  $('png').onclick = () => {
    flush();
    compose().toBlob((b) => {
      if (state.shotUrl) URL.revokeObjectURL(state.shotUrl);
      state.shotUrl = URL.createObjectURL(b);
      $('shot').src = state.shotUrl;
      $('shot').alt = ui('pngt');
      $('dpng').showModal();
      download();
    });
  };
  $('dl').onclick = download;
  $('pngx').onclick = () => $('dpng').close();
  let held = null;
  const range = (e) => (e.target.type === 'range' ? e.target : null);
  document.addEventListener(
    'pointerdown',
    (e) => {
      const t = range(e);
      held = t && e.pointerType !== 'mouse' ? { t, v: t.value, blank: t.classList.contains('blank') } : null;
    },
    true,
  );
  document.addEventListener(
    'pointercancel',
    () => {
      if (!held) return;
      const { t, v, blank } = held;
      held = null;
      const back = () => {
        if (blank) {
          t.value = v;
          return t.dispatchEvent(new Event('blank'));
        }
        if (t.value === v) return;
        t.value = v;
        t.dispatchEvent(new Event('input', { bubbles: true }));
        t.dispatchEvent(new Event('change', { bubbles: true }));
      };
      back();
      setTimeout(back, 0);
    },
    true,
  );
  document.addEventListener('pointerup', () => (held = null), true);
  addEventListener('pagehide', commit);
  document.addEventListener('visibilitychange', () => document.hidden && commit());
  SHEET.onchange = () => {
    $('layers').open = false;
    sheet();
  };
  $('layers').ontoggle = sheet;
  $('fine').ontoggle = () => $('fine').open && $('fine').scrollIntoView({ block: 'nearest' });
  new ResizeObserver(sheet).observe(document.querySelector('aside'));
  addEventListener('resize', sheet);
  $('layers').onkeydown = (e) => {
    if (e.key === 'Escape' && SHEET.matches && $('layers').open) {
      $('layers').open = false;
      $('layers').querySelector('summary').focus();
    }
  };
  new ResizeObserver(() => {
    const d = HOME[2];
    fit();
    if (d && !state.move) {
      const o = camera.position.clone().sub(controls.target);
      if (Math.abs(o.length() - d) < 0.02) {
        controls.target.y = HOME[1];
        camera.position.copy(controls.target).add(o.setLength(HOME[2]));
      }
    }
  }).observe(view);
}
