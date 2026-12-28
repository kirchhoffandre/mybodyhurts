import { nameLang, state } from '../state.ts';
import { DICT } from './terms.js';
import { SIDE } from './texts.js';

/** All three names of a structure, side included. */
/** Short forms, everyday names and bony landmarks, understood by the search but not shown. */
const ALIAS = {
  lmIschium: 'sit bone|sitzbein|ischial tuberosity|hamstring insertion',
  lmASIS: 'ASIS|SIAS',
  lmAIIS: 'AIIS|SIAI',
  lmPSIS: 'PSIS|SIPS',
  lmEpiLat: 'epicondyle|epicondylus',
  lmEpiMed: 'epicondyle|epicondylus',
  lmGerdy: 'gerdy|gerdy’s tubercle',
  lmCrest: 'iliac crest|beckenkamm',
  tsA1: 'pulley|ringband|annular ligament',
  tsA2: 'pulley|ringband|annular ligament',
  tsA4: 'pulley|ringband|annular ligament',
  dL4: 'disc|discs|slipped disc|bandscheibe|bandscheiben|bandscheibenvorfall',
  dL5: 'disc|discs|slipped disc|bandscheibe|bandscheiben|bandscheibenvorfall',
  dC5: 'disc|bandscheibe|bandscheiben',
  dC6: 'disc|bandscheibe|bandscheiben',
  buSubacr: 'bursa subdeltoidea|subdeltoid bursa',
  buCalc: 'bursa subachillea',
  tmjDisc: 'TMJ disc|discus',
  nvSci: 'ischias|sciatica nerve',
  nvUln: 'funny bone|musikantenknochen',
  nvFibC: 'peroneus nerve|nervus peroneus communis',
  nvFibP: 'nervus peroneus profundus|peroneal nerve',
  nvFibS: 'nervus peroneus superficialis|peroneal nerve',
  nvInt: 'rib nerve|rippennerven',
  nvLFC: 'meralgia nerve|LFCN',
  achilles: 'calcaneal tendon|calcaneus tendon|heel tendon',
  lgMCL: 'tibial collateral ligament',
  lgLCL: 'fibular collateral ligament|FCL',
  fibTert: 'peroneus tertius',
  fibBrev: 'peroneus brevis|peroneal',
  fibularis: 'peroneus longus|peroneal',
  tfl: 'TFL|tensor fascia lata',
  itb: 'ITB|IT band|iliotibial tract|tractus|IT-Band',
  coxae:
    'ilium|iliac crest|ASIS|anterior superior iliac spine|ischium|pubis|sit bone|Darmbein|Beckenkamm|Sitzbein|Schambein|Becken',
  femur: 'thigh bone|greater trochanter|linea aspera|lateral epicondyle of the femur|Rollhügel',
  tibia: "shin bone|Gerdy’s tubercle|Gerdy's tubercle|tibial plateau",
  scm: 'SCM',
  vaCar: 'carotid|halsschlagader|karotis|carotis',
  vaTemp: 'temple artery|schläfenarterie',
  vaRad: 'pulse|puls',
  vaPop: 'knee artery',
  vaAortaAb: 'aorta|bauchschlagader',
  vaAorta: 'hauptschlagader|brustschlagader',
  vaVert: 'wirbelarterie',
  vvSaphM: 'saphenous vein|vena saphena|rosenader|GSV',
  vvSaphP: 'saphenous vein|vena saphena|SSV',
  vvJug: 'drosselvene',
  vaFem: 'leistenarterie|groin pulse',
  vvCavaI: 'IVC',
  vvCavaS: 'SVC',
  trapezius: 'traps',
  latissimus: 'lats',
  pecMajor: 'pecs|chest muscle',
  rectusAbd: 'abs|six pack|Sixpack',
  gluteMax: 'glutes|buttock muscle|Po',
  gluteMed: 'glutes',
  gluteMin: 'glutes',
  quadLumb: 'QL',
  rectusFem: 'quads',
  vastusLat: 'quads|VL',
  vastusMed: 'quads|VMO',
  bicepsFem: 'hams|biceps femoris longus|biceps femoris',
  bicepsFemS: 'biceps femoris brevis|biceps femoris',
  semitend: 'hams',
  semimemb: 'hams',
  gastrocL: 'calf muscle|gastrocnemius lateralis',
  gastrocM: 'calf muscle|gastrocnemius medialis',
  soleus: 'calf muscle',
  clavicula: 'collarbone',
  scapula: 'shoulder blade',
  sternum: 'breastbone',
  coccyx: 'tailbone',
  mandibula: 'jaw bone',
};
const ALIASES = Object.fromEntries(Object.entries(ALIAS).map(([k, v]) => [k, v.toLowerCase().split('|')]));
/** First letters of a name, so that FCR, EDL or ACL find their structure. */
const INIT = (id, i) => {
  const w = DICT[id][i]
      .toLowerCase()
      .replace(/\(.*?\)/g, '')
      .split(/[\s-]+/)
      .filter((x) => x && !['of', 'the', 'et', 'and', 'und', 'der', 'des', 'm.'].includes(x)),
    a = w.map((x) => x[0]).join('');
  return [a, i ? a : a.slice(1)].filter((x) => x.length > 1);
};
/** 3 exact short form, 2 start of one, 1 start of a word in the name, 0 somewhere in the name, -1 no match. */
export const match = (id, q) => {
  const a = ALIASES[id] || [],
    n = DICT[id]?.map((t) => t.toLowerCase()) || [];
  return a.includes(q) || n.includes(q)
    ? 3
    : n.some((t) => t.startsWith(q) || t.includes(' ' + q))
      ? 1
      : q.length > 2 && a.some((t) => t.startsWith(q) || t.includes(' ' + q))
        ? 2
        : n.some((t, i) => INIT(id, i).includes(q))
          ? 0.5
          : n.some((t) => t.includes(q)) ||
              (q.includes(' ') && n.concat(a).some((t) => q.split(/[\s,]+/).every((w) => t.includes(w))))
            ? 0
            : -1;
};
export const names = (id, side) => (DICT[id] || [id, id, id]).map((n, i) => (side ? `${n} (${SIDE[side][i]})` : n));
export const LI = { la: 0, en: 1, de: 2 },
  has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export const label = (id, side) => {
  const n = names(id, side);
  return nameLang() === 'all' ? [...new Set(n)].join(' / ') : n[LI[nameLang()]];
};
