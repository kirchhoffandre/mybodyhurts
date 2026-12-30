import { nameLang, state } from '../state.ts';
import { LI } from './names.js';

/* General conditions: they concern the whole body, so they belong to the person and not to a pin.
   id | m joints, bones and muscles, o other | Latin | English | German | closest WHO ICD-10 codes (2019), not shown */
const GROWS = `ra|m|Arthritis rheumatoides|Rheumatoid arthritis|Rheumatoide Arthritis (Rheuma)|M06.9 M05.9
jia|m|Arthritis juvenilis|Juvenile arthritis|Kindliches Rheuma (juvenile Arthritis)|M08.0
psa|m|Arthritis psoriatica|Psoriatic arthritis|Psoriasis-Arthritis|M07.3 L40.5
axspa|m|Spondylitis ankylosans|Ankylosing spondylitis|Morbus Bechterew|M45
goa|m|Polyarthrosis|Osteoarthritis in several joints|Arthrose in mehreren Gelenken|M15.0 M15.9
ggout|m|Arthritis urica|Gout|Gicht|M10.9
lupus|m|Lupus erythematodes systemicus|Lupus|Lupus erythematodes|M32.9
sjogren|m|Syndroma Sjögren|Sjögren’s syndrome|Sjögren-Syndrom|M35.0
pmr|m|Polymyalgia rheumatica|Polymyalgia rheumatica|Polymyalgia rheumatica|M35.3
fibro|m|Fibromyalgia|Fibromyalgia|Fibromyalgie|M79.7
chronic|m|Dolor chronicus|Chronic pain syndrome|Chronisches Schmerzsyndrom|R52.2
crps|m|Algodystrophia|Complex regional pain syndrome (CRPS)|Komplexes regionales Schmerzsyndrom (CRPS)|M89.0
osteopor|m|Osteoporosis|Osteoporosis|Osteoporose|M81.9
malacia|m|Osteomalacia|Soft bones or lack of vitamin D|Knochenerweichung oder Vitamin-D-Mangel|M83.9 E55.9
paget|m|Morbus Paget ossium|Paget’s disease of bone|Morbus Paget (Knochen)|M88.9
hyper|m|Hypermobilitas articulorum|Overly flexible joints (hypermobility, Ehlers-Danlos)|Überbewegliche Gelenke (Hypermobilität, Ehlers-Danlos)|M35.7 Q79.6
diab|o|Diabetes mellitus|Diabetes|Diabetes|E14.9
neurop|o|Polyneuropathia|Nerve damage in hands or feet (polyneuropathy)|Polyneuropathie (Nervenschäden an Händen oder Füßen)|G62.9 G63.2
migr|o|Hemicrania|Migraine|Migräne|G43.9
ms|o|Sclerosis multiplex|Multiple sclerosis|Multiple Sklerose|G35
park|o|Morbus Parkinson|Parkinson’s disease|Parkinson-Krankheit|G20
stroke|o|Status post apoplexiam|Effects of a past stroke|Folgen eines Schlaganfalls|I69.4
thyr|o|Hypothyreosis|Underactive thyroid|Schilddrüsenunterfunktion|E03.9
circ|o|Morbus arteriarum periphericarum|Poor circulation in the legs|Durchblutungsstörung der Beine (PAVK)|I73.9
clot|o|Coagulopathia|Bleeding or clotting disorder|Blutgerinnungsstörung|D68.9
cancer|o|Neoplasma malignum|Cancer, now or in the past|Krebs, aktuell oder früher|C80.9 Z85.9
ibd|o|Morbus Crohn|Crohn’s disease|Morbus Crohn|K50.9
fatigue|o|Syndroma fatigationis|Chronic fatigue syndrome (ME/CFS)|Chronisches Fatigue-Syndrom (ME/CFS)|G93.3
preg|o|Graviditas|Pregnancy|Schwangerschaft|Z33|f
lact|o|Lactatio|Breastfeeding|Stillzeit|Z39.1|f
gendo|o|Endometriosis|Endometriosis|Endometriose|N80.9|f
pcos|o|Syndroma ovariorum polycysticorum|Polyendocrine metabolic ovarian syndrome (PMOS, formerly PCOS)|Polyendokrines metabolisches Ovarialsyndrom (PMOS, früher PCOS)|E28.2|f
meno|o|Climacterium|Menopause or perimenopause|Wechseljahre|N95.1|f
bph|o|Hyperplasia prostatae|Enlarged prostate|Vergrößerte Prostata|N40|m`;
export const GEN = {};
for (const l of GROWS.split('\n')) {
  const [id, k, la, en, de, icd, sx] = l.split('|');
  GEN[id] = { k, n: [la, en, de], icd: icd.split(' '), sx };
}
export const genName = (j) => {
  if (!j.id) return j.own;
  const n = GEN[j.id].n;
  return nameLang() === 'all' ? [...new Set([n[1], n[0], n[2]])].join(' / ') : n[LI[nameLang()]];
};
