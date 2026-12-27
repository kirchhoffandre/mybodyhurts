/* Bone points you can feel or where muscles are fixed: id|Latin|English|German|bone|radius in mm|point|muscles that start here|muscles that end here|other parts here */
export const isMark = (id) => /^lm[A-Z]/.test(id || '');
export const isFasc = (id) => /^(fa|fd|si)[A-Z]/.test(id || ''),
  isInner = (id) => /^(fd|si)[A-Z]/.test(id || '');
export const isCaps = (id) => /^jc[A-Z]/.test(id || ''),
  isCa = (id) => /^ca[A-Z]/.test(id || ''),
  isJoint = (id) => isCaps(id) || isCa(id);
export const isBursa = (id) => /^bu[A-Z]/.test(id || ''),
  isSes = (id) => /^ses[A-Z]/.test(id || '');
export const bare = (id) => String(id).replace(/~$/, ''),
  isTen = (id) => String(id).endsWith('~');
/* The main nerves. id|Latin|English|German|half width@course in mm; the same prefixes as for the ligaments, and s, b, q: that far under the skin seen from the front, the back or the side; l, c: thigh and calf by height and angle; g, t: along a finger or toe */
export const isNerve = (id) => /^nv[A-Z]/.test(id || '');
/* The large blood vessels (va arteries, vv veins). id|Latin|English|German|from|to|von|nach|what it does|Aufgabe|course like the nerves: half width@points; u: only one in the body; left § right where the two sides differ, both written for the left */
export const isVess = (id) => /^v[av][A-Z]/.test(id || ''),
  isVein = (id) => /^vv[A-Z]/.test(id || '');
export const isVeil = (id) => /^(sh|ap)[A-Z]/.test(id || '');
