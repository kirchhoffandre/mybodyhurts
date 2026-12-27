// Does every muscle on the model reach the bones it is fixed to, does it have a "Connects" line, and does the search find it?
const L = require('./lib.cjs');
const LIMIT = 25; // mm; visible muscles lie on the body surface, a little above the bone
// muscle: starts at | ends at. A space means "and", a comma means "or", ^ is the upper and _ the lower part of a bone.
const FIXED = `frontalis:os_frontale|
occipitalis:os_occipitale|os_parietale
temporalis:os_temporale,os_parietale|mandibula
masseter:os_zygomaticum|mandibula
orbOculi:maxilla,os_frontale|
orbOris:maxilla mandibula|
zygomaticus:os_zygomaticum|orbOris
scm:sternum clavicula|os_temporale
sternohyoid:sternum,clavicula|hyoid
scalMed:C2 C7|rib1
splenius:C7 T3|os_temporale,os_occipitale
trapezius:os_occipitale C7 T12|clavicula scapula
pecMajor:clavicula sternum|humerus^
serratus:rib1 rib8|scapula
rectusAbd:coxae|sternum,cartilage
obliquusExt:rib5 rib12|coxae
latissimus:T7 coxae|humerus^
infraspinatus:scapula|humerus^
teresMajor:scapula|humerus^
rhomboid:T2 T5|scapula
erector:sacrum L5|rib10,T10
gluteMax:coxae sacrum coccyx|femur^ itb
gluteMed:coxae|femur^
tfl:coxae|itb
iliopsoas:coxae|femur^
deltoid:clavicula scapula|humerus
coraco:scapula|humerus
biceps:scapula|radius^
brachialis:humerus_|ulna^
triceps:scapula humerus|ulna^
brachiorad:humerus_|radius_
pronator:humerus_ ulna^|radius
fcr:humerus_|mc2
palmaris:humerus_|
fcu:humerus_ ulna|pisiforme
ecr:humerus_|mc2
extDig:humerus_|fp3m,fp3d
ecu:humerus_ ulna|mc5
apb:scaphoideum,trapezium|fp1p
adminH:pisiforme|fp5p
interossei:mc2 mc3|fp3p
sartorius:coxae|tibia^
rectusFem:coxae|patella
vastusLat:femur^|patella
vastusMed:femur|patella
addLong:coxae|femur
addMag:coxae|femur_
gracilis:coxae|tibia^
itb:tfl gluteMax|tibia^
bicepsFem:coxae|fibula^
bicepsFemS:femur|fibula^
semitend:coxae|tibia^
semimemb:coxae|tibia^
tibAnt:tibia|cuneiforme1 mt1
edl:tibia^ fibula|tp3m,tp3d
fibularis:fibula^|mt1 cuneiforme1
soleus:fibula^ tibia|calcaneus,achilles
gastrocL:femur_|calcaneus,achilles
gastrocM:femur_|calcaneus,achilles
achilles:gastrocL gastrocM soleus|calcaneus
edb:calcaneus|tp3p,mt3
plantar:calcaneus|tp1p tp3p
supraspinatus:scapula|humerus^
teresMinor:scapula|humerus^
subscapularis:scapula|humerus^
levatorScap:C1 C4|scapula
pecMinor:rib3 rib5|scapula
quadLumb:coxae|rib12 L1
psoas:T12 L5|femur^
iliacus:coxae|femur^
piriformis:sacrum|femur^
gluteMin:coxae|femur^
popliteus:femur_|tibia^
tibPost:tibia fibula|naviculare cuneiforme1
obliquusInt:coxae|rib10 rib12
transvAbd:coxae cartilage,rib10|
diaphragma:sternum rib8 rib12 L1|
multifidus:sacrum L5|T1 C2
rotatores:T1 T11|
interspinales:C3 L4|
intertrans:C3 L4|
levCostarum:C7 T11|rib1 rib12
intercostExt:rib1 rib2|rib11
intercostInt:rib1 rib2|rib11
intercostIntimi:rib2|rib11
subcostales:rib9|rib12
lumbricalsH:fdp|fp2p fp5p
interossPalm:mc2 mc4 mc5|fp2p fp4p fp5p
lumbricalsF:fdl|tp2p tp5p
interossDorsF:mt1 mt5|tp2p tp4p
interossPlant:mt3 mt5|tp3p tp5p
procerus:os_nasale|
nasalis:maxilla|
levLabiiNasi:maxilla|orbOris
levLabii:maxilla|orbOris
zygoMinor:os_zygomaticum|orbOris
risorius:masseter|orbOris
depAngOris:mandibula|orbOris
depLabii:mandibula|orbOris
mentalis:mandibula|
auricPost:os_temporale|
auricAnt:os_temporale|
auricSup:os_temporale,os_parietale|
anconeus:humerus_|ulna^
platysma:clavicula|mandibula
temporopar:os_temporale|os_parietale
corrugator:os_frontale|
depSupercilii:os_frontale,maxilla|
levAngOris:maxilla|orbOris
buccinator:maxilla mandibula|orbOris
depSepti:maxilla|
latPterygoid:os_sphenoidale|mandibula
medPterygoid:os_sphenoidale|mandibula
rectSup:os_sphenoidale|
rectInf:os_sphenoidale|
rectMed:os_sphenoidale|
rectLat:os_sphenoidale|
oblSup:os_sphenoidale os_frontale|
oblInf:maxilla|
levPalp:os_sphenoidale|
tensTymp:os_temporale|malleus
stapedius:os_temporale|stapes
genioglossus:mandibula|hyoid
hyoglossus:hyoid|tongueIntr
styloglossus:os_temporale|tongueIntr
palatoglossus:os_palatinum|tongueIntr
tensorVeli:os_sphenoidale|os_palatinum
levatorVeli:os_temporale|os_palatinum
palatophar:os_palatinum|thyroidC
uvulae:os_palatinum|
constrSup:os_sphenoidale mandibula|
constrMed:hyoid|
constrInf:thyroidC cricoidC|
stylophar:os_temporale|thyroidC
salpingophar:os_temporale,os_sphenoidale|palatophar
cricothyroid:cricoidC|thyroidC
cricoarPost:cricoidC|
cricoarLat:cricoidC|
thyroaryt:thyroidC|
vocalis:thyroidC|
digastric:os_temporale mandibula|hyoid
stylohyoid:os_temporale|hyoid
mylohyoid:mandibula|hyoid
geniohyoid:mandibula|hyoid
omohyoid:scapula|hyoid
sternothyroid:sternum|thyroidC
thyrohyoid:thyroidC|hyoid
longusColli:C3 T3|C1 C6
longusCap:C3 C6|os_occipitale
rectCapAnt:C1|os_occipitale
rectCapLat:C1|os_occipitale
rectCapPMaj:C2|os_occipitale
rectCapPMin:C1|os_occipitale
oblCapSup:C1|os_occipitale
oblCapInf:C2|C1
scalAnt:C3 C6|rib1
scalPost:C5 C7|rib2
spleniusCerv:T3 T6|C1 C3
semispCap:C4 T6|os_occipitale
semispCerv:T1 T6|C2 C5
semispThor:T6 T10|C6 T4
rhomboidMin:C7 T1|scapula
serrPostSup:C7 T3|rib2 rib5
serrPostInf:T11 L2|rib9 rib12
iliocostalis:sacrum,coxae|rib6 C6
longissimus:sacrum L3|rib8 os_temporale,C2
spinalis:T11 L2|T3
subclavius:rib1|clavicula
transThor:sternum|cartilage
pyramidalis:coxae|
cremaster:lgInguinal,obliquusInt|
puborectalis:coxae|
pubococc:coxae|coccyx
iliococc:coxae|coccyx
coccygeus:coxae|coccyx sacrum
analSph:coccyx|
ischiocav:coxae|
transPerSup:coxae|
transPerProf:coxae|
fds:humerus_ ulna^ radius|fp2m fp5m
fdp:ulna|fp2d fp5d
fpl:radius|fp1d
pronQuad:ulna_|radius_
ecrb:humerus_|mc3
edm:humerus_|fp5p
supinator:humerus_ ulna^|radius^
apl:radius ulna|mc1
epb:radius|fp1p
epl:ulna|fp1d
extIndicis:ulna_|fp2p
fpb:trapezium|fp1p
oppPoll:trapezium|mc1
addPoll:capitatum mc3|fp1p
fdmbH:hamatum|fp5p
oppDm:hamatum|mc5
psoasMin:T12 L1|coxae
obtInt:coxae|femur^
obtExt:coxae|femur^
gemSup:coxae|femur^
gemInf:coxae|femur^
quadFem:coxae|femur^
vastInt:femur|patella
articGenus:femur_|
pectineus:coxae|femur^
addBrev:coxae|femur^
ehl:fibula|tp1d
fibBrev:fibula_|mt5
fibTert:fibula_|mt5
plantaris:femur_|calcaneus
fdl:tibia|tp2d tp5d
fhl:fibula_|tp1d
abdHall:calcaneus|tp1p
fdbP:calcaneus|tp2m tp5m
admP:calcaneus|tp5p
quadPlant:calcaneus|fdl
tongueIntr:genioglossus|
arytenoid:cricoidC|
bulbospong:transPerSup|
urethSph:coxae|
palmBrev:adminH|
fhb:cuboideum,cuneiforme3|tp1p
addHall:mt2 mt4|tp1p
fdmbP:mt5|tp5p
ehb:calcaneus|tp1p`;
const SEARCH = {
  tfl: 'tfl',
  itb: 'itb',
  'it band': 'itb',
  scm: 'scm',
  ql: 'quadLumb',
  fcr: 'fcr',
  fcu: 'fcu',
  ecu: 'ecu',
  edl: 'edl',
  ehl: 'ehl',
  fhl: 'fhl',
  fdl: 'fdl',
  fdp: 'fdp',
  fds: 'fds',
  epl: 'epl',
  apl: 'apl',
  acl: 'lgACL',
  pcl: 'lgPCL',
  mcl: 'lgMCL',
  lcl: 'lgLCL',
  atfl: 'lgATFL',
  ptfl: 'lgPTFL',
  cfl: 'lgCFL',
  ilium: 'coxae',
  gerdy: 'tibia',
  'shoulder blade': 'scapula',
  collarbone: 'clavicula',
  beckenkamm: 'coxae',
  schienbein: 'tibia',
  wadenbein: 'fibula',
  'peroneus longus': 'fibularis',
  'fibular collateral ligament': 'lgLCL',
  'calcaneus tendon': 'achilles',
  'biceps femoris longus': 'bicepsFem',
  'gastrocnemius lateral head': 'gastrocL',
  'gastrocnemius medial head': 'gastrocM',
};
(async () => {
  const { b, p } = await L.open({ viewport: { width: 600, height: 500 } }, 'window.__s=()=>app');
  const bad = await p.evaluate(
    ({ FIXED, SEARCH, LIMIT }) => {
      const {
          structs,
          CONN,
          match,
          LINKS,
          DICT,
          INJ,
          NERVE,
          NX,
          MOVES,
          FASC,
          WRAPS,
          TRAILS,
          JOINT,
          VTO,
          STEM,
          isVess,
        } = __s(),
        bad = [],
        P = {},
        get = (id, side) => {
          const k = id + side;
          if (P[k]) return P[k];
          const o = [];
          for (const m of structs)
            if (m.userData.id === id && (!side || !m.userData.side || m.userData.side === side)) {
              const a = m.geometry.attributes.position,
                st = Math.max(1, Math.floor(a.count / 2500));
              for (let i = 0; i < a.count; i += st) o.push([a.getX(i), a.getY(i), a.getZ(i)]);
            }
          return (P[k] = o);
        };
      const part = (t, side) => {
        const id = t.replace(/[\^_]$/, ''),
          v = get(id, side);
        if (id === t) return v;
        let lo = 9,
          hi = -9;
        for (const q of v) {
          lo = Math.min(lo, q[1]);
          hi = Math.max(hi, q[1]);
        }
        return v.filter((q) => (t.endsWith('^') ? q[1] > hi - 0.36 * (hi - lo) : q[1] < lo + 0.4 * (hi - lo)));
      };
      const dist = (A, B) => {
        let m = 9;
        for (const a of A)
          for (const b of B) {
            const x = a[0] - b[0],
              y = a[1] - b[1],
              z = a[2] - b[2],
              d = x * x + y * y + z * z;
            if (d < m) m = d;
          }
        return Math.sqrt(m) * 1000;
      };
      const seen = new Set();
      let n = 0;
      for (const l of FIXED.split('\n')) {
        const [id, r] = l.split(':'),
          M = get(id, 'l');
        seen.add(id);
        if (!M.length) {
          bad.push('no muscle ' + id);
          continue;
        }
        for (const g of r.split(/[| ]/).filter(Boolean)) {
          n++;
          const d = Math.min(...g.split(',').map((t) => dist(M, part(t, 'l'))));
          if (d > LIMIT) bad.push(`${id} ends ${d.toFixed(0)} mm from ${g}`);
        }
      }
      const ids = new Set(
        structs
          .filter((m) => m.userData.layer === 'muscle' && m.userData.id && m.userData.id !== 'fascia')
          .map((m) => m.userData.id),
      );
      for (const id of ids) {
        if (!CONN[id] || /undefined/.test(CONN[id].en + CONN[id].de)) bad.push('no "Connects" line: ' + id);
        if (!seen.has(id)) bad.push('not measured: ' + id);
      }
      const all = [...new Set(structs.map((m) => m.userData.id).filter((i) => i && i !== 'fascia'))];
      for (const [q, id] of Object.entries(SEARCH)) {
        const top = all
          .map((i) => [match(i, q), i])
          .sort((a, b) => b[0] - a[0])
          .slice(0, 5)
          .map((e) => e[1]);
        if (!top.includes(id)) bad.push(`search "${q}" does not offer ${id}: ${top}`);
      }
      // the app's own table of what is fixed to what must name every bone measured above, and only parts that exist
      for (const l of FIXED.split('\n')) {
        const [id, r] = l.split(':'),
          have = LINKS[id]?.ids.flat() || [];
        if (!LINKS[id]) bad.push('no links: ' + id);
        else if (
          ![
            'iliopsoas',
            'soleus',
            'gastrocL',
            'gastrocM',
            'edb',
            'levatorVeli',
            'salpingophar',
            'platysma',
            'auricAnt',
            'auricSup',
            'temporopar',
            'tongueIntr',
            'arytenoid',
            'bulbospong',
            'palmBrev',
            'transvAbd',
            'frontalis',
            'occipitalis',
            'oblSup',
          ].includes(id)
        )
          for (const g of r.split(/[| ]/).filter(Boolean))
            if (!g.split(',').some((t) => have.includes(t.replace(/[\^_]$/, ''))))
              bad.push(`links of ${id} do not name ${g}`);
      }
      for (const [id, L] of Object.entries(LINKS))
        for (const t of [id, ...L.ids.flat()])
          if (!all.includes(t) || !DICT[t]) bad.push('link to a missing part: ' + id + ' ' + t);
      for (const id of all)
        if (
          !/^(r[A-Z]|nv|v[av][A-Z])/.test(id) &&
          !LINKS[id] &&
          !Object.values(LINKS).some((L) => L.ids.flat().includes(id)) &&
          !/^(os_(ethmoidale)|vomer|concha|incus)$/.test(id)
        )
          bad.push('nothing is linked to ' + id);
      // every muscle has a nerve, every movement names real muscles, and every fascia lies against the muscles it is said to wrap
      for (const id of ids) if (!NERVE[id] && !['itb', 'achilles', 'plantar'].includes(id)) bad.push('no nerve: ' + id);
      for (const [id, e] of Object.entries(NERVE))
        for (const k of e.n) if (!NX[k] && !all.includes(k)) bad.push(`nerve of ${id} is missing: ${k}`);
      for (const [k, m] of Object.entries(MOVES))
        for (const i of m.m) if (!ids.has(i)) bad.push(`movement ${k} names a missing muscle ${i}`);
      for (const id of FASC)
        for (const i of WRAPS[id]?.flat() || [id])
          if (!ids.has(i)) bad.push(`${id} wraps a missing muscle ${i}`);
          else {
            const d = dist(get(id, 'l'), get(i, 'l'));
            if (d > 40) bad.push(`${i} lies ${d.toFixed(0)} mm from ${id}`);
          }
      for (const id of JOINT) {
        const [f, ...o] = LINKS[id].ids.flat();
        for (const i of [f, ...o].filter((i) =>
          structs.some((m) => m.userData.id === i && m.userData.layer === 'bone'),
        )) {
          const d = dist(get(id, 'l'), get(i, 'l'));
          if (!(d < 8)) bad.push(`${id} lies ${d.toFixed(0)} mm from ${i}`);
        }
      }
      // every vessel is in the model, has its texts, and ends where the next one begins
      for (const id of Object.keys(DICT).filter(isVess)) {
        if (!all.includes(id) || !CONN[id]) bad.push('vessel without shape or text: ' + id);
        const from = [...(VTO[id] || []), ...(STEM[id] || [])];
        if (from.length)
          for (const s of ['l', 'r']) {
            const d = Math.min(...from.map((k) => dist(get(id, s), get(k, s))));
            if (d > 6) bad.push(`${id} ends ${d.toFixed(0)} mm from ${from} (${s})`);
          }
      }
      for (const [k, c] of Object.entries(TRAILS))
        for (const i of c.has.keys())
          if (!all.includes(i) || !DICT[i]) bad.push(`chain ${k} names a missing part ${i}`);
      for (const id in INJ)
        if (!INJ[id].basic)
          for (const t of INJ[id].st)
            if (t !== 'skin' && !all.includes(t)) bad.push(`condition ${id} names a missing part ${t}`);
      return { n, muscles: ids.size, bad };
    },
    { FIXED, SEARCH, LIMIT },
  );
  await b.close();
  console.log(`${bad.n} attachments of ${bad.muscles} muscles measured`);
  bad.bad.forEach((x) => console.log('FAIL', x));
  if (bad.bad.length) process.exitCode = 1;
  else console.log('ALL OK');
})();
