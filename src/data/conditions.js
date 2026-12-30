import { nameLang, state } from '../state.ts';
import { SIDE } from './texts.js';
import { LI } from './names.js';
import { armD, torsoD } from '../geometry/body.js';
import { point } from '../geometry/attachments.js';

/* ------------------------------ injuries and conditions ------------------------------
   id | i injury, c condition | Latin | English | German | structures, main one first | anchor point (same notation as above) | reach in mm | g graded 1 to 3, r less common | closest WHO ICD-10 codes (2019), kept for checking the list, not shown
   The list says what is common around a spot. It never says what somebody has. */
const IROWS = `concussion|i|Commotio cerebri|Concussion|Gehirnerschütterung|os_frontale os_parietale os_temporale os_occipitale|0 1770 60|150||S06.0
skullfx|i|Fractura cranii|Skull fracture|Schädelbruch|os_parietale os_frontale os_temporale os_occipitale|50 1740 0|130||S02.0 S02.1
nosefx|i|Fractura ossis nasalis|Broken nose|Nasenbeinbruch|os_nasale nasalis|5 1685 78|45||S02.2 S03.1
orbitfx|i|Fractura orbitae|Eye socket (blowout) fracture|Augenhöhlenbruch|maxilla os_zygomaticum os_ethmoidale orbOculi|28 1672 60|45||S02.3
cheekfx|i|Fractura ossis zygomatici|Cheekbone fracture|Jochbeinbruch|os_zygomaticum zygomaticus|48 1674 45|45||S02.4
jawfx|i|Fractura mandibulae|Broken jaw|Unterkieferbruch|mandibula masseter|40 1608 25|65||S02.6
jawdisl|i|Luxatio mandibulae|Jaw dislocation|Kieferverrenkung|mandibula lgTMJ|55 1660 0|45||S03.0
tmd|c|Dysfunctio temporomandibularis|Jaw joint disorder (TMD)|Kiefergelenkstörung (CMD)|mandibula tmjDisc lgTMJ masseter temporalis latPterygoid|58 1660 5|55||K07.6 S03.4
tensionha|c|Cephalaea tensionalis|Tension-type headache|Spannungskopfschmerz|frontalis temporalis occipitalis semispCap trapezius|35 1740 65|130||G44.2
whiplash|i|Distorsio columnae cervicalis|Whiplash (neck sprain)|Schleudertrauma (HWS-Distorsion)|C5 C4 C6 semispCap splenius trapezius scm|v:C5 12 0 -30|105||S13.4
neckfx|i|Fractura vertebrae cervicalis|Neck fracture|Halswirbelbruch|C5 C1 C2 C3 C4 C6 C7|v:C5 0 0 -10|85||S12.0 S12.1 S12.2 S13.1
torticollis|c|Torticollis|Wry neck (torticollis)|Schiefhals|scm levatorScap splenius trapezius|45 1550 0|75||M43.6
cervrad|c|Radiculopathia cervicalis|Pinched nerve in the neck|Nervenwurzelreizung am Hals|C6 C5 C7 dC5 dC6 dC7 dC4 nvPlexB nvMed nvRad nvUln nvMusc nvAx|v:C6 14 0 -12|80||M54.1 M50.1 G54.2
cervdisc|c|Prolapsus disci cervicalis|Slipped disc in the neck|Bandscheibenvorfall der Halswirbelsäule|dC5 dC6 dC4 dC7 dC3 dC2 C5 C6 C7 nvPlexB nvCord|v:C6 0 9 -8|80||M50.2 S13.0
necktens|c|Myalgia cervicalis|Neck and shoulder muscle tension|Nacken- und Schulterverspannung|trapezius levatorScap splenius semispCap|50 1500 -55|110||M54.2 M79.1
tos|c|Syndroma aperturae thoracis superioris|Thoracic outlet syndrome|Thoracic-outlet-Syndrom|scalMed scalAnt rib1 clavicula pecMinor nvPlexB nvUln|60 1470 15|75||G54.0
claviclefx|i|Fractura claviculae|Broken collarbone|Schlüsselbeinbruch|clavicula|95 1465 25|85||S42.0
acsep|i|Luxatio acromioclavicularis|Shoulder separation (AC joint)|Schultereckgelenksprengung|lgAC lgTrapezoid lgConoid clavicula scapula|172 1473 -22|75|g|S43.1 S43.5
scsprain|i|Distorsio sternoclavicularis|Breastbone–collarbone joint sprain|Verletzung des Brustbein-Schlüsselbein-Gelenks|lgSCant clavicula sternum|18 1448 36|50|g|S43.2 S43.6
shoulderdisl|i|Luxatio articulationis humeri|Shoulder dislocation|Schulterluxation (ausgekugelte Schulter)|humerus lgGlenohum scapula nvAx|170 1425 0|100||S43.0
shoulderinst|c|Instabilitas articulationis humeri|Shoulder instability|Schulterinstabilität|lgGlenohum humerus subscapularis|168 1420 5|90||M24.4
cufftear|i|Ruptura tendinum cuffae rotatorum|Rotator cuff tear|Rotatorenmanschettenriss|supraspinatus infraspinatus subscapularis teresMinor|172 1448 -15|100||S46.0 M75.1
impinge|c|Syndroma subacromiale|Shoulder impingement|Schulterimpingement (Engpasssyndrom)|supraspinatus lgCoracoacr scapula|172 1455 -14|95||M75.4
frozen|c|Capsulitis adhaesiva humeri|Frozen shoulder|Schultersteife (Frozen Shoulder)|lgGlenohum lgCoracohum humerus jcShould|170 1425 5|95||M75.0
calcific|c|Tendinitis calcarea humeri|Calcific tendinitis of the shoulder|Kalkschulter|supraspinatus|178 1450 -12|85||M75.3
shoulderoa|c|Omarthrosis|Shoulder osteoarthritis|Schulterarthrose|humerus scapula caHum caGlen|165 1425 -10|85||M19.0 M19.1
slap|i|Laesio labri glenoidalis superioris|SLAP tear (shoulder labrum)|SLAP-Läsion (Riss der Gelenklippe)|lbGlen scapula biceps|154 1432 -34|85||S43.4 M75.6
bicepsprox|i|Ruptura tendinis capitis longi bicipitis|Long biceps tendon tear|Riss der langen Bizepssehne|biceps lgTransHum|190 1378 18|80||S46.1
bicepstend|c|Tendinitis bicipitalis|Biceps tendinitis at the shoulder|Bizepssehnenentzündung|lgTransHum biceps shBiceps|186 1416 8|75||M75.2
humproxfx|i|Fractura humeri proximalis|Upper arm fracture near the shoulder|Oberarmkopfbruch|humerus|180 1410 -8|85||S42.2
humshaftfx|i|Fractura diaphysis humeri|Upper arm shaft fracture|Oberarmschaftbruch|humerus nvRad|225 1270 -15|110||S42.3
scapfx|i|Fractura scapulae|Shoulder blade fracture|Schulterblattbruch|scapula|105 1380 -85|85||S42.1
pectear|i|Ruptura musculi pectoralis majoris|Pec tear (pectoralis major)|Riss des großen Brustmuskels|pecMajor|150 1392 44|100|g|S29.0
costochondritis|c|Costochondritis|Costochondritis|Rippenknorpelentzündung|cartilage lgSternocost sternum rib3 rib4 rib5|28 1360 75|85||M94.0
tietze|c|Syndroma Tietze|Tietze syndrome|Tietze-Syndrom|cartilage rib2 rib3|28 1415 60|55||M94.0
sliprib|c|Syndroma costae labentis|Slipping rib syndrome|Syndrom der gleitenden Rippe|cartilage rib9 rib10 rib8|90 1190 60|75||M94.8
ribfx|i|Fractura costae|Broken rib|Rippenbruch|rib7 rib2 rib3 rib4 rib5 rib6 rib8 rib9 rib10 rib11 rib12|127 1272 -15|150||S22.3 S22.4
ribbruise|i|Contusio thoracis|Bruised ribs|Rippenprellung|rib6 rib4 rib5 rib7 rib8 rib9|122 1290 10|150||S20.2 S23.4
sternumfx|i|Fractura sterni|Breastbone fracture|Brustbeinbruch|sternum|0 1370 70|70||S22.2
intercost|i|Distensio musculorum intercostalium|Rib muscle strain (intercostal)|Zerrung der Zwischenrippenmuskeln|intercostExt intercostInt|110 1270 30|130|g|S29.0
sidestrain|i|Distensio musculi obliqui abdominis|Side strain|Zerrung der seitlichen Bauchmuskeln|obliquusExt obliquusInt|135 1130 20|95|g|S39.0
abstrain|i|Distensio musculi recti abdominis|Abdominal muscle strain|Bauchmuskelzerrung|rectusAbd transvAbd|30 1080 90|110|g|S39.0
upperback|c|Dorsalgia|Upper back pain|Schmerzen im oberen Rücken|trapezius rhomboid erector longissimus|45 1340 -95|130||M54.6
vertfx|i|Fractura vertebrae per compressionem|Compression fracture of the spine|Wirbelkörperbruch|T12 L1 T11 L2 T8|v:T12 0 0 -10|130||S22.0 S32.0 M48.5
lumbago|c|Lumbago|Acute low back pain (lumbago)|Hexenschuss (akuter Kreuzschmerz)|erector longissimus multifidus quadLumb L4 L5|35 1060 -80|120||M54.5
backstrain|i|Distensio musculorum dorsi|Low back strain|Zerrung der Rückenmuskeln|erector longissimus iliocostalis quadLumb|42 1090 -82|115|g|S39.0 S33.5
lumbdisc|c|Prolapsus disci lumbalis|Slipped disc in the lower back|Bandscheibenvorfall der Lendenwirbelsäule|dL4 dL5 dL3 dL2 dL1 L5 L4 sacrum nvPlexL nvSci nvCauda nvFem|v:L5 0 17 -20|110||M51.2 M51.1 S33.0
sciatica|c|Ischialgia|Sciatica|Ischias (Ischialgie)|piriformis gluteMax L5 sacrum nvSci nvPlexL nvTib nvFibC nvFibP nvFibS nvSur nvPlM nvPlL|75 930 -75|125||M54.3 M54.4
stenosis|c|Stenosis canalis vertebralis|Spinal stenosis|Spinalkanalstenose|L4 L3 L5 lgFlava nvCauda|v:L4 0 0 -32|105||M48.0
ddd|c|Osteochondrosis intervertebralis|Worn discs (degenerative disc disease)|Bandscheibenverschleiß|dL4 dL5 dL3 dL2 dL1 L4 L5|v:L4 0 -17 -10|110||M51.3 M42.1
facet|c|Spondylarthrosis|Facet joint arthritis|Facettengelenkarthrose|L4 L3 L5|v:L4 20 0 -32|95||M47.8
spondylolysis|c|Spondylolysis|Stress fracture of a vertebra (spondylolysis)|Spondylolyse (Wirbelbogenspalt)|L5 L4|v:L5 14 0 -32|90||M43.0 M48.4
listhesis|c|Spondylolisthesis|Slipped vertebra (spondylolisthesis)|Wirbelgleiten|L5 L4|v:L5 0 0 -10|95||M43.1
sij|c|Dysfunctio sacroiliaca|Sacroiliac joint pain|ISG-Syndrom (Kreuz-Darmbein-Gelenk)|lgSIpost lgSIint sacrum coxae|40 975 -80|80||M53.3 S33.6 M46.1
coccyxfx|i|Fractura coccygis|Bruised or broken tailbone|Steißbeinprellung oder -bruch|coccyx lgSacrococ|0 872 -72|60||S32.2 S30.0
coccydynia|c|Coccygodynia|Tailbone pain|Steißbeinschmerz|coccyx lgSacrococ coccygeus|0 875 -74|60||M53.3
pelvisfx|i|Fractura pelvis|Pelvic fracture|Beckenbruch|coxae sacrum|75 960 0|135||S32.1 S32.3 S32.4 S32.5 S32.8
asisfx|i|Fractura avulsiva spinae iliacae|Pelvic avulsion fracture (front of hip)|Abrissbruch am vorderen Darmbeinstachel|coxae sartorius rectusFem tfl|112 990 45|75||S32.3
ischfx|i|Fractura avulsiva tuberis ischiadici|Sit bone avulsion fracture|Abrissbruch am Sitzbeinhöcker|coxae bicepsFem semitend|65 868 -45|65||S32.8
hippointer|i|Contusio cristae iliacae|Hip pointer (bruised hip bone)|Beckenkammprellung|coxae obliquusExt tfl|125 1035 15|75||S30.0
hipfx|i|Fractura colli femoris|Hip fracture|Schenkelhalsbruch|femur|125 920 0|95||S72.0 S72.1 S72.2
hipstress|i|Fractura e fatigatione colli femoris|Stress fracture of the hip|Ermüdungsbruch des Schenkelhalses|femur|115 922 8|80||M84.3
hipoa|c|Coxarthrosis|Hip osteoarthritis|Hüftarthrose|femur coxae caHipF caHipA|92 926 8|100||M16.1 M16.5
hiplabrum|i|Ruptura labri acetabularis|Hip labral tear|Riss der Hüftgelenklippe|lbAcet coxae femur lgTransAcet|92 935 25|90||S73.1 M24.1
fai|c|Impingement femoroacetabulare|Hip impingement (FAI)|Hüftimpingement (FAI)|femur coxae caHipF caHipA|98 935 22|90||M24.8
avn|c|Necrosis avascularis capitis femoris|Loss of blood supply to the hip (avascular necrosis)|Hüftkopfnekrose|femur|92 925 5|85||M87.0 M87.2
gtps|c|Bursitis trochanterica|Outer hip pain (trochanteric bursitis)|Schleimbeutelentzündung an der Hüftaußenseite|femur gluteMed gluteMin itb buTroch|153 912 -10|85||M70.6 M76.0
snaphip|c|Coxa saltans|Snapping hip|Schnappende Hüfte|tfl itb iliopsoas psoas|146 930 20|85||R29.4
piriformis|c|Syndroma musculi piriformis|Piriformis syndrome (deep buttock pain)|Piriformis-Syndrom|piriformis obtInt gluteMax nvSci|85 925 -60|80||G57.0
meralgia|c|Meralgia paraesthetica|Numb or burning outer thigh (meralgia paresthetica)|Meralgia paraesthetica|tfl sartorius lgInguinal vastusLat nvLFC|135 900 50|120||G57.1
groinstrain|i|Distensio musculorum adductorum|Groin strain (adductors)|Adduktorenzerrung (Leistenzerrung)|addLong addBrev gracilis pectineus addMag|45 850 45|95|g|S76.2
sportshernia|c|Pubalgia athletica|Sports hernia (athletic groin pain)|Sportlerleiste|lgInguinal obliquusExt transvAbd rectusAbd|40 935 62|70||S39.0
osteitispubis|c|Osteitis pubis|Osteitis pubis|Schambeinentzündung|lgSymph coxae addLong|5 903 45|60||M86.9
hipflexor|i|Distensio musculi iliopsoatis|Hip flexor strain|Hüftbeugerzerrung|iliopsoas psoas iliacus rectusFem|80 925 60|80|g|S76.0
hamstring|i|Distensio musculorum ischiocruralium|Hamstring strain|Zerrung oder Riss der hinteren Oberschenkelmuskeln|bicepsFem semitend semimemb|100 700 -65|175|g|S76.3
hamtend|c|Tendinopathia ischiocruralis proximalis|High hamstring tendinopathy|Sehnenreizung am Sitzbein|coxae semitend bicepsFem semimemb lgSacrotub|65 868 -45|70||M76.8
quadstrain|i|Distensio musculi quadricipitis|Quadriceps strain|Zerrung der vorderen Oberschenkelmuskeln|rectusFem vastusLat vastusMed vastInt|110 710 65|170|g|S76.1
quadcont|i|Contusio femoris|Dead leg (thigh bruise)|Pferdekuss (Oberschenkelprellung)|vastusLat rectusFem vastInt itb|145 700 45|150||S70.1
femurfx|i|Fractura femoris|Thigh bone fracture|Oberschenkelbruch|femur|115 700 5|170||S72.3
quadtendon|i|Ruptura tendinis quadricipitis|Quadriceps tendon rupture|Quadrizepssehnenriss|rectusFem patella|100 555 48|65||S76.1
acl|i|Ruptura ligamenti cruciati anterioris|ACL tear (front cruciate ligament)|Riss des vorderen Kreuzbands|lgACL|104 500 -8|80|g|S83.5
pcl|i|Ruptura ligamenti cruciati posterioris|PCL tear (back cruciate ligament)|Riss des hinteren Kreuzbands|lgPCL|96 495 -20|75|g|S83.5
mcl|i|Laesio ligamenti collateralis tibialis|MCL sprain or tear (inner knee)|Innenbandverletzung am Knie|lgMCL|62 490 -6|65|g|S83.4
lcl|i|Laesio ligamenti collateralis fibularis|LCL sprain or tear (outer knee)|Außenbandverletzung am Knie|lgLCL|141 490 -18|60|g|S83.4
menmed|i|Laesio menisci medialis|Inner meniscus tear|Innenmeniskusriss|lgMenMed|72 492 -4|70||S83.2 M23.2
menlat|i|Laesio menisci lateralis|Outer meniscus tear|Außenmeniskusriss|lgMenLat|132 492 -5|65||S83.2 M23.2
patdisl|i|Luxatio patellae|Kneecap dislocation|Kniescheibenverrenkung|patella lgMPFL lgRetMed|100 518 35|70||S83.0 M22.0 M22.1
patfx|i|Fractura patellae|Broken kneecap|Kniescheibenbruch|patella|100 516 36|60||S82.0
tibplateau|i|Fractura capitis tibiae|Shin bone fracture at the knee (tibial plateau)|Schienbeinkopfbruch|tibia|100 470 -2|70||S82.1
pfps|c|Syndroma patellofemorale|Kneecap pain (patellofemoral pain)|Patellofemorales Schmerzsyndrom|patella femur vastusMed lgRetMed|100 520 30|70||M22.2
jumper|c|Tendinopathia ligamenti patellae|Jumper’s knee (patellar tendinopathy)|Springerknie (Patellaspitzensyndrom)|patLig patella|100 488 48|55||M76.5
osgood|c|Apophysitis tuberositatis tibiae|Osgood-Schlatter disease (growing years)|Morbus Osgood-Schlatter (Wachstumsalter)|tibia patLig|100 448 38|55||M92.5
slj|c|Apophysitis poli inferioris patellae|Sinding-Larsen-Johansson syndrome (growing years)|Sinding-Larsen-Johansson-Syndrom (Wachstumsalter)|patella patLig|100 498 42|45||M92.4
itbs|c|Syndroma tractus iliotibialis|IT band syndrome (runner’s knee, outer side)|Läuferknie (Tractus-Syndrom)|itb|148 515 -5|65||M76.3
kneeoa|c|Gonarthrosis|Knee osteoarthritis|Kniearthrose|femur tibia patella lgMenMed lgMenLat caKnF caKnT caPat|100 494 0|95||M17.1 M17.3
baker|c|Cysta poplitea|Baker’s cyst (back of the knee)|Bakerzyste (Kniekehlenzyste)|gastrocM semimemb popliteus gastrocL|82 495 -48|60||M71.2
pesans|c|Bursitis anserina|Pes anserine bursitis (inner knee)|Pes-anserinus-Reizung|buAns tibia gracilis semitend sartorius|78 448 8|55||M70.5
prepat|c|Bursitis praepatellaris|Housemaid’s knee (prepatellar bursitis)|Schleimbeutelentzündung vor der Kniescheibe|buPrepat patella patLig|100 518 46|45||M70.4
hoffa|c|Syndroma Hoffa|Fat pad irritation (Hoffa)|Hoffa-Syndrom (Fettkörperreizung)|patLig tibia|100 485 32|50||M79.4
plica|c|Syndroma plicae mediopatellaris|Plica syndrome (inner knee fold)|Plica-Syndrom|vastusMed lgRetMed patella|78 515 25|45||M67.8
ocd|c|Osteochondritis dissecans|Loose cartilage and bone (osteochondritis dissecans)|Osteochondrosis dissecans|femur caKnF|85 505 0|60||M93.2
calfstrain|i|Distensio musculi gastrocnemii|Calf strain|Wadenzerrung oder Muskelfaserriss|gastrocM gastrocL soleus plantaris|90 390 -55|115|g|S86.1
shin|c|Periostitis tibialis|Shin splints|Schienbeinkantensyndrom|tibia tibPost soleus tibAnt|85 240 0|125||M76.8 S86.2
tibstress|i|Fractura e fatigatione tibiae|Stress fracture of the shin|Ermüdungsbruch des Schienbeins|tibia|90 260 10|120||M84.3
tibfx|i|Fractura cruris|Lower leg fracture|Unterschenkelbruch|tibia fibula|102 250 0|140||S82.2 S82.4
compart|c|Syndroma compartimenti|Compartment syndrome of the lower leg|Kompartmentsyndrom des Unterschenkels|tibAnt edl fibularis faCrur siCrAnt siCrPost fdCrur|112 300 20|115||T79.6
mushern|c|Hernia musculi|Muscle bulging through its fascia (muscle hernia)|Muskelhernie (Muskel wölbt sich durch die Faszie)|tibAnt faCrur|112 220 25|90||M62.8
achrupt|i|Ruptura tendinis calcanei|Achilles tendon rupture|Achillessehnenriss|achilles|100 110 -52|75||S86.0
achtend|c|Tendinopathia tendinis calcanei|Achilles tendinopathy|Achillessehnenreizung|achilles|100 100 -53|75||M76.6
anklesprain|i|Distorsio ligamentorum lateralium tarsi|Ankle sprain (outer ligaments)|Verstauchter Knöchel (Außenbandverletzung)|lgATFL lgCFL lgPTFL|122 72 -8|70|g|S93.4 S93.2
deltsprain|i|Distorsio ligamenti deltoidei|Inner ankle sprain|Innenbandverletzung am Sprunggelenk|lgDeltoid|80 75 -8|55|g|S93.4 S93.2
highankle|i|Laesio syndesmosis tibiofibularis|High ankle sprain (syndesmosis)|Syndesmosenverletzung|lgTibfibA lgTibfibP lgMembCru|113 105 -8|65|g|S93.4 S93.2
anklefx|i|Fractura malleoli|Broken ankle|Knöchelbruch (Sprunggelenkfraktur)|fibula tibia|122 82 -18|75||S82.3 S82.5 S82.6 S82.8
tibpostd|c|Dysfunctio tendinis tibialis posterioris|Inner ankle tendon problem (tibialis posterior)|Tibialis-posterior-Syndrom|tibPost shTibPost|82 72 -18|55||M76.8
peroneal|c|Tendinopathia fibularis|Outer ankle tendon problem (peroneal)|Peronealsehnenreizung|fibBrev fibularis shFib|130 72 -30|55||M76.7 S86.3
tarsaltun|c|Syndroma tunnelis tarsi|Tarsal tunnel syndrome|Tarsaltunnelsyndrom|lgRetFlexF fhl fdl nvTib nvPlM nvPlL|82 62 -32|50||G57.5
plantarf|c|Fasciitis plantaris|Plantar fasciitis (heel spur pain)|Plantarfasziitis (Fersensporn)|plantar calcaneus|98 18 -35|75||M72.2 M77.3
sever|c|Apophysitis calcanei|Sever’s disease (growing years)|Morbus Sever (Wachstumsalter)|calcaneus achilles|102 38 -66|50||M92.6
heelbruise|i|Contusio calcis|Bruised heel|Fersenprellung|calcaneus|102 20 -55|50||S90.3
calcfx|i|Fractura calcanei|Heel bone fracture|Fersenbeinbruch|calcaneus|102 42 -35|65||S92.0
talusfx|i|Fractura tali|Ankle bone (talus) fracture|Sprungbeinbruch|talus|100 72 0|55||S92.1
navstress|i|Fractura e fatigatione ossis navicularis|Stress fracture of the navicular|Ermüdungsbruch des Kahnbeins (Fuß)|naviculare|91 60 36|45||M84.3
lisfranc|i|Laesio articulationis Lisfranci|Lisfranc injury (midfoot)|Lisfranc-Verletzung (Mittelfuß)|lgLisfranc lgTMT mt2 cuneiforme1|92 48 62|50||S93.3 S93.6
jones|i|Fractura basis ossis metatarsalis V|Jones fracture (outer foot)|Jones-Fraktur (5. Mittelfußknochen)|mt5|130 34 54|45||S92.3
mtstress|i|Fractura e fatigatione ossis metatarsalis|Metatarsal stress fracture|Ermüdungsbruch des Mittelfußknochens (Marschfraktur)|mt2 mt3 mt4|100 32 90|55||M84.3
morton|c|Neuralgia Morton|Morton’s neuroma|Morton-Neurom|lgMTdeep mt3 mt4 nvPlM nvPlL|122 14 110|40||G57.6
metatarsalgia|c|Metatarsalgia|Pain in the ball of the foot (metatarsalgia)|Vorfußschmerz (Metatarsalgie)|mt2 mt3 lgMTdeep|104 14 112|50||M77.4
bunion|c|Hallux valgus|Bunion|Hallux valgus (Ballenzeh)|mt1 tp1p|70 20 114|40||M20.1
rigidus|c|Hallux rigidus|Stiff big toe (hallux rigidus)|Großzehenarthrose (Hallux rigidus)|mt1 tp1p|79 22 114|40||M20.2
turftoe|i|Distorsio articulationis metatarsophalangeae I|Turf toe|Verstauchtes Großzehengrundgelenk|lgMTP mt1 tp1p|78 12 114|40|g|S93.5
sesamoid|c|Sesamoiditis|Sesamoiditis (under the big toe)|Sesambeinentzündung|sesFm sesFl fhb mt1|79 8 108|35||M77.5
toefx|i|Fractura digiti pedis|Broken toe|Zehenbruch|tp5p tp1p tp1d tp2p tp3p tp4p|140 14 125|85||S92.4 S92.5
gout|c|Podagra|Gout of the big toe|Gicht am Großzehengelenk|mt1 tp1p|76 20 116|38||M10.0 M10.9
elbowdisl|i|Luxatio cubiti|Elbow dislocation|Ellenbogenverrenkung|ulna humerus radius|275 1130 -22|80||S53.1
suprafx|i|Fractura supracondylaris humeri|Upper arm fracture just above the elbow|Oberarmbruch am Ellenbogen|humerus|272 1160 -22|70||S42.4
olecfx|i|Fractura olecrani|Point of the elbow fracture (olecranon)|Ellenhakenbruch|ulna|270 1135 -48|60||S52.0
radheadfx|i|Fractura capitis radii|Radial head fracture|Speichenköpfchenbruch|radius|302 1110 -14|60||S52.1
tenniselbow|c|Epicondylitis lateralis humeri|Tennis elbow|Tennisarm|ecrb ecr extDig humerus|300 1128 -25|70||M77.1
golferelbow|c|Epicondylitis medialis humeri|Golfer’s elbow|Golferarm|fcr pronator fcu humerus|250 1125 -20|65||M77.0
uclelbow|i|Laesio ligamenti collateralis ulnaris cubiti|Thrower’s elbow (inner ligament tear)|Innenbandverletzung am Ellenbogen|lgUCLelb|256 1122 -20|60|g|S53.3
littleleague|c|Apophysitis epicondyli medialis|Little league elbow (growing years)|Werferellenbogen (Wachstumsalter)|humerus lgUCLelb|252 1135 -24|55||M92.0
olecbursitis|c|Bursitis olecrani|Elbow bursitis|Schleimbeutelentzündung am Ellenbogen|buOlec ulna triceps|270 1130 -54|55||M70.2
cubital|c|Syndroma sulci nervi ulnaris|Cubital tunnel syndrome (funny bone nerve)|Kubitaltunnelsyndrom (Sulcus-ulnaris-Syndrom)|humerus fcu ulna nvUln|256 1125 -38|55||G56.2
bicepsdist|i|Ruptura tendinis distalis bicipitis|Biceps tendon tear at the elbow|Riss der unteren Bizepssehne|biceps radius|288 1110 5|65||S46.2
bicepsstrain|i|Distensio musculi bicipitis|Biceps strain|Bizepszerrung|biceps brachialis|225 1250 25|105|g|S46.2
tricepsstrain|i|Distensio musculi tricipitis|Triceps strain|Trizepszerrung|triceps|230 1250 -55|105|g|S46.3
forearmfx|i|Fractura antebrachii|Forearm fracture|Unterarmbruch|radius ulna|315 1010 -10|115||S52.2 S52.3 S52.4
forearmstrain|i|Distensio musculorum antebrachii|Forearm strain|Unterarmzerrung|extDig ecr fcr fds brachiorad|345 1040 -25|105|g|S56.1 S56.2 S56.4 S56.5
colles|i|Fractura radii distalis|Broken wrist (distal radius)|Speichenbruch am Handgelenk|radius|345 900 5|55||S52.5 S52.6
scaphoidfx|i|Fractura ossis scaphoidei|Scaphoid fracture|Kahnbeinbruch (Hand)|scaphoideum|356 874 20|45||S62.0
wristsprain|i|Distorsio carpi|Wrist sprain|Handgelenkverstauchung|lgScapholun lgRCpalm lgRCdors|345 878 10|55|g|S63.5
tfcc|i|Laesio disci ulnocarpalis (TFCC)|TFCC tear (little-finger side of the wrist)|TFCC-Riss (ellenseitiges Handgelenk)|lgTFCC lgUCLwr|330 885 0|45||S63.3
carpaltunnel|c|Syndroma canalis carpi|Carpal tunnel syndrome|Karpaltunnelsyndrom|lgFlexRet fds nvMed|342 862 22|55||G56.0
dequervain|c|Tendovaginitis stenosans de Quervain|De Quervain’s tenosynovitis (thumb side of the wrist)|Tendovaginitis de Quervain|apl epb shWristA|358 890 18|50||M65.4
ganglion|c|Ganglion carpi|Ganglion cyst|Ganglion (Überbein)|lgScapholun lgRCdors|352 868 6|50||M67.4
thumboa|c|Rhizarthrosis|Arthritis at the base of the thumb|Daumensattelgelenkarthrose (Rhizarthrose)|trapezium mc1|362 865 26|45||M18.1 M18.3
boxer|i|Fractura colli ossis metacarpalis V|Boxer’s fracture|Boxerfraktur (5. Mittelhandknochen)|mc5|333 798 3|45||S62.3
mcfx|i|Fractura ossis metacarpalis|Broken hand (metacarpal)|Mittelhandbruch|mc3 mc2 mc4 mc1|362 820 18|55||S62.3
skier|i|Laesio ligamenti collateralis ulnaris pollicis|Skier’s thumb|Skidaumen|lgThumbUCL|384 838 48|45|g|S63.4
trigger|c|Digitus saltans|Trigger finger|Schnappfinger (schnellender Finger)|tsA1 tsPoA1 lgPalmar fdp fds shDigH shFlexH|355 790 24|60||M65.3
dupuytren|c|Contractura Dupuytren|Dupuytren’s contracture|Dupuytren-Kontraktur (Morbus Dupuytren)|mc4 mc5 palmaris fds|350 806 16|50||M72.0
mallet|i|Digitus malleus|Mallet finger|Hammerfinger (Strecksehnenabriss)|lgDIP extDig fp3d fp2d fp4d|372 718 32|60||M20.0 S66.3
jersey|i|Avulsio tendinis flexoris digitorum profundi|Jersey finger|Abriss der tiefen Beugesehne (Jersey-Finger)|fdp fp4d fp3d|360 712 34|55||S66.1
fingerfx|i|Fractura phalangis manus|Broken finger|Fingerbruch|fp3p fp2p fp4p fp5p fp1p fp3m|370 755 32|75||S62.5 S62.6
fingersprain|i|Distorsio digiti manus|Jammed or sprained finger|Verstauchter Finger|lgPIP lgMCP lgDIP|370 745 33|75|g|S63.6
handoa|c|Arthrosis digitorum|Finger osteoarthritis|Fingerarthrose|lgDIP lgPIP fp3m fp2m|374 730 36|65||M15.1 M15.2 M19.0
postconc|c|Syndroma postcommotionale|Lasting symptoms after a concussion|Anhaltende Beschwerden nach Gehirnerschütterung|os_frontale os_parietale os_temporale os_occipitale|0 1775 50|140|r|F07.2 G44.3
trigem|c|Neuralgia trigeminalis|Trigeminal neuralgia (facial nerve pain)|Trigeminusneuralgie|maxilla mandibula os_zygomaticum masseter nvTrig|32 1655 55|60|r|G50.0
blackeye|i|Contusio regionis orbitalis|Black eye|Blaues Auge (Veilchen)|orbOculi os_frontale os_zygomaticum|32 1690 74|45||S00.1 S05.1
tooth|i|Fractura vel luxatio dentis|Broken or knocked-out tooth|Abgebrochener oder ausgeschlagener Zahn|maxilla mandibula orbOris|6 1636 76|40||S02.5 S03.2
neckstrain|i|Distensio musculorum colli|Neck muscle strain|Zerrung der Nackenmuskeln|splenius scm semispCap trapezius levatorScap|38 1560 -50|85|g|S16
stinger|i|Laesio plexus brachialis|Stinger or burner (arm nerve stretch)|Stinger (Überdehnung des Armnervengeflechts)|scalAnt scalMed C6 C5 nvPlexB|42 1470 5|65|r|S14.3
cervspond|c|Spondylosis cervicalis|Neck arthritis (cervical spondylosis)|Verschleiß der Halswirbelsäule|C6 C5 C4 C7 dC5 dC6 dC4 dC7 dC3 dC2|v:C6 5 0 -8|75||M47.8 M47.2 M50.3
shouldersprain|i|Distorsio articulationis humeri|Shoulder sprain|Schulterverstauchung|lgGlenohum lgCoracohum|170 1428 5|80|g|S43.4
shoulderburs|c|Bursitis subacromialis|Shoulder bursitis|Schleimbeutelentzündung der Schulter|buSubacr supraspinatus deltoid lgCoracoacr|176 1456 -10|80||M75.5
acoa|c|Arthrosis acromioclavicularis|Arthritis of the AC joint (top of the shoulder)|Schultereckgelenkarthrose|lgAC clavicula scapula|172 1474 -22|60||M19.0 M19.1
radialpalsy|c|Paresis nervi radialis|Radial nerve palsy (wrist drop)|Radialisparese (Fallhand)|humerus triceps extDig nvRad|238 1240 -25|90|r|G56.3 S44.2
pulledelbow|i|Subluxatio capitis radii|Pulled elbow (small children)|Kindermädchen-Ellenbogen (Chassaignac)|lgAnnulare radius|300 1112 -14|50|r|S53.0
elbowsprain|i|Distorsio cubiti|Elbow sprain|Ellenbogenverstauchung|lgRCLelb lgUCLelb|302 1126 -22|65|g|S53.4 S53.2
elbowoa|c|Arthrosis cubiti|Elbow osteoarthritis|Ellenbogenarthrose|ulna humerus radius caElbH caElbU caElbR|275 1130 -25|65|r|M19.0 M19.1
wristoa|c|Arthrosis carpi|Wrist osteoarthritis|Handgelenkarthrose|radius scaphoideum lunatum caWrR caWrC|346 886 10|50|r|M19.0 M19.1
wristtendon|c|Tendovaginitis carpi|Irritated wrist tendons (tenosynovitis)|Sehnenscheidenentzündung am Handgelenk|lgExtRet extDig ecr fcr shWristB shWristC shWristD shWristE shWristF shFlexH|340 895 -12|60||M65.8 M70.0 M77.2
slligament|i|Ruptura ligamenti scapholunati|Torn wrist ligament (scapholunate)|Riss des SL-Bands am Handgelenk|lgScapholun lgLunotriq|350 872 10|42|gr|S63.3
carpalfx|i|Fractura ossium carpi|Fracture of another wrist bone|Bruch eines anderen Handwurzelknochens|hamatum triquetrum trapezium capitatum lunatum pisiforme|338 860 6|45|r|S62.1
wristdisl|i|Luxatio carpi|Wrist dislocation|Handgelenkverrenkung|lunatum capitatum radius|348 874 13|45|r|S63.0
bennett|i|Fractura Bennett|Broken thumb base (Bennett’s fracture)|Bennett-Fraktur (Daumenbasis)|mc1 trapezium|364 860 32|42|r|S62.2
fingerdisl|i|Luxatio digiti manus|Dislocated finger|Verrenkter Finger|fp3m fp2m fp4m fp5m fp3p fp1d|378 738 38|75||S63.1
fingertip|i|Contusio phalangis distalis manus|Crushed fingertip or bruised nail|Gequetschte Fingerkuppe oder Bluterguss unter dem Nagel|fp3d fp2d fp4d fp5d fp1d|378 700 48|50||S67.0 S60.1
pulleyinj|i|Ruptura vaginae fibrosae digiti manus|Finger pulley injury (climber’s finger)|Ringbandverletzung (Kletterfinger)|tsA2 tsA4 tsA3 tsA1 tsCru shDigH fdp fds|h:112 12 8|55|g|S63.4
handtendon|i|Laesio tendinum manus|Cut or torn hand tendon|Verletzte Handsehne|fds fdp fpl epl extDig|358 815 24|70|r|S66.0 S66.1 S66.2 S66.3 S66.4 S66.5
backsprain|i|Distorsio columnae thoracicae|Upper back sprain or strain|Zerrung im oberen Rücken|trapezius rhomboid longissimus|40 1330 -95|120|g|S23.3 S29.0
intercostneur|c|Neuralgia intercostalis|Nerve pain along a rib|Interkostalneuralgie|intercostInt intercostExt rib7 rib5 rib6 rib8 nvInt|115 1290 30|130|r|G58.0
scheuermann|c|Morbus Scheuermann|Scheuermann’s disease (growing years)|Morbus Scheuermann (Wachstumsalter)|T8 T7 T9 T10|v:T8 0 0 -15|120|r|M42.0
kyphosis|c|Kyphosis|Rounded upper back (kyphosis)|Rundrücken (Kyphose)|T6 T5 T7 T4 erector|v:T6 0 0 -20|120|r|M40.0 M40.2
scoliosis|c|Scoliosis|Scoliosis (curved spine)|Skoliose|T9 T10 T8 L1 L2|v:T9 0 0 -15|160||M41.1 M41.2
ankspond|c|Spondylitis ankylosans|Ankylosing spondylitis|Morbus Bechterew|sacrum lgSIpost L5 L4 lgLongAnt|0 975 -60|130|r|M45
diastasis|c|Diastasis musculorum rectorum|Separated belly muscles (diastasis recti)|Rektusdiastase|rectusAbd|10 1060 88|100|r|M62.0
inghernia|c|Hernia inguinalis|Groin hernia (inguinal or femoral)|Leisten- oder Schenkelhernie|lgInguinal obliquusExt transvAbd nvIlio|42 938 60|65||K40.9 K41.9
hipdisl|i|Luxatio coxae|Hip dislocation|Hüftverrenkung|femur coxae|92 925 5|95|r|S73.0
hipsprain|i|Distorsio coxae|Hip sprain|Hüftverstauchung|lgIliofem lgPubofem lgIschiofem|115 930 26|85|gr|S73.1
irritablehip|c|Synovitis transitoria coxae|Irritable hip (children)|Hüftschnupfen (Kinder)|femur lgIliofem|96 928 8|85|r|M67.3
perthes|c|Morbus Perthes|Perthes disease (children)|Morbus Perthes (Kinder)|femur|92 928 5|80|r|M91.1
sufe|c|Epiphyseolysis capitis femoris|Slipped growth plate of the hip (growing years)|Hüftkopflösung (Wachstumsalter)|femur|98 926 6|80|r|M93.0
psoastend|c|Tendinitis musculi psoas|Hip flexor tendon irritation|Reizung der Hüftbeugersehne|iliopsoas psoas iliacus|76 915 60|70|r|M76.1
ischburs|c|Bursitis ischiadica|Sit bone bursitis|Schleimbeutelentzündung am Sitzbein|buIsch coxae gluteMax lgSacrotub|65 866 -45|60|r|M70.7
myositisoss|c|Myositis ossificans traumatica|Bone forming in a bruised muscle|Verknöcherung nach Muskelprellung|vastInt rectusFem vastusLat brachialis|118 720 35|130|r|M61.0
distfemur|i|Fractura femoris distalis|Thigh bone fracture just above the knee|Oberschenkelbruch über dem Knie|femur|102 550 0|70|r|S72.4
kneedisl|i|Luxatio genus|Knee dislocation|Kniegelenkverrenkung|tibia femur lgACL lgPCL|100 485 0|80|r|S83.1
kneecart|i|Ruptura cartilaginis articularis genus|Knee cartilage damage|Knorpelschaden im Knie|femur patella tibia caKnF caKnT caPat|100 502 12|75||S83.3
kneesprain|i|Distorsio genus|Knee sprain|Knieverstauchung|lgRetMed lgRetLat lgMCL lgPopObl|72 500 18|75|g|S83.6
chondromal|c|Chondromalacia patellae|Softened kneecap cartilage|Chondromalazie der Kniescheibe|patella caPat|100 518 26|55|r|M22.4
kneeloose|c|Corpus liberum genus|Loose body in the knee|Freier Gelenkkörper im Knie|femur tibia|100 502 0|60|r|M23.4
kneeinst|c|Instabilitas genus|Unstable knee|Instabiles Knie|lgACL lgPCL lgMCL lgLCL|104 500 -8|70|r|M23.5
pseudogout|c|Chondrocalcinosis genus|Pseudogout (knee)|Pseudogicht (Knie)|lgMenMed lgMenLat femur|74 492 -4|75|r|M11.2
bell|c|Paresis nervi facialis|Facial nerve palsy (Bell’s palsy)|Gesichtslähmung (Fazialisparese)|nvFac|58 1640 8|70|r|G51.0
footdrop|c|Paresis nervi fibularis communis|Peroneal nerve palsy (foot drop)|Peroneusparese (Fußheberschwäche)|fibula fibularis tibAnt nvFibC nvFibP nvFibS|134 450 -15|60|r|G57.3 M21.3
ankledisl|i|Luxatio talocruralis|Ankle dislocation|Sprunggelenkverrenkung|talus tibia fibula|102 80 -8|60|r|S93.0
ankleinst|c|Instabilitas articulationis talocruralis|Unstable ankle|Instabiles Sprunggelenk|lgATFL lgCFL|120 76 -8|60||M25.3 M24.2
ankleoa|c|Arthrosis talocruralis|Ankle osteoarthritis|Sprunggelenkarthrose|talus tibia caAnkA caAnkT|100 84 -6|60|r|M19.0 M19.1
footsprain|i|Distorsio pedis|Foot sprain|Fußverstauchung|lgTMT lgBifurc lgTaloNav|104 54 50|60|g|S93.6
tarsalfx|i|Fractura ossium tarsi|Midfoot bone fracture|Fußwurzelbruch|cuboideum naviculare cuneiforme1 cuneiforme2 cuneiforme3|116 44 36|50|r|S92.2
mtfx|i|Fractura ossis metatarsalis|Broken metatarsal|Mittelfußbruch|mt3 mt2 mt4 mt5 mt1|110 32 86|60||S92.3
toedisl|i|Luxatio digiti pedis|Dislocated toe|Verrenkte Zehe|tp2p tp3p tp4p tp5p tp1p|100 16 130|65|r|S93.1
toenail|i|Contusio unguis pedis|Bruised toenail|Bluterguss unter dem Zehennagel|tp1d tp2d tp3d|80 16 168|40||S90.2
hammertoe|c|Digitus malleus pedis|Hammer toe|Hammerzehe|tp2p tp2m tp3p tp4p|102 14 148|45||M20.4 M20.5
flatfoot|c|Pes planus|Flat foot|Plattfuß|lgSpring naviculare plantar abdHall|90 48 25|60||M21.4
mastalgia|c|Mastodynia|Breast pain|Brustdrüsenschmerz (Mastodynie)|skin|s:88 1290 0|75|F|N64.4
breastlump|c|Nodulus mammae|Lump in the breast|Knoten in der Brust|skin|s:86 1294 0|75||N63
mastitis|c|Mastitis|Inflamed breast (mastitis)|Brustdrüsenentzündung (Mastitis)|skin|s:90 1286 0|75|F|N61 O91.2
dysmen|c|Dysmenorrhoea|Period pain|Regelschmerzen|skin|s:0 955 0|90|F|N94.6
cystitis|c|Cystitis|Bladder infection (UTI)|Blasenentzündung (Harnwegsinfekt)|skin|s:0 935 0|75||N30.9 N39.0
endomet|c|Endometriosis|Endometriosis|Endometriose|skin|s:4 942 0|90|F|N80.9
fibroid|c|Uterus myomatosus|Fibroids in the womb|Myome der Gebärmutter|skin|s:0 962 0|80|F|D25.9
ovcyst|c|Cystis ovarii|Ovarian cyst|Eierstockzyste|skin|s:52 965 0|80|F|N83.2
ovul|c|Dolor intermenstrualis|Ovulation pain|Mittelschmerz (Eisprung)|skin|s:52 962 0|70|F|N94.0
pid|c|Adnexitis|Pelvic inflammatory disease (PID)|Eileiter- und Eierstockentzündung (Beckenentzündung)|skin|s:32 948 0|90|F|N73.9
ectopic|c|Graviditas ectopica|Pregnancy outside the womb (ectopic)|Eileiterschwangerschaft|skin|s:45 952 0|90|Fr|O00.9
pgp|c|Instabilitas cinguli pelvici in graviditate|Pelvic girdle pain in pregnancy|Beckenringschmerz in der Schwangerschaft|lgSymph lgSIpost lgPubInf|3 905 45|80|F|O26.7
prolapse|c|Descensus genitalis|Pelvic organ prolapse|Gebärmutter- oder Scheidensenkung|skin|s:0 886 0|60|F|N81.9
torsion|c|Torsio testis|Twisted testicle (torsion)|Hodenverdrehung (Hodentorsion)|skin|s:22 888 0|60|M|N44
epididym|c|Epididymitis|Inflamed epididymis (at the testicle)|Nebenhodenentzündung|skin|s:24 886 0|60|M|N45.9
dvt|c|Thrombosis venae profundae cruris|Blood clot in a deep leg vein (DVT)|Tiefe Beinvenenthrombose|vvTibP vvPop vvFem vvIl gastrocM gastrocL soleus|96 380 -42|120||I80.1 I80.2
armdvt|c|Thrombosis venae axillaris sive subclaviae|Blood clot in a deep arm vein|Tiefe Armvenenthrombose|vvSubcl vvBas|118 1414 14|110|r|I80.8
phlebitis|c|Thrombophlebitis superficialis|Inflamed surface vein (phlebitis)|Oberflächliche Venenentzündung|vvSaphM vvSaphP vvCeph vvBas|64 350 0|100||I80.0 I80.8
varices|c|Varices|Varicose veins|Krampfadern|vvSaphM vvSaphP|66 300 0|110||I83.9
pad|c|Morbus arteriarum periphericarum|Narrowed leg arteries (PAD)|Durchblutungsstörung der Beine (PAVK, Schaufensterkrankheit)|vaPop vaFem vaTibA vaTibP vaIl gastrocM gastrocL|89 440 -38|130||I70.2 I73.9
artocc|c|Occlusio arteriae acuta|Suddenly blocked leg or arm artery|Plötzlicher Arterienverschluss an Bein oder Arm|vaFem vaPop vaIl vaTibA vaTibP vaBrach vaRad vaUln vaAx|74 900 48|110|r|I74.3 I74.2 I74.5
aaa|c|Aneurysma aortae abdominalis|Widened belly artery (aortic aneurysm)|Bauchaortenaneurysma|vaAortaAb|3 1080 0|110|r|I71.4 I71.3
aodiss|c|Dissectio aortae|Tear in the wall of the main artery (aortic dissection)|Aortendissektion (Einriss der Hauptschlagader)|vaAorta vaAortaAb|8 1360 -20|120|r|I71.0
cervdiss|c|Dissectio arteriae carotidis sive vertebralis|Tear in the wall of a neck artery (dissection)|Einriss in der Wand einer Halsschlagader (Dissektion)|vaCar vaVert|28 1560 -4|85|r|I72.0 I72.6
gcart|c|Arteriitis temporalis|Inflamed temple artery (giant cell arteritis)|Entzündung der Schläfenarterie (Riesenzellarteriitis)|vaTemp temporalis|68 1705 5|60|r|M31.5 M31.6
prostatitis|c|Prostatitis|Inflamed prostate|Prostataentzündung|skin|s:0 886 0|62|M|N41.9 N41.0 N41.1`;
export const INJ = {};
for (const l of IROWS.trim().split('\n')) {
  const [id, k, la, en, de, st, at, reach, f, icd] = l.split('|');
  INJ[id] = {
    k,
    n: [la, en, de],
    st: st.split(' '),
    at: point(at),
    reach: +reach / 1000,
    g: f.includes('g'),
    rare: f.includes('r'),
    sx: f.includes('F') ? 'f' : f.includes('M') ? 'm' : '',
    icd: icd.split(' '),
  };
}
/** Pain that is often felt away from its cause: offered on the skin and the muscles of these areas too. */
export const FELT = {
  rThF: ['dvt'],
  rThB: ['dvt', 'sciatica'],
  rKneeB: ['sciatica'],
  rCalf: ['sciatica'],
  rFing: ['carpaltunnel'],
  rThumb: ['carpaltunnel'],
};
/** Basics offered for every structure of a kind, so that no spot is left without a choice. */
export const BASIC = {
  bone: ['b_fx', 'b_stress', 'b_bruise'],
  muscle: ['b_strain', 'b_cont', 'b_cramp', 'b_trigger'],
  lig: ['b_sprain'],
  tendon: ['b_tendon', 'b_tendtear'],
  cart: ['b_carttear', 'b_wear'],
  nerve: ['b_nervinj', 'b_nerve'],
  vess: ['b_vess'],
  bursa: ['b_burs'],
  caps: ['b_synov', 'b_sprain'],
  fasc: ['b_fasc'],
  mark: ['b_ins', 'b_bruise', 'b_fx'],
  skin: ['b_cont', 'b_strain', 'b_wound'],
};
for (const [id, k, g, ...n] of [
  ['b_fx', 'i', 0, 'Fractura', 'Broken bone (fracture)', 'Knochenbruch'],
  ['b_stress', 'i', 0, 'Fractura e fatigatione', 'Stress fracture', 'Ermüdungsbruch'],
  ['b_bruise', 'i', 0, 'Contusio ossis', 'Bone bruise', 'Knochenprellung'],
  ['b_strain', 'i', 1, 'Distensio musculi', 'Muscle strain or tear', 'Muskelzerrung oder -riss'],
  ['b_cont', 'i', 0, 'Contusio', 'Bruise', 'Prellung'],
  ['b_cramp', 'c', 0, 'Spasmus musculi', 'Muscle cramp', 'Muskelkrampf'],
  ['b_trigger', 'c', 0, 'Myalgia', 'Muscle tension or soreness', 'Muskelverspannung oder Muskelkater'],
  ['b_sprain', 'i', 1, 'Distorsio', 'Ligament sprain or tear', 'Bänderdehnung oder -riss'],
  ['b_tendon', 'c', 0, 'Tendinopathia', 'Irritated tendon (tendinopathy)', 'Sehnenreizung'],
  ['b_tendtear', 'i', 1, 'Ruptura tendinis', 'Tendon tear', 'Sehnenriss'],
  ['b_carttear', 'i', 0, 'Ruptura cartilaginis', 'Cartilage or disc tear', 'Knorpel- oder Bandscheibenriss'],
  ['b_wear', 'c', 0, 'Degeneratio cartilaginis', 'Worn cartilage or disc', 'Knorpel- oder Bandscheibenverschleiß'],
  [
    'b_ins',
    'c',
    0,
    'Enthesopathia',
    'Irritated tendon or ligament attachment (enthesopathy)',
    'Gereizter Sehnen- oder Bandansatz (Enthesiopathie)',
  ],
  ['b_burs', 'c', 0, 'Bursitis', 'Irritated bursa (bursitis)', 'Schleimbeutelentzündung'],
  ['b_fasc', 'c', 0, 'Dolor fasciae', 'Sore or tight fascia', 'Gereizte oder verspannte Faszie'],
  ['b_synov', 'c', 0, 'Synovitis', 'Irritated joint lining (synovitis)', 'Gereizte Gelenkinnenhaut (Synovitis)'],
  ['b_nerve', 'c', 0, 'Neuropathia', 'Irritated or pinched nerve', 'Gereizter oder eingeklemmter Nerv'],
  ['b_nervinj', 'i', 0, 'Laesio nervi', 'Nerve bruise or injury', 'Nervenprellung oder -verletzung'],
  ['b_vess', 'i', 0, 'Laesio vasis', 'Injured blood vessel', 'Verletztes Blutgefäß'],
  ['b_wound', 'i', 0, 'Vulnus', 'Cut or graze', 'Schnitt- oder Schürfwunde'],
])
  INJ[id] = { k, n, g: !!g, basic: true };
export const injName = (id, side) => {
  const n = INJ[id].n.map((t, i) => (side ? `${t} (${SIDE[side][i]})` : t));
  return nameLang() === 'all' ? [...new Set([n[1], n[0], n[2]])].join(' / ') : n[LI[nameLang()]];
};
/** Below zero in the arm, above zero in the trunk: the arm hangs beside the ribs, but its injuries do not belong there. */
export const inArm = (p) => armD(...p) - torsoD(...p);
