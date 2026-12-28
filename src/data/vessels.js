import { nameLang, state } from '../state.ts';
import { DICT } from './terms.js';
import { CONN } from './connections.js';

export const VESS =
  `vaAorta|Aorta (arcus et pars thoracica)|Aorta in the chest (main artery)|Hauptschlagader in der Brust (Aorta)|heart|diaphragm, where the belly aorta begins|Herz|Zwerchfell, dort beginnt die Bauchaorta|carries all the blood from the heart to the body|führt das ganze Blut vom Herzen in den Körper|u11@-4 1322 20>-13 1345 25>-12 1371 20>-2 1392 5>11 1397 -13>18 1384 -30>18 1355 -38>15 1320 -41>13 1280 -40>9 1230 -37>5 1190 -29>4 1172 -24
vaAortaAb|Aorta abdominalis|Belly aorta (abdominal aorta)|Bauchschlagader (Bauchaorta)|chest aorta at the diaphragm|4th lumbar vertebra, where it divides|Brustaorta am Zwerchfell|4. Lendenwirbel, dort teilt sie sich|supplies the belly organs, the pelvis and both legs|versorgt Bauchorgane, Becken und beide Beine|u8.5@4 1172 -24>3 1145 -20>3 1110 -12>3 1078 -5>3 1046 -2>3 1032 -3
vaBrcph|Truncus brachiocephalicus|Brachiocephalic trunk (to the right arm and head)|Arm-Kopf-Schlagader rechts (Truncus brachiocephalicus)|aortic arch|behind the right collarbone joint|Aortenbogen|hinter dem rechten Schlüsselbeingelenk|supplies the right arm and the right side of the head|versorgt den rechten Arm und die rechte Kopfseite|u5@-6 1396 4>-13 1424 5>-22 1448 2
vaCar|Arteria carotis (communis, interna, externa)|Carotid artery|Halsschlagader (Karotis)|aortic arch on the left, brachiocephalic trunk on the right|base of the skull and face|links Aortenbogen, rechts Arm-Kopf-Schlagader|Schädelbasis und Gesicht|supplies the brain and the face; its pulse can be felt at the side of the neck|versorgt Gehirn und Gesicht; ihr Puls ist seitlich am Hals zu fühlen|3.3@5 1398 -4>14 1430 2>22 1470 5>26 1510 4>28 1545 3/2.6@28 1545 3>31 1575 -4>29 1610 -10>24 1645 -14/2.2@28 1545 3>37 1575 5>48 1605 0>58 1640 -6>62 1652 -8§3.3@22 1448 2>24 1472 5>26 1510 4>28 1545 3/2.6@28 1545 3>31 1575 -4>29 1610 -10>24 1645 -14/2.2@28 1545 3>37 1575 5>48 1605 0>58 1640 -6>62 1652 -8
vaVert|Arteria vertebralis|Vertebral artery|Wirbelarterie|subclavian artery|through the side holes of the neck vertebrae into the skull|Schlüsselbeinarterie|durch die seitlichen Löcher der Halswirbel in den Schädel|supplies the back of the brain, the balance centre and the spinal cord|versorgt den hinteren Teil des Gehirns, das Gleichgewichtszentrum und das Rückenmark|1.8@32 1463 -5>26 1480 -12>v:C6 19 0 2>v:C5 19 0 2>v:C4 19 0 2>v:C3 19 0 2>v:C2 21 0 0>27 1610 -24>20 1620 -40>8 1630 -34>3 1642 -22
vaTemp|Arteria temporalis superficialis|Temple artery (superficial temporal artery)|Schläfenarterie|outer carotid artery in front of the ear|temple and scalp|äußere Halsschlagader vor dem Ohr|Schläfe und Kopfhaut|supplies the scalp and temple; its pulse can be felt in front of the ear|versorgt Kopfhaut und Schläfe; ihr Puls ist vor dem Ohr zu fühlen|1.6@62 1652 -8>q:1672 2 2>q:1700 4 2>q:1712 6 2/1.3@q:1712 6 2>q:1728 22 2>q:1745 36 2/q:1712 6 2>q:1735 -2 2>q:1760 -14 2
vaSubcl|Arteria subclavia|Subclavian artery (under the collarbone)|Schlüsselbeinarterie|aortic arch on the left, brachiocephalic trunk on the right|outer edge of the 1st rib|links Aortenbogen, rechts Arm-Kopf-Schlagader|Außenrand der 1. Rippe|supplies the arm and part of the neck and brain|versorgt den Arm und einen Teil von Hals und Gehirn|4@14 1396 -20>20 1428 -14>28 1458 -6>44 1477 -5>62 1476 -2>78 1462 2>92 1445 4§4@22 1448 2>32 1466 -4>46 1478 -5>62 1476 -2>78 1462 2>92 1445 4
vaAx|Arteria axillaris|Axillary artery (armpit)|Achselarterie|subclavian artery at the 1st rib|lower edge of the armpit|Schlüsselbeinarterie an der 1. Rippe|Unterrand der Achselhöhle|supplies the shoulder and the arm|versorgt Schulter und Arm|3.6@92 1445 4>118 1424 8>145 1402 8>166 1376 6>178 1348 5
vaBrach|Arteria brachialis|Brachial artery (upper arm)|Oberarmarterie|axillary artery|crook of the elbow, where it divides|Achselarterie|Ellenbeuge, dort teilt sie sich|supplies the arm; blood pressure is measured here|versorgt den Arm; hier wird der Blutdruck gemessen|2.8@178 1348 5>200 1292 6>222 1238 6>244 1188 10>264 1140 14>f:50 1 13
vaRad|Arteria radialis|Radial artery|Speichenarterie|brachial artery at the elbow|thumb side of the wrist and palm|Oberarmarterie am Ellenbogen|Daumenseite von Handgelenk und Hohlhand|supplies forearm and hand; the pulse is felt here|versorgt Unterarm und Hand; hier wird der Puls gefühlt|1.8@f:50 1 13>f:200 11 13>f:500 16 12>f:850 14 14>f:960 16 13>h:8 23 4>h:20 30 -6>h:32 24 6>h:38 12 9
vaUln|Arteria ulnaris|Ulnar artery|Ellenarterie|brachial artery at the elbow|little finger side of the wrist, arch in the palm|Oberarmarterie am Ellenbogen|Kleinfingerseite des Handgelenks, Bogen in der Hohlhand|supplies the forearm and most of the fingers|versorgt den Unterarm und die meisten Finger|2@f:50 1 13>f:200 -9 9>f:500 -9 10>f:900 -10 13>h:12 -5 13>h:36 -9 11>h:50 2 11>h:40 14 10
vaIl|Arteria iliaca (communis, externa, interna)|Iliac artery (pelvis)|Beckenarterie|belly aorta at the 4th lumbar vertebra|groin, under the inguinal ligament; inner branch into the pelvis|Bauchaorta am 4. Lendenwirbel|Leiste, unter dem Leistenband; innerer Ast ins Becken|supplies the leg, the pelvis and the buttock|versorgt Bein, Becken und Gesäß|4.6@3 1034 -3>18 1012 -8>32 990 -14>46 974 -2>59 961 22>69 950 41>73 938 48/3.2@32 990 -14>34 965 -36>34 938 -46§4.6@-3 1034 -3>18 1012 -8>32 990 -14>46 974 -2>59 961 22>69 950 41>73 938 48/3.2@32 990 -14>34 965 -36>34 938 -46
vaFem|Arteria femoralis|Femoral artery (thigh)|Oberschenkelarterie|iliac artery at the inguinal ligament|down the inner thigh, through a gap to the back of the knee|Beckenarterie am Leistenband|innen am Oberschenkel hinab, durch einen Spalt zur Kniekehle|supplies the leg; its pulse can be felt in the groin|versorgt das Bein; ihr Puls ist in der Leiste zu fühlen|4.2@73 938 48>73.5 920 49>73 880 45>74 820 40>78 760 30>84 700 12>88 640 -14>88 600 -28/2.8@73 905 46>86 880 30>98 840 8>106 780 -20>106 710 -22
vaPop|Arteria poplitea|Popliteal artery (back of the knee)|Kniekehlenarterie|femoral artery above the knee|below the knee, where it divides|Oberschenkelarterie über dem Knie|unterhalb des Knies, dort teilt sie sich|supplies the knee and the lower leg|versorgt Knie und Unterschenkel|3.4@88 600 -28>87 550 -40>87 510 -44>88 470 -40>92 432 -32
vaTibA|Arteria tibialis anterior et dorsalis pedis|Front shin artery and artery of the back of the foot|Vordere Schienbeinarterie und Fußrückenarterie|popliteal artery|front of the shin to the back of the foot|Kniekehlenarterie|vorn am Schienbein zum Fußrücken|supplies the front of the lower leg; its pulse can be felt on the back of the foot|versorgt den vorderen Unterschenkel; ihr Puls ist auf dem Fußrücken zu fühlen|2@92 432 -32>103 420 -26>112 408 -12>116 385 0>112 300 6>107 200 10>96 120 21>94 86 40>92 66 66>88 44 98>88 28 122
vaTibP|Arteria tibialis posterior|Back shin artery (posterior tibial artery)|Hintere Schienbeinarterie|popliteal artery|behind the inner ankle to the sole|Kniekehlenarterie|hinter dem Innenknöchel zur Fußsohle|supplies the calf and the sole; its pulse can be felt behind the inner ankle|versorgt Wade und Fußsohle; ihr Puls ist hinter dem Innenknöchel zu fühlen|2.2@92 432 -32>93 400 -31>93 330 -32>87 200 -28>79 120 -33>76 78 -34>80 52 -24>88 32 4/1.6@88 32 4>94 25 0>116 20 34>112 22 60>98 26 66
vvCavaS|Vena cava superior|Upper vena cava (large vein to the heart)|Obere Hohlvene|both brachiocephalic veins|heart|beide Arm-Kopf-Venen|Herz|collects the blood from head, neck and arms|sammelt das Blut aus Kopf, Hals und Armen|u7.5@-30 1402 8>-34 1375 8>-32 1345 6>-26 1318 6
vvCavaI|Vena cava inferior|Lower vena cava (large vein to the heart)|Untere Hohlvene|both iliac veins at the 5th lumbar vertebra|heart|beide Beckenvenen am 5. Lendenwirbel|Herz|collects the blood from the legs, the pelvis and the belly|sammelt das Blut aus Beinen, Becken und Bauch|u9@-14 1010 -6>-16 1046 -1>-17 1080 -4>-18 1110 -11>-20 1170 -20>-24 1215 -10>-26 1262 2>-24 1300 6
vvBrcph|Vena brachiocephalica|Brachiocephalic vein|Arm-Kopf-Vene|jugular and subclavian veins behind the collarbone|upper vena cava|Drossel- und Schlüsselbeinvene hinter dem Schlüsselbein|obere Hohlvene|carries the blood from head and arm to the heart|führt das Blut aus Kopf und Arm zum Herzen|5@28 1450 9>12 1430 17>-10 1413 17>-28 1402 10§5@28 1450 9>31 1428 9>31 1402 8
vvJug|Vena jugularis interna|Inner jugular vein (neck)|Innere Drosselvene|base of the skull|behind the collarbone|Schädelbasis|hinter dem Schlüsselbein|drains the brain, the face and the neck|leitet das Blut aus Gehirn, Gesicht und Hals ab|4.4@28 1645 -16>35 1605 -10>37 1560 1>36 1520 5>33 1480 9>28 1450 9
vvSubcl|Vena subclavia et axillaris|Subclavian and axillary vein (collarbone and armpit)|Schlüsselbein- und Achselvene|armpit|behind the collarbone|Achselhöhle|hinter dem Schlüsselbein|collects the blood from the arm|sammelt das Blut aus dem Arm|3.8@166 1364 9>146 1390 15>118 1414 16>92 1435 13>64 1462 12>44 1462 11>28 1450 9
vvCeph|Vena cephalica|Cephalic vein (thumb side of the arm)|Speichenseitige Hautvene des Arms (Vena cephalica)|thumb side of the wrist|below the collarbone|Daumenseite des Handgelenks|unterhalb des Schlüsselbeins|surface vein; blood is often taken from it at the elbow|oberflächliche Vene; in der Ellenbeuge wird hier oft Blut abgenommen|1.8@h:16 28 -8>f:900 26 2>f:500 32 18>f:150 26 26>272 1160 34>262 1210 30>240 1280 28>214 1340 34>180 1392 48>152 1416 42>124 1411 15/1.6@f:150 26 26>f:30 4 32>248 1140 26
vvBas|Vena basilica|Basilic vein (little finger side of the arm)|Ellenseitige Hautvene des Arms (Vena basilica)|little finger side of the wrist|armpit|Kleinfingerseite des Handgelenks|Achselhöhle|surface vein at the inner arm|oberflächliche Vene an der Innenseite des Arms|1.9@h:16 -28 -6>f:900 -26 -4>f:400 -32 4>f:80 -26 16>240 1150 10>222 1200 2>204 1260 -2>186 1320 0>166 1364 9
vvIl|Vena iliaca (communis, externa, interna)|Iliac vein (pelvis)|Beckenvene|groin and pelvis|lower vena cava|Leiste und Becken|untere Hohlvene|collects the blood from leg and pelvis|sammelt das Blut aus Bein und Becken|5@64 928 46>62 943 38>51 954 14>42 968 -10>30 984 -24>10 1000 -14>-10 1010 -8/3.4@34 978 -20>30 955 -44>30 932 -54§5@64 928 46>62 943 38>51 954 14>42 968 -10>30 984 -23>20 1000 -13>14 1012 -7/3.4@34 978 -20>30 955 -44>30 932 -54
vvFem|Vena femoralis|Femoral vein (thigh)|Oberschenkelvene|back of the knee|groin|Kniekehle|Leiste|main vein of the leg, lies deep between the muscles|Hauptvene des Beins, liegt tief zwischen den Muskeln|4.6@95 600 -33>94 640 -21>80 700 3>71 760 21>64 820 34>63 880 38>63 905 44>64 928 46
vvPop|Vena poplitea|Popliteal vein (back of the knee)|Kniekehlenvene|deep calf veins|femoral vein above the knee|tiefe Wadenvenen|Oberschenkelvene über dem Knie|collects the blood from the calf|sammelt das Blut aus der Wade|3.6@96 432 -39>95 470 -47>94 510 -51>95 555 -46>95 600 -33
vvTibP|Venae tibiales posteriores et fibulares|Deep calf veins|Tiefe Wadenvenen|sole and ankle|popliteal vein|Fußsohle und Knöchel|Kniekehlenvene|the calf muscles pump the blood upwards through them; clots often start here|die Wadenmuskeln pumpen das Blut darin nach oben; Gerinnsel entstehen oft hier|2@72 74 -34>74 120 -36>82 200 -32>88 330 -35>90 400 -36>96 432 -39/2@112 90 -36>116 200 -36>114 300 -39>106 400 -39>96 432 -39
vvSaphM|Vena saphena magna|Great saphenous vein (inner leg)|Große Rosenvene (innen am Bein)|inner edge of the foot, in front of the inner ankle|groin|innerer Fußrand, vor dem Innenknöchel|Leiste|long surface vein; often the one with varicose veins|lange oberflächliche Vene; oft von Krampfadern betroffen|2@72 48 76>69 60 34>c:940 -62 1>c:500 -68 1>c:100 -95 1>l:960 -108 1>l:700 -78 1>l:400 -48 1>l:150 -28 2>62 905 60>63 915 46
vvSaphP|Vena saphena parva|Small saphenous vein (back of the calf)|Kleine Rosenvene (hinten an der Wade)|outer edge of the foot, behind the outer ankle|back of the knee|äußerer Fußrand, hinter dem Außenknöchel|Kniekehle|surface vein in the middle of the calf|oberflächliche Vene in der Mitte der Wade|1.7@146 26 52>136 38 2>128 60 -38>c:920 145 1>c:750 165 1>c:450 178 1>c:120 180 2>96 490 -60>95 510 -51`
    .split('\n')
    .map((l) => l.split('|'));
/** What each nerve does. */
export const SUPPLIES = Object.fromEntries(
  `nvCord|connects the brain with all nerves of the body|verbindet das Gehirn mit allen Nerven des Körpers
nvCauda|feeling and strength in the legs, bladder, bowel and genital area|Gefühl und Kraft in Beinen, Blase, Darm und Genitalbereich
nvTrig|feeling in the face, moves the chewing muscles|Gefühl im Gesicht, bewegt die Kaumuskeln
nvFac|moves the face, taste at the front of the tongue|bewegt das Gesicht, Geschmack vorn an der Zunge
nvOcc|feeling at the back of the head|Gefühl am Hinterkopf
nvPhr|moves the diaphragm for breathing; its pain can be felt at the shoulder|bewegt das Zwerchfell beim Atmen; sein Schmerz kann in der Schulter zu spüren sein
nvVag|voice and swallowing, calms the heart, drives digestion|Stimme und Schlucken, beruhigt das Herz, treibt die Verdauung an
nvPlexB|feeling and strength in the whole arm|Gefühl und Kraft im ganzen Arm
nvSupS|lifts and turns the arm outwards, feeling in the shoulder joint|hebt den Arm und dreht ihn nach außen, Gefühl im Schultergelenk
nvLT|holds the shoulder blade against the ribs|hält das Schulterblatt am Brustkorb
nvAx|lifts the arm sideways, feeling over the outer shoulder|hebt den Arm zur Seite, Gefühl außen an der Schulter
nvMusc|bends the elbow, feeling at the outer forearm|beugt den Ellenbogen, Gefühl außen am Unterarm
nvMed|feeling in thumb, index, middle and half the ring finger, bends fingers and wrist, moves the thumb|Gefühl in Daumen, Zeige-, Mittel- und halbem Ringfinger, beugt Finger und Handgelenk, bewegt den Daumen
nvUln|feeling in the little and half the ring finger, spreads and closes the fingers|Gefühl im kleinen und halben Ringfinger, spreizt und schließt die Finger
nvRad|straightens elbow, wrist and fingers, feeling on the thumb side of the back of the hand|streckt Ellenbogen, Handgelenk und Finger, Gefühl am Handrücken auf der Daumenseite
nvInt|feeling around the chest and belly, moves rib and belly muscles|Gefühl rund um Brust und Bauch, bewegt Rippen- und Bauchmuskeln
nvPlexL|feeling and strength in the whole leg|Gefühl und Kraft im ganzen Bein
nvIlio|feeling in the groin, upper inner thigh and front of the genitals|Gefühl in der Leiste, oben innen am Oberschenkel und vorn im Genitalbereich
nvLFC|feeling at the outer thigh|Gefühl außen am Oberschenkel
nvFem|straightens the knee, feeling at the front of the thigh and the inner lower leg|streckt das Knie, Gefühl vorn am Oberschenkel und innen am Unterschenkel
nvSaph|feeling at the inner knee, lower leg and ankle|Gefühl innen an Knie, Unterschenkel und Knöchel
nvObt|pulls the legs together, feeling at the inner thigh|zieht die Beine zusammen, Gefühl innen am Oberschenkel
nvPud|feeling between the legs, controls bladder and bowel closing|Gefühl im Dammbereich, steuert den Verschluss von Blase und Darm
nvSci|bends the knee, all muscles and most feeling below the knee|beugt das Knie, alle Muskeln und fast das ganze Gefühl unterhalb des Knies
nvTib|points the foot and curls the toes, feeling in the heel and sole|senkt den Fuß und krallt die Zehen, Gefühl an Ferse und Fußsohle
nvPlM|feeling in the inner sole and the big, 2nd, 3rd and half the 4th toe|Gefühl innen an der Sohle, an großer, 2., 3. und halber 4. Zehe
nvPlL|feeling in the outer sole, the little and half the 4th toe|Gefühl außen an der Sohle, an kleiner und halber 4. Zehe
nvFibC|lifts the foot and toes, feeling at the outer lower leg and top of the foot|hebt Fuß und Zehen, Gefühl außen am Unterschenkel und am Fußrücken
nvFibP|lifts the foot and toes, feeling between the big and 2nd toe|hebt Fuß und Zehen, Gefühl zwischen großer und 2. Zehe
nvFibS|turns the foot outwards, feeling on the top of the foot|kippt den Fuß nach außen, Gefühl am Fußrücken
nvSur|feeling at the outer ankle and outer edge of the foot|Gefühl am Außenknöchel und am äußeren Fußrand`
    .split('\n')
    .map((l) => {
      const [id, en, de] = l.split('|');
      return [id, { en, de }];
    }),
);
for (const [id, la, en, de, a, b, c, d, e, f] of VESS) {
  DICT[id] = [la, en, de];
  CONN[id] = { en: `${a} → ${b}`, de: `${c} → ${d}` };
  SUPPLIES[id] = { en: e, de: f };
}
export const supplies = (id) => {
  const c = SUPPLIES[id];
  return !c ? '' : nameLang() === 'all' ? `${c.en} / ${c.de}` : c[state.lang === 'de' ? 'de' : 'en'];
};
/* Which nerve gives off which others. */
export const BRANCH = {},
  STEM = {};
for (const l of `nvCord:nvOcc nvPhr nvPlexB nvInt nvCauda
nvCauda:nvPlexL
nvPlexB:nvSupS nvLT nvAx nvMusc nvMed nvUln nvRad
nvPlexL:nvIlio nvLFC nvFem nvObt nvSci nvPud
nvFem:nvSaph
nvSci:nvTib nvFibC
nvTib:nvPlM nvPlL nvSur
nvFibC:nvFibP nvFibS nvSur`.split('\n')) {
  const [a, b] = l.split(':');
  BRANCH[a] = b.split(' ');
  for (const k of BRANCH[a]) (STEM[k] ??= []).push(a);
}
/* Which artery gives off which others, and which vein flows into which. */
for (const l of `vaAorta:vaBrcph vaCar vaSubcl vaAortaAb
vaBrcph:vaCar vaSubcl
vaCar:vaTemp
vaSubcl:vaVert vaAx
vaAx:vaBrach
vaBrach:vaRad vaUln
vaAortaAb:vaIl
vaIl:vaFem
vaFem:vaPop
vaPop:vaTibA vaTibP`.split('\n')) {
  const [a, b] = l.split(':');
  BRANCH[a] = b.split(' ');
  for (const k of BRANCH[a]) (STEM[k] ??= []).push(a);
}
export const VTO = {
    vvJug: ['vvBrcph'],
    vvSubcl: ['vvBrcph'],
    vvBrcph: ['vvCavaS'],
    vvCeph: ['vvSubcl'],
    vvBas: ['vvSubcl'],
    vvTibP: ['vvPop'],
    vvSaphP: ['vvPop'],
    vvPop: ['vvFem'],
    vvSaphM: ['vvFem'],
    vvFem: ['vvIl'],
    vvIl: ['vvCavaI'],
  },
  VFROM = {};
for (const [a, b] of Object.entries(VTO)) for (const k of b) (VFROM[k] ??= []).push(a);
