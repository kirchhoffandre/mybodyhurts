import { DICT, DISCS } from './terms.js';

/* A muscle's tendon has the id of the muscle with ~ after it. These have no tendon of their own: they end in skin, tongue, throat or other muscles. */
export const NOTEN = new Set(
  'frontalis occipitalis orbOculi orbOris zygomaticus zygoMinor nasalis levLabiiNasi levLabii risorius depAngOris depLabii mentalis auricAnt auricSup auricPost platysma temporopar corrugator depSupercilii levAngOris buccinator depSepti genioglossus hyoglossus styloglossus palatoglossus tongueIntr levatorVeli palatophar uvulae constrSup constrMed constrInf stylophar salpingophar cricothyroid cricoarPost cricoarLat arytenoid thyroaryt vocalis transThor cremaster puborectalis pubococc iliococc coccygeus analSph bulbospong ischiocav transPerSup transPerProf intercostExt intercostInt intercostIntimi subcostales itb achilles plantar fascia'.split(
    ' ',
  ),
);
export const TNAME = Object.fromEntries(
  `biceps|Tendo musculi bicipitis brachii|Biceps tendon|Bizepssehne
triceps|Tendo musculi tricipitis brachii|Triceps tendon|Trizepssehne
supraspinatus|Tendo musculi supraspinati|Supraspinatus tendon (rotator cuff)|Supraspinatussehne (Rotatorenmanschette)
infraspinatus|Tendo musculi infraspinati|Infraspinatus tendon (rotator cuff)|Infraspinatussehne (Rotatorenmanschette)
subscapularis|Tendo musculi subscapularis|Subscapularis tendon (rotator cuff)|Subskapularissehne (Rotatorenmanschette)
teresMinor|Tendo musculi teretis minoris|Teres minor tendon (rotator cuff)|Teres-minor-Sehne (Rotatorenmanschette)
rectusFem|Tendo musculi recti femoris (quadriceps)|Rectus femoris tendon (quadriceps tendon at the knee)|Sehne des geraden Schenkelmuskels (am Knie Quadrizepssehne)
diaphragma|Centrum tendineum diaphragmatis|Central tendon of the diaphragm|Sehnenplatte des Zwerchfells
tibPost|Tendo musculi tibialis posterioris|Tibialis posterior tendon|Tibialis-posterior-Sehne
tibAnt|Tendo musculi tibialis anterioris|Tibialis anterior tendon|Tibialis-anterior-Sehne
iliopsoas|Tendo musculi iliopsoatis|Iliopsoas tendon (hip flexor)|Iliopsoassehne (Hüftbeuger)`
    .split('\n')
    .map((l) => {
      const [id, ...n] = l.split('|');
      return [id, n];
    }),
);
for (const id of Object.keys(TNAME)) if (!DICT[id]) throw Error('no muscle ' + id);
export const TEND = [
    'itb',
    'patLig',
    'achilles',
    'plantar',
    'tsPalm',
    'tsBiceps',
    'tsGalea',
    'tsAlba',
    'tsLumb',
    'tsHood',
    'tsA1',
    'tsA2',
    'tsA3',
    'tsA4',
    'tsA5',
    'tsCru',
    'tsPoA1',
    'tsPoOb',
    'tsPoA2',
    'apRect',
    'apRectP',
    'apObE',
    'apObI',
    'apTrA',
    'shBiceps',
    'shWristA',
    'shWristB',
    'shWristC',
    'shWristD',
    'shWristE',
    'shWristF',
    'shFlexH',
    'shFPL',
    'shDigH',
    'shTibAnt',
    'shEHL',
    'shEDL',
    'shTibPost',
    'shFDL',
    'shFHL',
    'shFib',
    'shDigF',
  ],
  CARTL = [
    'lgMenMed',
    'lgMenLat',
    'lgTFCC',
    'lgSymph',
    ...DISCS,
    'cartilage',
    'thyroidC',
    'cricoidC',
    'lbGlen',
    'lbAcet',
    'tmjDisc',
  ];
export const PADC = ['lbGlen', 'lbAcet', 'tmjDisc'];
