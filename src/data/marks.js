import { DICT } from './terms.js';

export const MARKS =
    `Mast|Processus mastoideus|Bony bump behind the ear (mastoid)|Warzenfortsatz (Knochen hinter dem Ohr)|os_temporale|9|56 1641 -14|digastric auricPost|scm splenius longissimus|
Styl|Processus styloideus ossis temporalis|Styloid process below the ear|Griffelfortsatz unter dem Ohr|os_temporale|8|46 1622 5|styloglossus stylohyoid stylophar||lgStylomand lgStylohyoid
Inion|Protuberantia occipitalis externa|Bump at the back of the head|Hinterhaupthöcker|os_occipitale|10|0 1690 -98|trapezius||lgNuchae
Zyg|Arcus zygomaticus|Cheekbone arch|Jochbogen|os_zygomaticum|9|62 1672 27|masseter||
JawAng|Angulus mandibulae|Angle of the jaw|Kieferwinkel|mandibula|9|52 1611 8||masseter medPterygoid|lgStylomand
JawHead|Caput mandibulae|Head of the lower jaw (jaw joint)|Kiefergelenkköpfchen|mandibula|6|55 1665 2||latPterygoid|lgTMJ tmjDisc
Coron|Processus coronoideus mandibulae|Front prong of the lower jaw (coronoid process)|Muskelfortsatz des Unterkiefers|mandibula|7|47 1662 25||temporalis|
Chin|Protuberantia mentalis|Tip of the chin|Kinnvorsprung|mandibula|9|0 1597 76|mentalis||
Dens|Dens axis|Tooth of the 2nd neck vertebra (dens)|Zahn des 2. Halswirbels (Dens)|C2|6|v:C1 0 4 10|||lgAlar lgApicis lgTransAtl
C7|Processus spinosus vertebrae prominentis (C7)|Tip of the 7th neck vertebra (bump at the base of the neck)|Dornfortsatz des 7. Halswirbels (Vertebra prominens)|C7|7|v:C7 0 -7 -46|trapezius rhomboidMin serrPostSup splenius||lgNuchae lgSupraspin
Promont|Promontorium ossis sacri|Upper front edge of the sacrum (promontory)|Vorderkante des Kreuzbeins (Promontorium)|sacrum|10|0 988 -24|||lgLongAnt
SacCrest|Crista sacralis mediana|Middle ridge of the sacrum|Mittlere Kreuzbeinleiste|sacrum|10|0 945 -86|erector multifidus||tsLumb
Jugul|Incisura jugularis sterni|Notch at the top of the breastbone|Drosselgrube (Oberrand des Brustbeins)|sternum|9|0 1448 50|||lgInterclav
Louis|Angulus sterni|Ridge of the breastbone at the 2nd rib|Brustbeinwinkel (Höhe 2. Rippe)|sternum|8|0 1405 80|||
Xiph|Processus xiphoideus|Tip of the breastbone (xiphoid)|Schwertfortsatz des Brustbeins|sternum|9|0 1262 80|diaphragma|rectusAbd|tsAlba
ClavSt|Extremitas sternalis claviculae|Inner end of the collarbone|Inneres Ende des Schlüsselbeins|clavicula|9|20 1452 32|scm||lgSCant lgSCpost lgInterclav
ClavAc|Extremitas acromialis claviculae|Outer end of the collarbone|Äußeres Ende des Schlüsselbeins|clavicula|9|168 1475 -22|deltoid|trapezius|lgAC
Acrom|Acromion|Shoulder roof (acromion)|Schulterdach (Acromion)|scapula|11|189 1472 -22|deltoid|trapezius|lgAC lgCoracoacr buSubacr
Corac|Processus coracoideus|Coracoid process (front of the shoulder)|Rabenschnabelfortsatz|scapula|9|153 1437 16|coraco biceps|pecMinor|lgCoracoacr lgCoracohum lgTrapezoid lgConoid
SpineS|Spina scapulae|Ridge of the shoulder blade|Schulterblattgräte|scapula|11|112 1438 -92|deltoid|trapezius|
ScapSup|Angulus superior scapulae|Upper corner of the shoulder blade|Oberer Schulterblattwinkel|scapula|9|77 1448 -86||levatorScap|
ScapMed|Margo medialis scapulae|Inner edge of the shoulder blade|Innerer Schulterblattrand|scapula|13|82 1370 -94||rhomboid rhomboidMin serratus|
ScapInf|Angulus inferior scapulae|Lower tip of the shoulder blade|Unterer Schulterblattwinkel|scapula|10|92 1287 -99|teresMajor|serratus|
SupGlen|Tuberculum supraglenoidale|Small bump above the shoulder socket|Höcker über der Schulterpfanne|scapula|6|152 1437 -38|biceps||lbGlen
InfGlen|Tuberculum infraglenoidale|Small bump below the shoulder socket|Höcker unter der Schulterpfanne|scapula|7|148 1398 -44|triceps||
FosSup|Fossa supraspinata|Hollow above the ridge of the shoulder blade|Obergrätengrube|scapula|11|110 1445 -72|supraspinatus||
FosInf|Fossa infraspinata|Hollow below the ridge of the shoulder blade|Untergrätengrube|scapula|16|104 1385 -84|infraspinatus||
FosSub|Fossa subscapularis|Front hollow of the shoulder blade|Unterschulterblattgrube|scapula|16|104 1385 -70|subscapularis||
TubMaj|Tuberculum majus humeri|Outer bump of the upper arm bone (greater tubercle)|Großer Höcker des Oberarmkopfs|humerus|9|197 1428 -18||supraspinatus infraspinatus teresMinor|lgTransHum lgCoracohum
TubMin|Tuberculum minus humeri|Front bump of the upper arm bone (lesser tubercle)|Kleiner Höcker des Oberarmkopfs|humerus|7|174 1416 10||subscapularis|lgTransHum lgCoracohum
Sulc|Sulcus intertubercularis|Groove for the long biceps tendon|Rinne der langen Bizepssehne|humerus|7|189 1408 6||pecMajor latissimus teresMajor|shBiceps lgTransHum
DeltT|Tuberositas deltoidea|Deltoid bump on the outer upper arm|Deltamuskel-Rauigkeit am Oberarm|humerus|12|243 1275 -14||deltoid|
EpiLat|Epicondylus lateralis humeri|Outer elbow bump (lateral epicondyle)|Äußerer Ellenbogenhöcker (Epicondylus lateralis)|humerus|9|307 1138 -26|ecrb extDig edm ecu supinator anconeus||lgRCLelb
EpiMed|Epicondylus medialis humeri|Inner elbow bump (medial epicondyle)|Innerer Ellenbogenhöcker (Epicondylus medialis)|humerus|9|243 1137 -26|pronator fcr palmaris fcu fds||lgUCLelb
Olec|Olecranon|Tip of the elbow (olecranon)|Ellenbogenspitze (Olecranon)|ulna|10|271 1142 -58|fcu|triceps anconeus|buOlec
CoronU|Processus coronoideus ulnae|Front lip of the ulna (coronoid process)|Kronenfortsatz der Elle|ulna|8|f:70 -14 6|pronator fds|brachialis|lgUCLelb
UlnSt|Processus styloideus ulnae|Knob of the ulna at the wrist|Griffelfortsatz der Elle|ulna|7|f:985 -19 -3|||lgUCLwr lgTFCC
RadHead|Caput radii|Head of the radius|Speichenkopf|radius|8|f:65 24 2|||lgAnnulare
RadTub|Tuberositas radii|Biceps bump of the radius|Bizeps-Rauigkeit der Speiche|radius|8|f:165 6 6||biceps|
RadSt|Processus styloideus radii|Tip of the radius at the thumb side of the wrist|Griffelfortsatz der Speiche|radius|8|f:965 17 0||brachiorad|lgRCLwr
Scaph|Tuberculum ossis scaphoidei|Bump of the scaphoid (palm side)|Kahnbeinhöcker (Handfläche)|scaphoideum|5|h:12 14 7|apb||lgFlexRet
Trapz|Tuberculum ossis trapezii|Bump of the trapezium (palm side)|Höcker des großen Vieleckbeins|trapezium|5|h:23 17 8|apb oppPoll fpb||lgFlexRet
Hook|Hamulus ossis hamati|Hook of the hamate|Hakenbeinhaken|hamatum|5|h:22 -13 7|fdmbH oppDm|fcu|lgFlexRet
Crest|Crista iliaca|Top of the hip bone (iliac crest)|Beckenkamm|coxae|20|131 1062 -12|latissimus obliquusInt transvAbd quadLumb|obliquusExt|tsLumb lgIliolumb
ASIS|Spina iliaca anterior superior|Front upper hip spine (ASIS)|Vorderer oberer Darmbeinstachel (SIAS)|coxae|9|118 1012 50|sartorius tfl||lgInguinal
AIIS|Spina iliaca anterior inferior|Front lower hip spine (AIIS)|Vorderer unterer Darmbeinstachel|coxae|9|102 966 44|rectusFem||lgIliofem
PSIS|Spina iliaca posterior superior|Back upper hip spine (PSIS, dimple of the lower back)|Hinterer oberer Darmbeinstachel (SIPS)|coxae|9|45 1004 -88|multifidus||lgSIpost lgSacrotub
IliacF|Fossa iliaca|Inner hollow of the hip bone|Darmbeingrube|coxae|16|106 1016 -10|iliacus||
Ischium|Tuber ischiadicum|Sit bone (ischial tuberosity)|Sitzbeinhöcker|coxae|13|66 860 -42|bicepsFem semitend semimemb addMag quadFem gemInf||lgSacrotub buIsch
PubTub|Tuberculum pubicum|Bump of the pubic bone|Schambeinhöcker|coxae|8|18 915 54||psoasMin|lgInguinal
PubRam|Ramus inferior ossis pubis|Lower branch of the pubic bone|Unterer Schambeinast|coxae|10|34 878 8|gracilis addBrev addMag ischiocav obtExt||
TrochMaj|Trochanter major|Outer hip bump (greater trochanter)|Großer Rollhügel|femur|13|157 915 -10|vastusLat|gluteMed gluteMin piriformis obtInt gemSup gemInf|buTroch lgIliofem
TrochMin|Trochanter minor|Inner bump of the upper thigh bone (lesser trochanter)|Kleiner Rollhügel|femur|8|111 866 -24||iliopsoas psoas iliacus|
GlutT|Tuberositas glutea|Ridge for the buttock muscle on the thigh bone|Gesäßmuskel-Rauigkeit am Oberschenkel|femur|11|143 850 -20||gluteMax|
Aspera|Linea aspera|Ridge at the back of the thigh bone|Raue Linie hinten am Oberschenkelknochen|femur|15|122 720 -12|bicepsFemS vastusLat vastusMed|addMag addLong addBrev|
FemLat|Epicondylus lateralis femoris|Outer bump of the thigh bone at the knee|Äußerer Oberschenkelknorren|femur|9|141 518 -10|gastrocL popliteus||lgLCL
FemMed|Epicondylus medialis femoris|Inner bump of the thigh bone at the knee|Innerer Oberschenkelknorren|femur|9|61 518 -10|gastrocM||lgMCL lgMPFL
AddTub|Tuberculum adductorium|Small bump above the inner knee|Adduktorenhöcker|femur|7|73 539 -14||addMag|
PatBase|Basis patellae|Upper edge of the kneecap|Oberrand der Kniescheibe|patella|8|100 538 33||rectusFem vastInt vastusLat vastusMed|
PatApex|Apex patellae|Lower tip of the kneecap|Untere Kniescheibenspitze|patella|7|100 496 33|||patLig
TibTub|Tuberositas tibiae|Bump below the kneecap|Schienbeinhöcker|tibia|9|100 446 28|||patLig buInfrapat
Gerdy|Tuberculum tractus iliotibialis (Gerdy)|Outer bump of the shin bone (Gerdy’s tubercle)|Gerdy-Höcker (außen am Schienbeinkopf)|tibia|8|127 470 14|tibAnt|itb|
Pes|Facies medialis tibiae, insertio pedis anserini|Inner shin bone below the knee (pes anserinus)|Innenseite des Schienbeins unter dem Knie (Pes anserinus)|tibia|10|80 442 6||sartorius gracilis semitend|buAns lgMCL
FibHead|Caput fibulae|Head of the fibula (outer knee)|Wadenbeinköpfchen|fibula|9|139 468 -22|soleus fibularis|bicepsFem bicepsFemS|lgLCL lgFibHead lgPopArc
MalMed|Malleolus medialis|Inner ankle|Innenknöchel|tibia|9|69 90 -10|||lgDeltoid lgRetFlexF
MalLat|Malleolus lateralis|Outer ankle|Außenknöchel|fibula|9|131 78 -20|||lgATFL lgCFL lgPTFL lgRetFib
Heel|Tuber calcanei|Back of the heel bone|Fersenbeinhöcker|calcaneus|11|100 40 -75||achilles plantaris|buCalc
HeelMed|Processus medialis tuberis calcanei|Inner underside of the heel bone|Innere Unterseite des Fersenbeins|calcaneus|9|94 18 -56|abdHall fdbP plantar||lgRetFlexF
Sust|Sustentaculum tali|Inner ledge of the heel bone|Innerer Vorsprung des Fersenbeins|calcaneus|7|82 55 -10|||lgSpring lgDeltoid
NavT|Tuberositas ossis navicularis|Inner bump of the midfoot (navicular)|Kahnbeinhöcker am Fuß|naviculare|7|78 57 37||tibPost|lgSpring lgDeltoid
Mt5|Tuberositas ossis metatarsi V|Bump at the outer edge of the foot (5th metatarsal)|Höcker am äußeren Fußrand (5. Mittelfußknochen)|mt5|7|133 34 46||fibBrev fibTert|
Mt1|Caput ossis metatarsi I|Ball of the big toe (head of the 1st metatarsal)|Großzehenballen (Köpfchen des 1. Mittelfußknochens)|mt1|8|76 14 108|||lgMTP sesFm sesFl`
      .split('\n')
      .map((l) => {
        const q = l.split('|');
        return {
          id: 'lm' + q[0],
          n: q.slice(1, 4),
          bone: q[4],
          r: +q[5],
          at: q[6],
          s: q[7].split(' ').filter(Boolean),
          e: q[8].split(' ').filter(Boolean),
          l: q[9].split(' ').filter(Boolean),
        };
      }),
  MARK = Object.fromEntries(MARKS.map((m) => [m.id, m]));
for (const m of MARKS) DICT[m.id] = m.n;
