/* What a muscle moves: id|English|German|opposite movement ("=" the same muscles on the other side)|muscles */
export const MOVES = {},
  DOES = {};
for (const l of `jawC|Close the jaw|Kiefer schließen|jawO|temporalis masseter medPterygoid
jawO|Open the jaw|Kiefer öffnen|jawC|latPterygoid digastric mylohyoid geniohyoid
lidO|Open the eye|Auge öffnen|lidC|levPalp
lidC|Close the eye|Auge schließen|lidO|orbOculi
evU|Look up|Nach oben schauen|evD|rectSup oblInf
evD|Look down|Nach unten schauen|evU|rectInf oblSup
evM|Turn the eye towards the nose|Auge zur Nase drehen|evL|rectMed rectSup rectInf
evL|Turn the eye outwards|Auge nach außen drehen|evM|rectLat oblSup oblInf
hyU|Raise the hyoid bone (swallowing)|Zungenbein heben (Schlucken)|hyD|digastric stylohyoid mylohyoid geniohyoid
hyD|Lower the hyoid bone|Zungenbein senken|hyU|sternohyoid sternothyroid omohyoid thyrohyoid
nkF|Bend the head and neck forward|Kopf und Hals nach vorne beugen|nkE|scm longusColli longusCap rectCapAnt scalAnt
nkE|Bend the head and neck back|Kopf und Hals nach hinten strecken|nkF|splenius spleniusCerv semispCap semispCerv trapezius longissimus rectCapPMaj rectCapPMin oblCapSup
nkL|Tilt the neck to its own side|Hals zur eigenen Seite neigen|=|scm trapezius scalAnt scalMed scalPost splenius spleniusCerv levatorScap rectCapLat oblCapSup longusColli semispCap semispCerv rectCapPMin
nkR|Turn the head to its own side|Kopf zur eigenen Seite drehen|nkO|splenius spleniusCerv oblCapInf rectCapPMaj longusCap
nkO|Turn the head to the other side|Kopf zur Gegenseite drehen|nkR|scm trapezius longusColli scalAnt semispCap semispCerv
trF|Bend the trunk forward|Rumpf nach vorne beugen|trE|rectusAbd obliquusExt obliquusInt psoas psoasMin
trE|Straighten the back|Rücken strecken|trF|erector iliocostalis longissimus spinalis semispThor multifidus interspinales quadLumb rotatores
trL|Tilt the trunk to its own side|Rumpf zur eigenen Seite neigen|=|quadLumb obliquusExt obliquusInt iliocostalis longissimus erector intertrans spinalis multifidus semispThor
trR|Turn the trunk to its own side|Rumpf zur eigenen Seite drehen|trO|obliquusInt transvAbd
trO|Turn the trunk to the other side|Rumpf zur Gegenseite drehen|trR|obliquusExt multifidus rotatores semispThor
brI|Breathe in|Einatmen|brO|diaphragma intercostExt levCostarum scalAnt scalMed scalPost scm pecMinor
brO|Breathe out with force|Kräftig ausatmen|brI|rectusAbd obliquusExt obliquusInt transvAbd intercostInt intercostIntimi subcostales transThor
sbU|Raise the shoulder blade|Schulterblatt heben|sbD|trapezius levatorScap rhomboid rhomboidMin
sbD|Lower the shoulder blade|Schulterblatt senken|sbU|trapezius pecMinor subclavius
sbF|Pull the shoulder blade forward|Schulterblatt nach vorne ziehen|sbB|serratus pecMinor
sbB|Pull the shoulder blade back|Schulterblatt nach hinten ziehen|sbF|trapezius rhomboid rhomboidMin
shF|Lift the arm forward|Arm nach vorne heben|shE|deltoid pecMajor coraco biceps
shE|Pull the arm back|Arm nach hinten ziehen|shF|latissimus teresMajor deltoid triceps
shA|Lift the arm sideways|Arm seitlich heben|shD|deltoid supraspinatus
shD|Pull the arm to the body|Arm an den Körper ziehen|shA|pecMajor latissimus teresMajor coraco triceps teresMinor
shI|Turn the arm inwards|Arm nach innen drehen|shX|subscapularis pecMajor latissimus teresMajor deltoid
shX|Turn the arm outwards|Arm nach außen drehen|shI|infraspinatus teresMinor deltoid
elF|Bend the elbow|Ellenbogen beugen|elE|biceps brachialis brachiorad pronator
elE|Straighten the elbow|Ellenbogen strecken|elF|triceps anconeus
foP|Turn the palm down|Handfläche nach unten drehen|foS|pronator pronQuad
foS|Turn the palm up|Handfläche nach oben drehen|foP|supinator biceps
wrF|Bend the wrist|Handgelenk beugen|wrE|fcr fcu palmaris fds fdp fpl
wrE|Bend the wrist back|Handgelenk strecken|wrF|ecr ecrb ecu extDig epl epb edm
wrR|Tilt the hand to the thumb side|Hand zur Daumenseite neigen|wrU|fcr ecr ecrb apl epb epl
wrU|Tilt the hand to the little finger side|Hand zur Kleinfingerseite neigen|wrR|fcu ecu edm
fiF|Bend the fingers|Finger beugen|fiE|fds fdp
fiE|Straighten the fingers|Finger strecken|fiF|extDig extIndicis edm lumbricalsH interossei interossPalm
fiB|Bend the base joints of the fingers|Fingergrundgelenke beugen|fiE|lumbricalsH interossei interossPalm fdmbH adminH fds fdp
fiA|Spread the fingers|Finger spreizen|fiD|interossei adminH edm
fiD|Close the fingers together|Finger zusammenführen|fiA|interossPalm
thF|Bend the thumb|Daumen beugen|thE|fpl fpb addPoll
thE|Straighten the thumb|Daumen strecken|thF|epl epb apl
thA|Move the thumb away from the hand|Daumen abspreizen|thD|apl apb
thD|Pull the thumb to the hand|Daumen heranziehen|thA|addPoll epl
thO|Bring thumb and little finger together|Daumen und Kleinfinger zusammenführen||oppPoll oppDm fpb addPoll
hpF|Bend the hip|Hüfte beugen|hpE|iliopsoas psoas iliacus rectusFem sartorius tfl pectineus addLong addBrev gracilis
hpE|Straighten the hip|Hüfte strecken|hpF|gluteMax bicepsFem semitend semimemb addMag
hpA|Move the leg out to the side|Bein abspreizen|hpD|gluteMed gluteMin tfl sartorius piriformis
hpD|Pull the leg in|Bein heranziehen|hpA|addLong addBrev addMag gracilis pectineus quadFem
hpI|Turn the thigh inwards|Oberschenkel nach innen drehen|hpX|gluteMed gluteMin tfl
hpX|Turn the thigh outwards|Oberschenkel nach außen drehen|hpI|gluteMax piriformis obtInt obtExt gemSup gemInf quadFem sartorius bicepsFem addLong pectineus addBrev
knF|Bend the knee|Knie beugen|knE|bicepsFem bicepsFemS semitend semimemb gracilis sartorius gastrocL gastrocM popliteus
knE|Straighten the knee|Knie strecken|knF|rectusFem vastusLat vastusMed vastInt
anF|Pull the foot up|Fuß hochziehen|anP|tibAnt edl ehl fibTert
anP|Push the foot down (tiptoe)|Fuß nach unten drücken (Zehenstand)|anF|gastrocL gastrocM soleus plantaris tibPost fdl fhl fibularis fibBrev
ftI|Tilt the sole inwards|Fußsohle nach innen kippen|ftE|tibPost tibAnt fdl fhl
ftE|Tilt the sole outwards|Fußsohle nach außen kippen|ftI|fibularis fibBrev fibTert edl
toF|Bend the toes|Zehen beugen|toE|fdl fhl fdbP fhb quadPlant fdmbP lumbricalsF interossDorsF interossPlant abdHall admP addHall
toE|Straighten the toes|Zehen strecken|toF|edl ehl edb ehb
toA|Spread the toes|Zehen spreizen|toD|abdHall admP interossDorsF
toD|Close the toes together|Zehen zusammenführen|toA|addHall interossPlant
pfC|Close and support the pelvic floor|Beckenboden schließen und stützen||puborectalis pubococc iliococc coccygeus analSph urethSph transPerSup transPerProf`.split(
  '\n',
)) {
  const [id, en, de, opp, m] = l.split('|');
  MOVES[id] = { en, de, opp, m: m.split(' ') };
  for (const k of MOVES[id].m) (DOES[k] ??= []).push(id);
}
