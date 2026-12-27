import { DICT } from './terms.js';

export const NERVES =
  `nvCord|Medulla spinalis|Spinal cord|Rückenmark|m5@0 1608 -26>v:C2 0 0 -17>v:C4 0 0 -17>v:C6 0 0 -17>v:T1 0 0 -19>v:T4 0 0 -20>v:T7 0 0 -21>v:T10 0 0 -22>v:T12 0 0 -23>v:L1 0 -8 -24
nvCauda|Cauda equina|Cauda equina (nerve roots at the end of the spinal cord)|Cauda equina (Nervenwurzeln am Ende des Rückenmarks)|m1.2@v:L1 1 -4 -24>v:L2 5 0 -23>v:L3 6 0 -23>v:L4 7 0 -23>v:L5 7 0 -23>12 965 -62/v:L1 0 -4 -24>v:L2 2 0 -25>v:L3 2 0 -25>v:L4 3 0 -25>v:L5 3 0 -25>5 950 -66/v:L1 1 -4 -22>v:L2 3 0 -20>v:L3 4 0 -20>v:L4 4 0 -20>v:L5 5 0 -20>8 958 -61
nvTrig|Nervus trigeminus|Trigeminal nerve|Drillingsnerv (Trigeminus)|2@6 1668 -14>24 1668 -2/1.4@24 1668 -2>22 1694 34>s:21 1704 6>s:19 1722 3>s:17 1752 3/24 1668 -2>24 1662 34>s:23 1665 6>s:18 1650 3/s:23 1665 6>s:12 1660 4/s:23 1665 6>s:28 1652 3/24 1668 -2>36 1654 2>48 1634 4>46 1614 30>s:24 1606 6>s:16 1608 3/s:24 1606 6>s:20 1598 3/36 1654 2>58 1656 -8>q:1680 -6 3>q:1725 0 3
nvFac|Nervus facialis|Facial nerve|Gesichtsnerv (Fazialis)|2@8 1660 -14>40 1662 -14>52 1640 -12>q:1636 2 7/1.3@q:1636 2 7>q:1668 14 4>q:1705 32 3/q:1636 2 7>q:1656 24 5>s:42 1688 4/q:1636 2 7>q:1642 24 6>s:30 1650 4/q:1636 2 7>q:1622 20 5>s:26 1612 4/q:1636 2 7>q:1605 4 4>q:1572 4 4
nvOcc|Nervus occipitalis major|Greater occipital nerve|Großer Hinterhauptsnerv|1.5@v:C2 14 6 -20>24 1590 -48>b:20 1612 12>b:24 1645 4>b:27 1690 3>b:26 1730 3/b:24 1645 4>b:36 1690 3
nvPhr|Nervus phrenicus|Phrenic nerve|Zwerchfellnerv|1.4@v:C4 18 10 -10>38 1520 2>36 1480 8>30 1445 8>34 1400 12>42 1340 20>50 1270 18>58 1232 12
nvVag|Nervus vagus|Vagus nerve|Vagusnerv|1.6@8 1652 -14>28 1628 -10>30 1580 -6>28 1520 0>24 1455 6>20 1400 -12>14 1330 -30>10 1260 -26>10 1210 -2>18 1170 20
nvPlexB|Plexus brachialis|Brachial plexus (arm nerve network)|Armnervengeflecht (Plexus brachialis)|1.9@v:C5 18 10 -10>40 1500 -14>62 1474 -10>95 1446 -4>135 1416 2>168 1384 2/v:C6 18 10 -10>41 1492 -15>62 1474 -10/v:C7 18 10 -10>42 1480 -18>64 1466 -14>95 1441 -10>135 1411 -8>166 1382 -10/v:T1 20 12 -10>40 1465 -22>62 1458 -19>95 1435 -13>133 1406 -4>164 1379 -4/v:T2 20 12 -10>36 1452 -26>62 1458 -19/95 1446 -4>118 1424 -8>135 1411 -8/95 1435 -13>118 1419 -10>135 1411 -8
nvSupS|Nervus suprascapularis|Suprascapular nerve|Oberer Schulterblattnerv|1.5@62 1474 -10>95 1462 -34>128 1450 -46>146 1436 -60>150 1412 -72>132 1380 -80
nvLT|Nervus thoracicus longus|Long thoracic nerve|Langer Brustkorbnerv|1.4@42 1492 -16>66 1462 -22>96 1424 -26>q:1385 -20 12>q:1330 -16 10>q:1265 -12 9>q:1205 -8 8
nvAx|Nervus axillaris|Axillary nerve|Achselnerv|1.7@166 1382 -10>180 1372 -30>200 1376 -42>222 1384 -34>233 1388 -14>228 1388 8
nvMusc|Nervus musculocutaneus|Musculocutaneous nerve|Muskel-Haut-Nerv des Armes|1.6@168 1384 2>192 1350 14>216 1290 16>246 1210 16>272 1146 14>1.2@f:120 14 16>f:500 20 14>f:920 19 6
nvMed|Nervus medianus|Median nerve|Mittelnerv (Medianus)|2.2@168 1384 2>192 1330 -2>216 1265 0>240 1195 4>262 1140 10>f:120 -4 12>f:400 0 9>f:700 1 12>f:930 2 15>h:14 4 12>h:32 6 10/1.2@h:32 6 10>g:T 1/h:32 6 10>g:0 1/h:32 6 10>g:0 -1/h:32 6 10>g:1 1/h:32 6 10>g:1 -1/h:32 6 10>g:2 1
nvUln|Nervus ulnaris|Ulnar nerve (funny bone nerve)|Ellennerv (Musikantenknochen)|2@164 1379 -4>190 1325 -10>213 1262 -16>238 1195 -26>253 1150 -40>258 1122 -42>f:90 -14 0>f:200 -14 5>f:500 -13 7>f:900 -14 10>h:12 -9 11>h:30 -12 9/1.2@h:30 -12 9>g:2 -1/h:30 -12 9>g:3 1/h:30 -12 9>g:3 -1
nvRad|Nervus radialis|Radial nerve|Speichennerv (Radialis)|2.2@166 1382 -10>190 1340 -22>216 1295 -34>242 1250 -34>265 1210 -25>286 1165 -8>296 1128 2/1.4@296 1128 2>f:250 17 9>f:650 19 5>f:850 21 -4>h:6 22 -10>h:40 22 -11>h:78 14 -9/h:6 22 -10>h:44 40 -4>h:70 54 6/1.5@296 1128 2>f:130 15 -8>f:300 5 -15>f:900 4 -13>h:8 2 -12
nvInt|Nervi intercostales|Intercostal nerves (rib nerves)|Zwischenrippennerven|RIBS
nvPlexL|Plexus lumbosacralis|Lumbosacral plexus (leg nerve network)|Beinnervengeflecht (Plexus lumbosacralis)|1.9@v:L1 20 -15 -14>38 1112 -46>44 1084 -40/v:L2 20 -15 -14>40 1082 -40>46 1056 -34/v:L3 20 -15 -14>42 1050 -36>48 1030 -30/v:L4 22 -15 -14>40 1014 -40>48 1030 -30/2.2@v:L4 22 -15 -14>36 1000 -50>44 966 -58>54 942 -62/v:L5 24 -14 -16>38 980 -58>46 956 -62>54 942 -62/16 966 -58>36 954 -66>54 942 -62/16 946 -70>36 944 -70>54 942 -62/1.7@15 928 -78>36 936 -72>54 942 -62
nvIlio|Nervus ilioinguinalis|Ilioinguinal nerve|Leistennerv (Ilioinguinalis)|1.4@44 1084 -40>76 1078 -52>108 1060 -30>s:112 1022 14>s:88 984 9>s:54 952 6>s:30 930 6
nvLFC|Nervus cutaneus femoris lateralis|Lateral femoral cutaneous nerve (outer thigh)|Äußerer Hautnerv des Oberschenkels|1.5@46 1056 -34>84 1040 -30>106 1012 14>113 988 46>l:60 40 6>l:300 58 4>l:560 64 4>l:860 66 4/1.2@l:60 40 6>l:300 38 4>l:600 36 4
nvFem|Nervus femoralis|Femoral nerve|Oberschenkelnerv|2.3@48 1030 -30>66 1005 -4>78 980 26>84 955 46>87 925 46/1.4@87 925 46>102 880 42>112 800 36/87 925 46>98 860 48>102 740 42/87 925 46>122 890 34>130 830 22/87 925 46>l:330 -6 4>l:640 0 4
nvSaph|Nervus saphenus|Saphenous nerve|Innerer Hautnerv des Beins (Saphenus)|1.4@87 925 46>82 850 42>70 740 34>60 630 14>l:930 -100 6>c:80 -78 4>c:400 -58 4>c:800 -58 4>c:980 -62 4>74 58 34>74 40 62
nvObt|Nervus obturatorius|Obturator nerve|Obturatornerv|1.7@48 1030 -30>42 1004 -38>42 965 -14>42 926 20>50 900 24>52 840 18>l:420 -70 12>l:600 -80 5/42 926 20>50 890 8>48 800 -4
nvPud|Nervus pudendus|Pudendal nerve|Schamnerv (Pudendus)|1.5@15 928 -78>40 918 -74>62 908 -56>54 892 -36>40 880 -20>24 884 6/40 880 -20>16 872 -30
nvSci|Nervus ischiadicus|Sciatic nerve|Ischiasnerv|3.8@54 942 -62>74 922 -70>86 894 -68>92 850 -58>97 760 -50>98 660 -48>98 592 -46
nvTib|Nervus tibialis|Tibial nerve|Schienbeinnerv|2.6@98 592 -46>100 500 -46>100 440 -42>98 330 -38>92 200 -32>84 120 -32>81 78 -36>85 52 -26/1.3@81 78 -36>86 46 -48>98 18 -52
nvPlM|Nervus plantaris medialis|Medial plantar nerve|Innerer Fußsohlennerv|1.6@85 52 -26>86 30 6>92 25 50/1.2@92 25 50>t:0 -1/92 25 50>t:0 1/92 25 50>t:1 -1/92 25 50>t:1 1/92 25 50>t:2 -1/92 25 50>t:2 1/92 25 50>t:3 -1
nvPlL|Nervus plantaris lateralis|Lateral plantar nerve|Äußerer Fußsohlennerv|1.6@85 52 -26>96 26 0>122 18 36/1.2@122 18 36>t:3 1/122 18 36>t:4 -1/122 18 36>t:4 1
nvFibC|Nervus fibularis communis|Common fibular (peroneal) nerve|Gemeinsamer Wadenbeinnerv (Peroneus)|2.2@98 592 -46>112 545 -48>126 495 -44>139 455 -30>143 440 -18>137 428 -6
nvFibP|Nervus fibularis profundus|Deep fibular (peroneal) nerve|Tiefer Wadenbeinnerv|1.6@137 428 -6>122 395 -2>110 300 2>104 200 3>98 120 16>97 86 36>95 66 62>91 40 100>89 24 124
nvFibS|Nervus fibularis superficialis|Superficial fibular (peroneal) nerve|Oberflächlicher Wadenbeinnerv|1.6@137 428 -6>c:300 72 12>c:620 58 4>c:850 38 4>114 92 34/1.3@114 92 34>104 68 66>98 44 98>96 28 122/114 92 34>118 58 66>126 36 98>128 24 114
nvSur|Nervus suralis|Sural nerve|Wadennerv (Suralis)|1.5@100 496 -48>c:120 178 5>c:450 172 4>c:750 156 4>c:930 140 4>126 58 -40>134 36 -4>146 28 50>154 20 92`
    .split('\n')
    .map((l) => l.split('|'));
for (const [id, ...n] of NERVES) DICT[id] = n.slice(0, 3);
