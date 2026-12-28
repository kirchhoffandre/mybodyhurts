/* Everything below is written as text rows: id | Latin | English | German | depth | width | thickness | course.
   A course is a chain of points in millimetres joined by ">", with "/" between separate strands and "=" between the two edges of a sheet.
   Points: "x y z" in the body; "f:t side front" along the forearm; "h:a b c" in the hand; "v:C2 x y z" from a vertebra; "r:3 t k" on a rib; "s:x y depth" behind the front of the chest.
   Depth 1 lies at the surface, 2 and 3 beneath it, 0 is shown only when looked up. "m" marks a single structure on the midline. */
export const MROWS = `procerus|Musculus procerus|Procerus|Nasenwurzelrunzler|1|7|2|4 1689 88>4 1707 88
nasalis|Musculus nasalis|Nasalis|Nasenmuskel|1|6|2|6 1676 98>12 1661 96
levLabiiNasi|Musculus levator labii superioris alaeque nasi|Levator labii superioris alaeque nasi|Oberlippen- und Nasenflügelheber|1|5|2|10 1690 84>14 1665 90>19 1637 86
levLabii|Musculus levator labii superioris|Levator labii superioris|Oberlippenheber|1|8|2|27 1664 78>21 1636 84
zygoMinor|Musculus zygomaticus minor|Zygomaticus minor|Kleiner Jochbeinmuskel|1|4|2|41 1666 70>25 1636 82
risorius|Musculus risorius|Risorius|Lachmuskel|1|7|2|54 1629 42>33 1621 72
depAngOris|Musculus depressor anguli oris|Depressor anguli oris|Mundwinkelsenker|1|9|2|29 1597 64>28 1613 74
depLabii|Musculus depressor labii inferioris|Depressor labii inferioris|Unterlippensenker|1|8|2|16 1594 74>14 1606 82
mentalis|Musculus mentalis|Mentalis|Kinnmuskel|1|6|2|5 1587 82>5 1602 86
auricAnt|Musculus auricularis anterior|Auricularis anterior|Vorderer Ohrmuskel|1|7|2|70 1692 24>75 1686 8
auricSup|Musculus auricularis superior|Auricularis superior|Oberer Ohrmuskel|1|16|2|70 1738 -14>76 1712 -12
auricPost|Musculus auricularis posterior|Auricularis posterior|Hinterer Ohrmuskel|1|8|2|60 1676 -46>72 1675 -26
anconeus|Musculus anconeus|Anconeus|Ellenbogenhöckermuskel|1|12|3|f:10 22 -24>f:170 -10 -20
platysma|Platysma|Platysma|Hautmuskel des Halses|0|55|2|40 1604 45>50 1535 25>85 1468 15
temporopar|Musculus temporoparietalis|Temporoparietalis|Schläfen-Scheitel-Muskel|0|34|2|62 1755 0>74 1712 0
corrugator|Musculus corrugator supercilii|Corrugator supercilii|Augenbrauenrunzler|2|6|2|6 1701 84>26 1707 78
depSupercilii|Musculus depressor supercilii|Depressor supercilii|Augenbrauensenker|2|4|1.5|9 1692 82>13 1704 82
levAngOris|Musculus levator anguli oris|Levator anguli oris|Mundwinkelheber|2|8|2|24 1661 70>27 1624 73
buccinator|Musculus buccinator|Buccinator|Wangenmuskel|2|17|2|44 1632 28>27 1622 68
depSepti|Musculus depressor septi nasi|Depressor septi nasi|Nasenscheidewandsenker|2|4|1.5|5 1640 80>3 1652 88
latPterygoid|Musculus pterygoideus lateralis|Lateral pterygoid|Äußerer Flügelmuskel|3|11|5|18 1650 28>52 1656 3
medPterygoid|Musculus pterygoideus medialis|Medial pterygoid|Innerer Flügelmuskel|3|13|4|16 1645 26>43 1617 14
rectSup|Musculus rectus superior bulbi|Superior rectus (eye)|Oberer gerader Augenmuskel|3|5|1.2|18 1685 53>28 1696 76
rectInf|Musculus rectus inferior bulbi|Inferior rectus (eye)|Unterer gerader Augenmuskel|3|5|1.2|18 1683 53>28 1672 76
rectMed|Musculus rectus medialis bulbi|Medial rectus (eye)|Innerer gerader Augenmuskel|3|5|1.2|16 1684 53>16 1684 77
rectLat|Musculus rectus lateralis bulbi|Lateral rectus (eye)|Äußerer gerader Augenmuskel|3|5|1.2|20 1684 53>39 1684 76
oblSup|Musculus obliquus superior bulbi|Superior oblique (eye)|Oberer schräger Augenmuskel|3|3|1|17 1689 54>16 1695 82>27 1697 78
oblInf|Musculus obliquus inferior bulbi|Inferior oblique (eye)|Unterer schräger Augenmuskel|3|3|1|17 1674 86>30 1671 82>39 1678 74
levPalp|Musculus levator palpebrae superioris|Levator palpebrae superioris|Oberlidheber|3|6|1|19 1690 54>28 1698 74>29 1692 88
tensTymp|Musculus tensor tympani|Tensor tympani|Trommelfellspanner|0|2|.9|40 1666 4>53 1668 -4
stapedius|Musculus stapedius|Stapedius|Steigbügelmuskel|0|1.6|.7|53 1663 -13>50 1667 -7
genioglossus|Musculus genioglossus|Genioglossus|Kinn-Zungen-Muskel|3|10|4|4 1602 55>6 1612 44>7 1627 36
hyoglossus|Musculus hyoglossus|Hyoglossus|Zungenbein-Zungen-Muskel|3|13|2|15 1568 20>18 1610 28
styloglossus|Musculus styloglossus|Styloglossus|Griffel-Zungen-Muskel|3|5|2|46 1620 6>20 1616 36
palatoglossus|Musculus palatoglossus|Palatoglossus|Gaumen-Zungen-Muskel|3|4|1.5|10 1645 27>19 1619 32
tongueIntr|Musculi linguae interni|Intrinsic tongue muscles|Binnenmuskeln der Zunge|3|14|5|6 1614 56>8 1626 44>8 1616 26
tensorVeli|Musculus tensor veli palatini|Tensor veli palatini|Gaumensegelspanner|3|5|1.5|20 1656 14>17 1647 24>5 1644 28
levatorVeli|Musculus levator veli palatini|Levator veli palatini|Gaumensegelheber|3|5|2|27 1652 4>7 1642 22
palatophar|Musculus palatopharyngeus|Palatopharyngeus|Gaumen-Rachen-Muskel|3|5|1.5|8 1642 25>18 1600 12>15 1560 10
uvulae|Musculus uvulae|Musculus uvulae|Zäpfchenmuskel|3|3|1.5|2 1643 28>2 1632 21
constrSup|Musculus constrictor pharyngis superior|Superior pharyngeal constrictor|Oberer Schlundschnürer|3|20|2|16 1638 24>20 1630 12>2 1630 5
constrMed|Musculus constrictor pharyngis medius|Middle pharyngeal constrictor|Mittlerer Schlundschnürer|3|16|2|21 1570 10>18 1582 8>2 1588 4
constrInf|Musculus constrictor pharyngis inferior|Inferior pharyngeal constrictor|Unterer Schlundschnürer|3|26|2|17 1536 18>15 1540 4>2 1546 -3
stylophar|Musculus stylopharyngeus|Stylopharyngeus|Griffel-Rachen-Muskel|3|4|1.6|46 1620 5>20 1592 8>15 1556 12
salpingophar|Musculus salpingopharyngeus|Salpingopharyngeus|Tuben-Rachen-Muskel|3|3|1.3|20 1650 10>15 1610 8>13 1566 8
cricothyroid|Musculus cricothyroideus|Cricothyroid|Ringknorpel-Schildknorpel-Muskel|2|7|1.6|5 1517 24>14 1530 16
cricoarPost|Musculus cricoarytenoideus posterior|Posterior cricoarytenoid|Hinterer Ring-Stellknorpel-Muskel|3|6|1.4|4 1514 -1>8 1527 1
cricoarLat|Musculus cricoarytenoideus lateralis|Lateral cricoarytenoid|Seitlicher Ring-Stellknorpel-Muskel|3|4|1.3|13 1518 13>8 1527 3
arytenoid|Musculi arytenoidei transversus et obliquus|Transverse and oblique arytenoids|Quere und schräge Stellknorpelmuskeln|3m|6|1.4|0 1530 1>8 1530 2
thyroaryt|Musculus thyroarytenoideus|Thyroarytenoid|Schild-Stellknorpel-Muskel|3|5|1.6|3 1531 25>7 1530 5
vocalis|Musculus vocalis|Vocalis|Stimmbandmuskel|3|2.5|1.2|2 1529 24>4 1528 6
digastric|Musculus digastricus|Digastric|Zweibäuchiger Kiefermuskel|2|7|3|55 1642 -14>32 1586 10>21 1574 20>6 1590 56
stylohyoid|Musculus stylohyoideus|Stylohyoid|Griffel-Zungenbein-Muskel|2|4|1.8|46 1620 5>20 1569 14
mylohyoid|Musculus mylohyoideus|Mylohyoid|Kiefer-Zungenbein-Muskel|2|32|1.8|36 1606 32>18 1590 40>2 1584 42
geniohyoid|Musculus geniohyoideus|Geniohyoid|Kinn-Zungenbein-Muskel|3|6|2.5|4 1594 55>3 1566 31
omohyoid|Musculus omohyoideus|Omohyoid|Schulter-Zungenbein-Muskel|2|6|2|8 1561 30>30 1500 16>66 1472 -20>100 1444 -78
sternothyroid|Musculus sternothyroideus|Sternothyroid|Brustbein-Schildknorpel-Muskel|2|10|1.8|9 1442 36>12 1500 28>13 1532 22
thyrohyoid|Musculus thyrohyoideus|Thyrohyoid|Schildknorpel-Zungenbein-Muskel|2|8|1.8|13 1534 22>12 1561 25
longusColli|Musculus longus colli|Longus colli|Langer Halsmuskel|3|9|3|v:T3 9 0 14>v:C5 9 0 11>v:C1 5 0 12
longusCap|Musculus longus capitis|Longus capitis|Langer Kopfmuskel|3|8|3|v:C5 19 0 0>v:C2 13 0 11>10 1616 6
rectCapAnt|Musculus rectus capitis anterior|Rectus capitis anterior|Vorderer gerader Kopfmuskel|3|7|2|v:C1 16 0 4>11 1615 3
rectCapLat|Musculus rectus capitis lateralis|Rectus capitis lateralis|Seitlicher gerader Kopfmuskel|3|6|2|v:C1 27 0 -4>27 1626 -10
rectCapPMaj|Musculus rectus capitis posterior major|Rectus capitis posterior major|Großer hinterer gerader Kopfmuskel|3|10|3|v:C2 4 -4 -32>20 1652 -54
rectCapPMin|Musculus rectus capitis posterior minor|Rectus capitis posterior minor|Kleiner hinterer gerader Kopfmuskel|3|8|2.5|v:C1 3 0 -28>8 1642 -46
oblCapSup|Musculus obliquus capitis superior|Obliquus capitis superior|Oberer schräger Kopfmuskel|3|7|3|v:C1 29 0 -6>32 1652 -48
oblCapInf|Musculus obliquus capitis inferior|Obliquus capitis inferior|Unterer schräger Kopfmuskel|3|7|3.5|v:C2 4 -4 -31>v:C1 28 0 -8
scalAnt|Musculus scalenus anterior|Anterior scalene|Vorderer Treppenmuskel|2|9|3.5|v:C3 23 0 -10>v:C6 27 0 2>50 1449 16
scalMed|Musculus scalenus medius|Middle scalene|Mittlerer Treppenmuskel|2|9|3.5|v:C2 25 0 -14>v:C5 33 0 -8>56 1459 -6/v:C7 25 0 -16>43 1473 -16>54 1460 -12
scalPost|Musculus scalenus posterior|Posterior scalene|Hinterer Treppenmuskel|2|8|3|v:C5 24 0 -16>50 1475 -34>70 1428 -28
spleniusCerv|Musculus splenius cervicis|Splenius cervicis|Riemenmuskel des Halses|2|11|2.5|v:C1 27 0 -8>v:C7 22 0 -38>v:T4 6 -14 -44>v:T6 4 -14 -46
semispCap|Musculus semispinalis capitis|Semispinalis capitis|Halbdornmuskel des Kopfes|2|15|4|v:T3 26 0 -34>v:C6 14 0 -32>14 1664 -72
semispCerv|Musculus semispinalis cervicis|Semispinalis cervicis|Halbdornmuskel des Halses|3|10|3|v:T4 26 0 -34>v:C7 14 0 -34>v:C3 5 -4 -32
semispThor|Musculus semispinalis thoracis|Semispinalis thoracis|Halbdornmuskel der Brust|3|10|3|v:T9 26 0 -36>v:T5 14 0 -40>v:C7 5 -4 -42
rhomboidMin|Musculus rhomboideus minor|Rhomboid minor|Kleiner Rautenmuskel|2|14|3|v:C7 4 -6 -42>40 1448 -88>78 1430 -90
serrPostSup|Musculus serratus posterior superior|Serratus posterior superior|Hinterer oberer Sägemuskel|0|38|2|v:T1 4 -8 -42>38 1420 -90>66 1395 -78
serrPostInf|Musculus serratus posterior inferior|Serratus posterior inferior|Hinterer unterer Sägemuskel|2|0|2|v:T11 4 0 -48>46 1205 -92>100 1226 -64=v:L2 4 0 -48>46 1112 -84>94 1142 -62
iliocostalis|Musculus iliocostalis|Iliocostalis|Darmbein-Rippen-Muskel|2|13|5|62 1040 -74>74 1180 -84>64 1330 -92>v:C6 26 0 -18
longissimus|Musculus longissimus|Longissimus|Längster Rückenmuskel|2|15|6|38 1000 -84>42 1160 -88>36 1330 -104>v:C4 26 0 -18>54 1644 -20
spinalis|Musculus spinalis|Spinalis|Dornmuskel|2|7|4|v:L2 7 0 -46>v:T7 8 -8 -42>v:T2 7 -8 -40
subclavius|Musculus subclavius|Subclavius|Unterschlüsselbeinmuskel|2|6|3|34 1441 36>112 1460 12
transThor|Musculus transversus thoracis|Transversus thoracis|Querer Brustkorbmuskel|3|10|1.5|10 1300 78>64 1366 56/10 1290 78>74 1340 54/10 1280 78>82 1312 52
pyramidalis|Musculus pyramidalis|Pyramidalis|Pyramidenmuskel|2|9|2|12 908 50>7 935 80>4 962 88
cremaster|Musculus cremaster|Cremaster|Hodenheber|2|7|1.5|62 945 62>28 905 70>18 882 76
puborectalis|Musculus puborectalis|Puborectalis|Schambein-Mastdarm-Muskel|3|7|2.5|8 893 32>18 880 -5>3 872 -44
pubococc|Musculus pubococcygeus|Pubococcygeus|Schambein-Steißbein-Muskel|3|7|2|11 898 32>24 890 -5>3 872 -58
iliococc|Musculus iliococcygeus|Iliococcygeus|Darmbein-Steißbein-Muskel|3|20|2|62 908 -8>35 888 -30>4 872 -60
coccygeus|Musculus coccygeus|Coccygeus|Steißbeinmuskel|3|14|2|60 898 -38>8 885 -70
analSph|Musculus sphincter ani externus|External anal sphincter|Äußerer Afterschließmuskel|3m|9|3|0 868 -26>10 867 -38>0 868 -50
bulbospong|Musculus bulbospongiosus|Bulbospongiosus|Schwellkörpermuskel|3|8|2.5|3 868 -18>8 868 8>3 880 36
ischiocav|Musculus ischiocavernosus|Ischiocavernosus|Sitzbein-Schwellkörper-Muskel|3|6|2.5|58 862 -24>32 872 8>10 886 36
transPerSup|Musculus transversus perinei superficialis|Superficial transverse perineal|Oberflächlicher querer Dammmuskel|3|5|2|56 864 -22>3 868 -20
transPerProf|Musculus transversus perinei profundus|Deep transverse perineal|Tiefer querer Dammmuskel|3|10|2|48 874 -10>3 876 -4
urethSph|Musculus sphincter urethrae externus|External urethral sphincter|Äußerer Harnröhrenschließmuskel|3m|7|2.5|0 887 18>8 887 8>0 887 -2
fds|Musculus flexor digitorum superficialis|Flexor digitorum superficialis|Oberflächlicher Fingerbeuger|2|20 14|5|f:20 -24 4>f:400 -4 13>f:940 0 13/f:930 5 13>h:92 30 9>h:134 36 13//f:930 2 13>h:96 10 9>h:140 11 13//f:930 -1 13>h:92 -10 9>h:134 -12 13//f:930 -4 13>h:84 -29 9>h:118 -35 12
fdp|Musculus flexor digitorum profundus|Flexor digitorum profundus|Tiefer Fingerbeuger|3|18 13|4|f:80 -14 4>f:500 -5 7>f:940 0 9/f:930 5 9>h:92 30 7>h:182 37 22//f:930 2 9>h:96 10 7>h:190 11 23//f:930 -1 9>h:92 -10 7>h:180 -14 22//f:930 -4 9>h:84 -29 7>h:158 -41 19
fpl|Musculus flexor pollicis longus|Flexor pollicis longus|Langer Daumenbeuger|3|8 5|3|f:250 11 8>f:940 8 11>h:52 44 25>h:98 65 29
pronQuad|Musculus pronator quadratus|Pronator quadratus|Viereckiger Einwärtsdreher|3|38|2|f:850 -14 7>f:850 11 8
ecrb|Musculus extensor carpi radialis brevis|Extensor carpi radialis brevis|Kurzer speichenseitiger Handstrecker|2|10 5|3.5|f:10 24 -14>f:400 20 -11>f:940 7 -10>h:34 5 -6
edm|Musculus extensor digiti minimi|Extensor digiti minimi|Kleinfingerstrecker|2|6 3|2|f:20 18 -20>f:500 -3 -15>f:940 -9 -11>h:86 -29 -9
supinator|Musculus supinator|Supinator|Auswärtsdreher|3|15|3|f:20 20 -14>f:140 21 -3>f:280 16 7
apl|Musculus abductor pollicis longus|Abductor pollicis longus|Langer Daumenabspreizer|2|9 4|3|f:300 4 -9>f:700 19 -8>f:950 16 3>h:22 24 8
epb|Musculus extensor pollicis brevis|Extensor pollicis brevis|Kurzer Daumenstrecker|2|6 3|2|f:500 10 -9>f:800 19 -8>h:16 25 0>h:54 50 9
epl|Musculus extensor pollicis longus|Extensor pollicis longus|Langer Daumenstrecker|2|6 3|2|f:380 -4 -11>f:920 2 -13>h:50 40 6>h:96 66 17
extIndicis|Musculus extensor indicis|Extensor indicis|Zeigefingerstrecker|2|6 3|2|f:600 -8 -11>f:950 0 -12>h:92 28 -9
palmBrev|Musculus palmaris brevis|Palmaris brevis|Kurzer Hohlhandmuskel|2|16|1.2|h:28 -4 17>h:30 -28 12
fpb|Musculus flexor pollicis brevis|Flexor pollicis brevis|Kurzer Daumenbeuger|2|8|3|h:22 8 14>h:56 44 24
oppPoll|Musculus opponens pollicis|Opponens pollicis|Daumengegensteller|3|12|3|h:20 14 11>h:42 38 17
addPoll|Musculus adductor pollicis|Adductor pollicis|Daumenanzieher|3|22 6|2.5|h:64 5 7>h:57 46 17/h:34 0 8>h:55 44 17
fdmbH|Musculus flexor digiti minimi brevis manus|Flexor digiti minimi brevis (hand)|Kurzer Kleinfingerbeuger|2|6|2.5|h:24 -9 13>h:84 -27 9
oppDm|Musculus opponens digiti minimi|Opponens digiti minimi|Kleinfingergegensteller|3|9|2.5|h:24 -9 10>h:70 -26 7
psoasMin|Musculus psoas minor|Psoas minor|Kleiner Lendenmuskel|2|6|2|v:T12 17 -10 8>v:L3 30 0 22>58 935 48
obtInt|Musculus obturatorius internus|Obturator internus|Innerer Hüftlochmuskel|3|20 8|4|28 902 14>56 893 -30>90 900 -38>138 908 -20
obtExt|Musculus obturatorius externus|Obturator externus|Äußerer Hüftlochmuskel|3|20 7|4|24 884 40>72 890 14>108 902 -20>136 904 -18
gemSup|Musculus gemellus superior|Superior gemellus|Oberer Zwillingsmuskel|3|6|3|68 908 -34>100 914 -38>140 918 -22
gemInf|Musculus gemellus inferior|Inferior gemellus|Unterer Zwillingsmuskel|3|6|3|68 882 -42>100 890 -40>138 902 -24
quadFem|Musculus quadratus femoris|Quadratus femoris|Viereckiger Schenkelmuskel|2|26|4|74 862 -36>126 868 -26
vastInt|Musculus vastus intermedius (m. quadriceps femoris)|Vastus intermedius (quadriceps)|Mittlerer Schenkelmuskel (Quadrizeps)|2|30 20|6|134 862 14>126 720 24>108 560 24
articGenus|Musculus articularis genus|Articularis genus|Kniegelenkmuskel|3|10|2|110 610 18>104 556 20
pectineus|Musculus pectineus|Pectineus|Kammmuskel|2|22|4|36 912 46>82 885 34>120 848 2
addBrev|Musculus adductor brevis|Adductor brevis|Kurzer Schenkelanzieher|3|20|5|18 890 42>70 850 24>118 795 -2
ehl|Musculus extensor hallucis longus|Extensor hallucis longus|Langer Großzehenstrecker|2|8 4|3|118 340 -4>104 170 6>90 74 32>80 32 116>79 24 160
fibBrev|Musculus fibularis brevis|Fibularis (peroneus) brevis|Kurzer Wadenbeinmuskel|2|9 5|3.5|131 260 -14>130 130 -28>130 70 -30>129 38 40
fibTert|Musculus fibularis tertius|Fibularis (peroneus) tertius|Dritter Wadenbeinmuskel|2|6 4|2|123 210 -8>114 90 8>128 42 50
bicepsFemS|Musculus biceps femoris, caput breve|Biceps femoris, short head (hamstrings)|Zweiköpfiger Schenkelmuskel, kurzer Kopf (Beinbeuger)|2|10 9|5|116 700 -10>122 610 -28>131 520 -34>134 470 -27
plantaris|Musculus plantaris|Plantaris|Sohlenspanner|2|8 3|2.5|124 524 -34>112 450 -42>92 260 -42>98 54 -70
fdl|Musculus flexor digitorum longus|Flexor digitorum longus|Langer Zehenbeuger|3|9 5|3|92 380 -14>88 200 -18>78 84 -24>90 34 14>115 20 96
fhl|Musculus flexor hallucis longus|Flexor hallucis longus|Langer Großzehenbeuger|3|11 5|4|127 300 -28>116 150 -32>90 64 -30>84 28 40>79 9 160
abdHall|Musculus abductor hallucis|Abductor hallucis|Großzehenabspreizer|2|13 7|3|88 26 -50>78 34 10>70 16 112
fdbP|Musculus flexor digitorum brevis|Flexor digitorum brevis|Kurzer Zehenbeuger|2|14 22|3|100 20 -48>106 20 25>116 10 104
admP|Musculus abductor digiti minimi pedis|Abductor digiti minimi (foot)|Kleinzehenabspreizer|2|11 6|3|112 24 -50>134 20 20>152 12 88
quadPlant|Musculus quadratus plantae|Quadratus plantae|Quadratischer Sohlenmuskel|3|20|3|102 24 -30>102 28 26
fhb|Musculus flexor hallucis brevis|Flexor hallucis brevis|Kurzer Großzehenbeuger|3|14|3|104 32 46>79 12 116
addHall|Musculus adductor hallucis|Adductor hallucis|Großzehenanzieher|3|10|2.5|114 32 50>84 12 112/144 11 86>115 9 104>84 11 112
fdmbP|Musculus flexor digiti minimi brevis pedis|Flexor digiti minimi brevis (foot)|Kurzer Kleinzehenbeuger|3|7|2.5|127 28 52>148 10 92
ehb|Musculus extensor hallucis brevis|Extensor hallucis brevis|Kurzer Großzehenstrecker|2|9 5|2|106 58 10>94 56 60>80 32 118`,
  LROWS = `tsPalm|Aponeurosis palmaris|Palmar tendon sheet (palmar aponeurosis)|Sehnenplatte der Handfläche (Palmaraponeurose)|10 8|1|h:18 3 17>h:50 18 15>h:88 28 12/h:18 2 17>h:52 8 15>h:92 10 12/h:18 0 17>h:50 -4 15>h:88 -9 12/h:18 -2 17>h:46 -13 15>h:81 -26 12
tsBiceps|Aponeurosis musculi bicipitis brachii (lacertus fibrosus)|Biceps tendon sheet at the elbow (lacertus fibrosus)|Bizeps-Sehnenplatte am Ellenbogen (Lacertus fibrosus)|9 14|1|272 1120 18>272 1096 20>268 1066 14
lgTMJ|Ligamentum laterale articulationis temporomandibularis|Lateral ligament of the jaw joint|Seitenband des Kiefergelenks|7|1.4|58 1669 8>54 1652 -3
lgStylomand|Ligamentum stylomandibulare|Stylomandibular ligament|Griffel-Unterkiefer-Band|4|1|46 1621 5>47 1614 10
lgSphenomand|Ligamentum sphenomandibulare|Sphenomandibular ligament|Keilbein-Unterkiefer-Band|4|1|32 1648 6>44 1630 9
lgStylohyoid|Ligamentum stylohyoideum|Stylohyoid ligament|Griffel-Zungenbein-Band|2.5|1|46 1620 4>12 1566 25
lgThyrohy|Membrana thyrohyoidea|Thyrohyoid membrane|Schildknorpel-Zungenbein-Membran|18|1|7 1544 27>7 1561 29
lgCricothy|Ligamentum cricothyroideum medianum|Median cricothyroid ligament|Mittleres Ring-Schildknorpel-Band|8|1|m0 1519 27>0 1531 28
lgNuchae|Ligamentum nuchae|Nuchal ligament|Nackenband|0|.8|m0 1672 -88>0 1590 -62>v:C7 0 -6 -46=0 1640 -44>v:C3 0 0 -32>v:C7 0 0 -36
lgAlar|Ligamenta alaria|Alar ligaments|Flügelbänder|4|1.4|m2 1598 -9>13 1612 -12
lgApicis|Ligamentum apicis dentis|Apical ligament of the dens|Zahnspitzenband|3|1|m0 1601 -9>0 1613 -6
lgTransAtl|Ligamentum transversum atlantis|Transverse ligament of the atlas|Querband des Atlas|6|1.2|m0 1595 -17>9 1595 -16>17 1595 -13
lgTectoria|Membrana tectoria|Tectorial membrane|Deckmembran|10|.8|m0 1575 -25>0 1613 -20
lgAOant|Membrana atlantooccipitalis anterior|Anterior atlanto-occipital membrane|Vordere Atlas-Hinterhaupt-Membran|0|.8|m0 1598 3>0 1606 0>0 1614 -4=11 1598 1>10 1606 -2>9 1614 -6
lgAOpost|Membrana atlantooccipitalis posterior|Posterior atlanto-occipital membrane|Hintere Atlas-Hinterhaupt-Membran|22|.8|m0 1597 -41>0 1624 -44
lgSCant|Ligamentum sternoclaviculare anterius|Anterior sternoclavicular ligament|Vorderes Brustbein-Schlüsselbein-Band|11|1.3|8 1442 42>24 1452 40
lgSCpost|Ligamentum sternoclaviculare posterius|Posterior sternoclavicular ligament|Hinteres Brustbein-Schlüsselbein-Band|10|1.3|8 1442 26>24 1452 20
lgInterclav|Ligamentum interclaviculare|Interclavicular ligament|Zwischenschlüsselbeinband|5|1.4|m0 1450 34>18 1459 30
lgCostoclav|Ligamentum costoclaviculare|Costoclavicular ligament|Rippen-Schlüsselbein-Band|10|1.5|38 1438 34>42 1453 34
lgAC|Ligamentum acromioclaviculare|Acromioclavicular ligament|Schultereckgelenkband|12|1.4|164 1475 -20>184 1472 -24
lgTrapezoid|Ligamentum trapezoideum (lig. coracoclaviculare)|Trapezoid ligament (coracoclavicular)|Trapezförmiges Band (Rabenschnabel-Schlüsselbein-Band)|9|1.4|150 1444 0>146 1464 -11
lgConoid|Ligamentum conoideum (lig. coracoclaviculare)|Conoid ligament (coracoclavicular)|Kegelförmiges Band (Rabenschnabel-Schlüsselbein-Band)|6|1.4|142 1450 -14>130 1463 -4
lgCoracoacr|Ligamentum coracoacromiale|Coracoacromial ligament|Rabenschnabel-Schulterdach-Band|10|1.4|152 1441 10>184 1464 -12
lgCoracohum|Ligamentum coracohumerale|Coracohumeral ligament|Rabenschnabel-Oberarm-Band|9|1.4|150 1444 2>172 1450 -4>188 1436 -6
lgGlenohum|Ligamenta glenohumeralia|Glenohumeral ligaments|Schultergelenkbänder|6|1.3|152 1432 -26>166 1440 8>184 1428 6/152 1420 -26>166 1424 10>186 1414 4/152 1406 -30>166 1406 6>184 1402 0
lgTransHum|Ligamentum transversum humeri|Transverse humeral ligament|Querband des Oberarms|9|1|178 1420 10>192 1414 4
lgTransScap|Ligamentum transversum scapulae superius|Superior transverse scapular ligament|Oberes Schulterblattquerband|4|1|116 1433 -62>136 1442 -24
lgUCLelb|Ligamentum collaterale ulnare|Ulnar collateral ligament (elbow)|Inneres Ellenbogen-Seitenband|11 7|1.5|253 1136 -24>f:80 -16 -8
lgRCLelb|Ligamentum collaterale radiale|Radial collateral ligament (elbow)|Äußeres Ellenbogen-Seitenband|7 10|1.5|300 1137 -24>f:75 25 0
lgAnnulare|Ligamentum anulare radii|Annular ligament of the radius|Speichenringband|7|1.2|f:85 3 -8>f:85 20 -10>f:85 27 2>f:85 18 13>f:85 3 9
lgChorda|Chorda obliqua|Oblique cord|Schräge Sehne des Unterarms|3|1|f:110 -6 -2>f:200 9 0
lgMembAnt|Membrana interossea antebrachii|Interosseous membrane of the forearm|Zwischenknochenmembran des Unterarms|0|.8|f:200 9 -3>f:550 10 -1>f:900 5 0=f:200 -8 -4>f:550 -9 -1>f:900 -9 0
lgTFCC|Discus articularis (articulatio radioulnaris distalis)|Triangular fibrocartilage (TFCC)|Dreieckiger Faserknorpel des Handgelenks (TFCC)|9|1.5|f:1000 -14 0>f:985 2 0
lgRCpalm|Ligamentum radiocarpale palmare|Palmar radiocarpal ligament|Handflächenseitiges Speichen-Handwurzel-Band|16|1.2|f:950 8 10>h:12 1 8
lgRCdors|Ligamentum radiocarpale dorsale|Dorsal radiocarpal ligament|Handrückenseitiges Speichen-Handwurzel-Band|14|1.2|f:950 5 -10>h:11 -7 -7
lgUCpalm|Ligamentum ulnocarpale palmare|Palmar ulnocarpal ligament|Ellen-Handwurzel-Band|8|1.2|f:965 -13 7>h:12 -3 8
lgUCLwr|Ligamentum collaterale carpi ulnare|Ulnar collateral ligament (wrist)|Ellenseitiges Handgelenk-Seitenband|5|1.2|f:960 -21 0>h:11 -17 0
lgRCLwr|Ligamentum collaterale carpi radiale|Radial collateral ligament (wrist)|Speichenseitiges Handgelenk-Seitenband|5|1.2|f:955 17 0>h:11 19 0
lgScapholun|Ligamentum scapholunatum|Scapholunate ligament|Kahnbein-Mondbein-Band|6|1.2|h:9 11 -7>h:10 1 -7
lgLunotriq|Ligamentum lunotriquetrum|Lunotriquetral ligament|Mondbein-Dreieckbein-Band|6|1.2|h:10 1 -8>h:10 -9 -7
lgIntercarp|Ligamenta intercarpalia|Intercarpal ligaments|Zwischenhandwurzelbänder|5|1|h:11 12 7>h:23 6 7/h:11 0 8>h:23 -4 7/h:11 -9 7>h:22 -14 7/h:23 17 -6>h:24 5 -6>h:24 -5 -6>h:22 -14 -6
lgCMC|Ligamenta carpometacarpalia|Carpometacarpal ligaments|Handwurzel-Mittelhand-Bänder|5|1|h:22 18 -6>h:26 24 2/h:24 6 -7>h:36 14 -6/h:25 -3 -7>h:36 5 -6/h:24 -8 -7>h:36 -5 -6/h:22 -15 -7>h:36 -14 -6
lgFlexRet|Retinaculum musculorum flexorum manus|Flexor retinaculum (carpal tunnel)|Karpalband (Karpaltunneldach)|15|1.2|h:17 19 9>h:18 2 15>h:16 -15 10
lgExtRet|Retinaculum musculorum extensorum manus|Extensor retinaculum (hand)|Strecksehnenhalteband der Hand|14|1|f:920 18 -6>f:930 0 -14>f:950 -20 -5
lgIliolumb|Ligamentum iliolumbale|Iliolumbar ligament|Darmbein-Lenden-Band|10|2|v:L5 35 0 -27>72 1030 -68
lgSIant|Ligamenta sacroiliaca anteriora|Anterior sacroiliac ligaments|Vordere Kreuz-Darmbein-Bänder|34|1.4|36 972 -44>62 968 -42
lgSIpost|Ligamenta sacroiliaca posteriora|Posterior sacroiliac ligaments|Hintere Kreuz-Darmbein-Bänder|26|1.6|18 958 -78>46 1000 -87
lgSIint|Ligamenta sacroiliaca interossea|Interosseous sacroiliac ligaments|Zwischenknochenbänder des Kreuz-Darmbein-Gelenks|22|3|38 980 -70>54 990 -72
lgSacrotub|Ligamentum sacrotuberale|Sacrotuberous ligament|Kreuzbein-Sitzbein-Band|22 12|2|24 938 -80>48 900 -62>66 866 -42
lgSacrospin|Ligamentum sacrospinale|Sacrospinous ligament|Kreuzbein-Sitzbeinstachel-Band|14 6|1.6|14 902 -76>66 906 -32
lgSacrococ|Ligamentum sacrococcygeum|Sacrococcygeal ligament|Kreuzbein-Steißbein-Band|8|1.2|m0 900 -84>0 868 -71
lgPubSup|Ligamentum pubicum superius|Superior pubic ligament|Oberes Schambeinband|6|1.4|m0 914 46>14 916 46
lgPubInf|Ligamentum pubicum inferius|Inferior pubic ligament|Unteres Schambeinband|6|1.4|m0 884 38>11 884 38
lgSymph|Discus interpubicus (symphysis pubica)|Pubic symphysis|Schambeinfuge|0|1|m0 912 52>0 892 48=0 912 36>0 892 34
lgInguinal|Ligamentum inguinale|Inguinal ligament|Leistenband|6|1.6|116 1008 48>70 960 62>15 914 54
lgObtMemb|Membrana obturatoria|Obturator membrane|Hüftlochmembran|28|.9|30 898 38>68 890 0
lgIliofem|Ligamentum iliofemorale|Iliofemoral ligament|Darmbein-Schenkel-Band|10 14|2|104 970 38>120 934 26>130 892 12/104 970 38>126 946 22>140 922 6
lgPubofem|Ligamentum pubofemorale|Pubofemoral ligament|Schambein-Schenkel-Band|12 8|1.6|56 916 44>94 908 28>118 884 10
lgIschiofem|Ligamentum ischiofemorale|Ischiofemoral ligament|Sitzbein-Schenkel-Band|14 8|1.8|78 908 -30>104 928 -26>134 920 -16
lgCapFem|Ligamentum capitis femoris|Ligament of the head of the femur|Schenkelkopfband|4|1.2|86 911 2>84 926 6
lgZona|Zona orbicularis|Zona orbicularis (hip)|Ringband des Hüftgelenks|6|1.4|112 948 -2>118 934 18>112 906 12>106 902 -4
lgTransAcet|Ligamentum transversum acetabuli|Transverse acetabular ligament|Querband der Hüftpfanne|5|1.3|92 908 24>96 904 2>90 910 -18
lgACL|Ligamentum cruciatum anterius|Anterior cruciate ligament (ACL)|Vorderes Kreuzband|6|2.4|112 512 -18>104 500 -8>96 487 6
lgPCL|Ligamentum cruciatum posterius|Posterior cruciate ligament (PCL)|Hinteres Kreuzband|7|2.8|90 508 -14>96 498 -20>101 480 -26
lgMCL|Ligamentum collaterale tibiale|Medial collateral ligament (MCL)|Innenband des Knies|11|1.6|62 516 -10>61 480 -6>80 420 4
lgLCL|Ligamentum collaterale fibulare|Lateral collateral ligament (LCL)|Außenband des Knies|5|2|140 514 -12>141 490 -18>135 470 -22
lgMenMed|Meniscus medialis|Medial meniscus|Innenmeniskus|6|1.8|95 492 12>76 492 12>65 492 -4>74 492 -24>92 492 -18
lgMenLat|Meniscus lateralis|Lateral meniscus|Außenmeniskus|6|1.8|105 492 8>124 492 11>136 492 -5>126 492 -23>108 492 -14
lgTransGen|Ligamentum transversum genus|Transverse ligament of the knee|Querband des Knies|3|1|82 492 16>116 492 15
lgMenFem|Ligamenta meniscofemoralia|Meniscofemoral ligaments|Meniskus-Schenkel-Bänder|3|1|118 494 -26>88 508 -26
lgPopObl|Ligamentum popliteum obliquum|Oblique popliteal ligament|Schräges Kniekehlenband|9|1.2|72 480 -28>122 522 -36
lgPopArc|Ligamentum popliteum arcuatum|Arcuate popliteal ligament|Bogenband der Kniekehle|8|1.2|133 470 -28>118 506 -37
lgRetMed|Retinaculum patellae mediale|Medial patellar retinaculum|Inneres Kniescheiben-Halteband|12|1|82 522 30>70 502 22>76 474 18
lgRetLat|Retinaculum patellae laterale|Lateral patellar retinaculum|Äußeres Kniescheiben-Halteband|12|1|118 522 30>130 502 20>124 474 16
lgMPFL|Ligamentum patellofemorale mediale|Medial patellofemoral ligament (MPFL)|Inneres Kniescheiben-Oberschenkel-Band|8|1.1|82 526 28>64 524 12>62 520 -6
lgFibHead|Ligamenta capitis fibulae|Ligaments of the fibular head|Wadenbeinkopfbänder|7|1.3|124 472 10>134 464 -14/122 472 -24>133 464 -31
lgMembCru|Membrana interossea cruris|Interosseous membrane of the leg|Zwischenknochenmembran des Unterschenkels|0|.8|106 440 -4>104 290 -4>104 130 -10=127 440 -20>126 290 -19>118 130 -19
lgTibfibA|Ligamentum tibiofibulare anterius|Anterior tibiofibular ligament (syndesmosis)|Vorderes Syndesmosenband|8|1.4|106 112 0>123 94 -13
lgTibfibP|Ligamentum tibiofibulare posterius|Posterior tibiofibular ligament (syndesmosis)|Hinteres Syndesmosenband|8|1.4|102 110 -28>122 94 -28
lgDeltoid|Ligamentum deltoideum|Deltoid ligament (ankle)|Deltaband (Innenband des Sprunggelenks)|8|1.5|77 88 -6>84 66 26/76 87 -10>84 56 -10/77 88 -15>86 74 -28
lgATFL|Ligamentum talofibulare anterius|Anterior talofibular ligament (ATFL)|Vorderes Außenband des Sprunggelenks|6|1.4|125 80 -14>112 76 6
lgCFL|Ligamentum calcaneofibulare|Calcaneofibular ligament (CFL)|Mittleres Außenband des Sprunggelenks|5|1.5|125 72 -22>116 44 -34
lgPTFL|Ligamentum talofibulare posterius|Posterior talofibular ligament (PTFL)|Hinteres Außenband des Sprunggelenks|6|1.5|121 78 -28>102 74 -34
lgTaloCalc|Ligamentum talocalcaneum interosseum|Interosseous talocalcaneal ligament|Zwischenknochenband von Sprung- und Fersenbein|9|1.6|103 66 2>105 56 0
lgSpring|Ligamentum calcaneonaviculare plantare|Spring ligament|Pfannenband|10|1.5|92 52 0>88 50 32
lgLongPlant|Ligamentum plantare longum|Long plantar ligament|Langes Sohlenband|0|1.5|96 20 -28>104 30 22>100 34 64=108 20 -28>118 30 22>120 32 60
lgShortPlant|Ligamentum calcaneocuboideum plantare|Plantar calcaneocuboid ligament|Kurzes Sohlenband|10|1.4|110 31 10>118 30 30
lgBifurc|Ligamentum bifurcatum|Bifurcate ligament|Gabelband|5|1.2|110 54 14>98 64 32/110 54 14>119 54 32
lgTaloNav|Ligamentum talonaviculare|Dorsal talonavicular ligament|Sprungbein-Kahnbein-Band|11|1.2|93 78 22>91 73 36
lgLisfranc|Ligamentum cuneometatarsale interosseum (Lisfranc)|Lisfranc ligament|Lisfranc-Band|5|1.5|87 46 58>96 46 68
lgTMT|Ligamenta tarsometatarsalia|Tarsometatarsal ligaments|Fußwurzel-Mittelfuß-Bänder|6|1|82 61 54>83 55 70/96 62 52>96 54 66/107 59 50>107 51 65/118 54 40>117 46 60/124 48 40>127 40 54
lgRetExtF|Retinaculum musculorum extensorum pedis|Extensor retinaculum (ankle)|Strecksehnenhalteband am Sprunggelenk|11|1|82 140 0>98 142 18>124 138 -14/121 54 2>102 88 24>84 84 4
lgRetFlexF|Retinaculum musculorum flexorum pedis|Flexor retinaculum (tarsal tunnel)|Beugesehnenhalteband (Tarsaltunneldach)|13|1|76 84 -14>80 62 -34>88 42 -56
lgRetFib|Retinaculum musculorum fibularium|Fibular retinaculum|Wadenbeinsehnen-Halteband|9|1|128 78 -22>122 48 -46`;
