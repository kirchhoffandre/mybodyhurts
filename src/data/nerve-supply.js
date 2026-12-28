import { nameLang, state } from '../state.ts';
import { bare } from './kinds.js';
import { DICT } from './terms.js';
import { ui } from './texts.js';
import { LI } from './names.js';

/* Tendon sheaths and the tendon sheets of the belly. They would cover what lies under them, so they are see-through and only shown in the tendon view: id|Latin|English|German */
/* Which nerve makes which muscle move. Nerves that are not in the model have ids with nx: id|Latin|English|German */
export const NX = Object.fromEntries(
  `nxOcu|Nervus oculomotorius|Oculomotor nerve (3rd cranial nerve)|Augenbewegungsnerv (3. Hirnnerv)
nxTroch|Nervus trochlearis|Trochlear nerve (4th cranial nerve)|Augenrollnerv (4. Hirnnerv)
nxAbd|Nervus abducens|Abducens nerve (6th cranial nerve)|Augenabziehnerv (6. Hirnnerv)
nxGlos|Nervus glossopharyngeus|Glossopharyngeal nerve (9th cranial nerve)|Zungen-Rachen-Nerv (9. Hirnnerv)
nxAcc|Nervus accessorius|Accessory nerve (11th cranial nerve)|Nervus accessorius (11. Hirnnerv)
nxHypo|Nervus hypoglossus|Hypoglossal nerve (12th cranial nerve)|Unterzungennerv (12. Hirnnerv)
nxAnsa|Ansa cervicalis|Ansa cervicalis (nerve loop of the neck)|Ansa cervicalis (Nervenschlinge am Hals)
nxCerv|Rami anteriores nervorum cervicalium|Front branches of the neck nerves|Vordere Äste der Halsnerven
nxSubocc|Nervus suboccipitalis|Suboccipital nerve|Nervus suboccipitalis
nxDors|Rami posteriores nervorum spinalium|Back branches of the spinal nerves|Hintere Äste der Rückenmarksnerven
nxDScap|Nervus dorsalis scapulae|Dorsal scapular nerve|Hinterer Schulterblattnerv
nxSubcl|Nervus subclavius|Nerve to subclavius|Nervus subclavius
nxPect|Nervi pectorales|Pectoral nerves|Brustmuskelnerven
nxSubsc|Nervi subscapulares|Subscapular nerves|Unterschulterblattnerven
nxThDor|Nervus thoracodorsalis|Thoracodorsal nerve|Nervus thoracodorsalis
nxLumb|Rami musculares plexus lumbalis|Muscle branches of the lumbar plexus|Muskeläste des Lendengeflechts
nxIlioH|Nervus iliohypogastricus|Iliohypogastric nerve|Nervus iliohypogastricus
nxGenF|Nervus genitofemoralis|Genitofemoral nerve|Nervus genitofemoralis
nxGluS|Nervus gluteus superior|Superior gluteal nerve|Oberer Gesäßnerv
nxGluI|Nervus gluteus inferior|Inferior gluteal nerve|Unterer Gesäßnerv
nxPiri|Nervus musculi piriformis|Nerve to piriformis|Nerv des Piriformis
nxObtI|Nervus musculi obturatorii interni|Nerve to obturator internus|Nerv des inneren Hüftlochmuskels
nxQuadF|Nervus musculi quadrati femoris|Nerve to quadratus femoris|Nerv des viereckigen Schenkelmuskels
nxLev|Nervus musculi levatoris ani|Nerve to levator ani|Nerv des Beckenbodenhebers`
    .split('\n')
    .map((l) => {
      const [id, ...n] = l.split('|');
      return [id, n];
    }),
);
/* nerves|usual spinal cord segments|muscles. The segments differ a little between people and between books. */
export const NERVE = {},
  SUPPLIED = {};
for (const l of `nvFac||frontalis occipitalis temporopar procerus nasalis levLabiiNasi levLabii zygomaticus zygoMinor risorius depAngOris depLabii mentalis auricAnt auricSup auricPost platysma corrugator depSupercilii levAngOris buccinator depSepti orbOculi orbOris stylohyoid stapedius
nvTrig||temporalis masseter latPterygoid medPterygoid tensTymp tensorVeli mylohyoid
nvTrig nvFac||digastric
nxOcu||rectSup rectInf rectMed oblInf levPalp
nxTroch||oblSup
nxAbd||rectLat
nxHypo||genioglossus hyoglossus styloglossus tongueIntr
nxGlos||stylophar
nvVag||palatoglossus levatorVeli palatophar uvulae constrSup constrMed constrInf salpingophar cricothyroid cricoarPost cricoarLat arytenoid thyroaryt vocalis
nxAcc nxCerv|C2–C3|scm
nxAcc nxCerv|C3–C4|trapezius
nxAnsa|C1–C3|sternohyoid omohyoid sternothyroid
nxCerv|C1|thyrohyoid geniohyoid
nxCerv|C2–C6|longusColli
nxCerv|C1–C3|longusCap
nxCerv|C1–C2|rectCapAnt rectCapLat
nxCerv|C4–C6|scalAnt
nxCerv|C3–C8|scalMed
nxCerv|C6–C8|scalPost
nxSubocc|C1|rectCapPMaj rectCapPMin oblCapSup oblCapInf
nxDors||splenius spleniusCerv semispCap semispCerv semispThor erector iliocostalis longissimus spinalis multifidus rotatores interspinales intertrans levCostarum
nvInt|T2–T5|serrPostSup
nvInt|T9–T12|serrPostInf
nvInt|T1–T11|intercostExt intercostInt intercostIntimi subcostales
nvInt|T2–T6|transThor
nvPhr|C3–C5|diaphragma
nxCerv nxDScap|C3–C5|levatorScap
nxDScap|C4–C5|rhomboid rhomboidMin
nvLT|C5–C7|serratus
nxPect|C5–T1|pecMajor pecMinor
nxSubcl|C5–C6|subclavius
nvSupS|C5–C6|supraspinatus infraspinatus
nxSubsc|C5–C6|subscapularis teresMajor
nxThDor|C6–C8|latissimus
nvAx|C5–C6|deltoid teresMinor
nvMusc|C5–C7|coraco
nvMusc|C5–C6|biceps
nvMusc nvRad|C5–C7|brachialis
nvRad|C6–C8|triceps anconeus ecrb
nvRad|C5–C6|brachiorad
nvRad|C6–C7|ecr supinator
nvRad|C7–C8|extDig edm ecu apl epb epl extIndicis
nvMed|C6–C7|pronator fcr
nvMed|C7–T1|palmaris fds fpl pronQuad
nvMed nvUln|C7–T1|fdp
nvUln|C7–T1|fcu
nvMed|C8–T1|apb oppPoll
nvMed nvUln|C8–T1|fpb lumbricalsH
nvUln|C8–T1|addPoll interossei interossPalm adminH fdmbH oppDm palmBrev
nvInt|T7–T12|rectusAbd obliquusExt
nvInt nxIlioH nvIlio|T7–L1|obliquusInt transvAbd
nvInt|T12|pyramidalis
nxGenF|L1–L2|cremaster
nxLumb|T12–L4|quadLumb
nxLumb|L1–L3|psoas
nxLumb|L1|psoasMin
nvFem|L2–L4|iliacus
nxLumb nvFem|L1–L4|iliopsoas
nxGluI|L5–S2|gluteMax
nxGluS|L4–S1|gluteMed gluteMin tfl
nxPiri|S1–S2|piriformis
nxObtI|L5–S1|obtInt gemSup
nxQuadF|L4–S1|gemInf quadFem
nvObt|L2–L4|addLong addBrev obtExt
nvObt|L2–L3|gracilis
nvObt nvSci|L2–L4|addMag
nvFem nvObt|L2–L3|pectineus
nvFem|L2–L3|sartorius
nvFem|L2–L4|rectusFem vastusLat vastusMed vastInt articGenus
nvSci|L5–S2|bicepsFem bicepsFemS semitend semimemb
nvTib|L4–S1|popliteus
nvTib|S1–S2|gastrocL gastrocM soleus plantaris
nvTib|L4–L5|tibPost
nvTib|L5–S3|fdl fhl
nvFibP|L4–L5|tibAnt
nvFibP|L5–S1|edl ehl fibTert
nvFibP|L5–S2|edb ehb
nvFibS|L5–S2|fibularis fibBrev
nvPlM|S1–S3|abdHall fdbP fhb
nvPlM nvPlL|S1–S3|lumbricalsF
nvPlL|S1–S3|quadPlant admP fdmbP addHall interossDorsF interossPlant
nxLev|S3–S4|puborectalis pubococc iliococc
nxLev|S3–S5|coccygeus
nvPud|S2–S4|analSph bulbospong ischiocav transPerSup transPerProf urethSph`.split('\n')) {
  const [n, seg, m] = l.split('|');
  for (const id of m.split(' ')) {
    if (NERVE[id]) throw Error('two nerve rows ' + id);
    NERVE[id] = { n: n.split(' '), seg };
    for (const k of NERVE[id].n) (SUPPLIED[k] ??= []).push(id);
  }
}
const nerveName = (id) => {
  const n = NX[id] || DICT[id];
  return nameLang() === 'all' ? [...new Set(n)].join(' / ') : n[LI[nameLang()]];
};
/** "Axillary nerve (usually C5–C6)" for a muscle or its tendon. */
export const nerveLine = (id) => {
  const e = NERVE[bare(id)];
  return e ? e.n.map(nerveName).join(' + ') + (e.seg ? ` (${ui('usually')} ${e.seg})` : '') : '';
};
