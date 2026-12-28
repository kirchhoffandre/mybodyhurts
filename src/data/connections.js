import { SPINE } from './terms.js';
import { MARKS } from './marks.js';

/** Where each muscle or tendon starts and ends, in simplified wording: id|from|to|von|nach. */
export const CONN = Object.fromEntries(
  `frontalis|tendon sheet on top of the skull|skin of the eyebrows and forehead|Sehnenplatte auf dem Schädeldach|Haut von Augenbrauen und Stirn
occipitalis|back of the skull|tendon sheet on top of the skull|Hinterkopf|Sehnenplatte auf dem Schädeldach
temporalis|side of the skull (temple)|lower jaw (coronoid process)|Seite des Schädels (Schläfe)|Unterkiefer (Kronenfortsatz)
masseter|cheekbone and its arch|angle and outer side of the lower jaw|Jochbein und Jochbogen|Winkel und Außenseite des Unterkiefers
orbOculi|inner corner of the eye socket|skin around the eye and eyelids|innerer Rand der Augenhöhle|Haut um das Auge und Augenlider
orbOris|upper and lower jaw and nearby face muscles|skin and lining of the lips|Ober- und Unterkiefer und benachbarte Gesichtsmuskeln|Haut und Schleimhaut der Lippen
zygomaticus|cheekbone|corner of the mouth|Jochbein|Mundwinkel
scm|top of the breastbone and inner collarbone|bony bump behind the ear (mastoid)|oberes Brustbein und inneres Schlüsselbein|Knochen hinter dem Ohr (Warzenfortsatz)
sternohyoid|top of the breastbone and inner end of the collarbone|tongue bone (hyoid)|oberes Brustbein und inneres Ende des Schlüsselbeins|Zungenbein
scalMed|side of the neck vertebrae C2 to C7|1st rib|Seite der Halswirbel C2 bis C7|1. Rippe
splenius|ligament at the back of the neck and vertebrae C7 to T3|bump behind the ear and back of the skull|Nackenband und Wirbel C7 bis Th3|Knochen hinter dem Ohr und Hinterkopf
trapezius|back of the skull, neck ligament and vertebrae C7 to T12|outer collarbone and shoulder blade (acromion and spine)|Hinterkopf, Nackenband und Wirbel C7 bis Th12|äußeres Schlüsselbein und Schulterblatt (Schulterhöhe und Gräte)
pecMajor|inner collarbone, breastbone, upper rib cartilages and the sheath of the abdominal muscles|front of the upper arm bone|inneres Schlüsselbein, Brustbein, obere Rippenknorpel und Hülle der Bauchmuskeln|Vorderseite des Oberarmknochens
serratus|outer side of the upper 8 to 9 ribs|front of the inner edge of the shoulder blade|Außenseite der oberen 8 bis 9 Rippen|Vorderseite des inneren Schulterblattrands
rectusAbd|pubic bone|lower end of the breastbone and rib cartilages 5 to 7|Schambein|unteres Brustbein und Rippenknorpel 5 bis 7
obliquusExt|outer side of ribs 5 to 12|midline of the belly, pubic bone and iliac crest|Außenseite der Rippen 5 bis 12|Mittellinie des Bauchs, Schambein und Beckenkamm
latissimus|vertebrae T7 to L5, sacrum, iliac crest and lower ribs|front of the upper arm bone|Wirbel Th7 bis L5, Kreuzbein, Beckenkamm und untere Rippen|Vorderseite des Oberarmknochens
infraspinatus|back of the shoulder blade, below its spine|outer top of the upper arm bone (greater tubercle)|Rückseite des Schulterblatts unterhalb der Gräte|außen oben am Oberarmknochen (großer Höcker)
teresMajor|lower corner of the shoulder blade|front of the upper arm bone|unterer Winkel des Schulterblatts|Vorderseite des Oberarmknochens
rhomboid|vertebrae T2 to T5|inner edge of the shoulder blade|Wirbel Th2 bis Th5|innerer Rand des Schulterblatts
erector|sacrum, iliac crest and lower back vertebrae|ribs, vertebrae and back of the skull|Kreuzbein, Beckenkamm und Lendenwirbel|Rippen, Wirbel und Hinterkopf
gluteMax|back of the hip bone, sacrum and tailbone|IT band and back of the upper thigh bone|hinteres Becken, Kreuzbein und Steißbein|Iliotibialband und Rückseite des oberen Oberschenkelknochens
gluteMed|outer side of the hip bone (ilium)|outer top of the thigh bone (greater trochanter)|Außenseite des Beckens (Darmbein)|außen oben am Oberschenkelknochen (großer Rollhügel)
tfl|front corner of the hip bone (ASIS) and iliac crest|outer side of the shin bone, by way of the IT band|vorderer Beckenstachel und Beckenkamm|Außenseite des Schienbeins, über das Iliotibialband
iliopsoas|lower back vertebrae and inside of the hip bone|inner top of the thigh bone (lesser trochanter)|Lendenwirbel und Innenseite des Beckens|innen oben am Oberschenkelknochen (kleiner Rollhügel)
deltoid|outer collarbone and shoulder blade (acromion and spine)|outer middle of the upper arm bone|äußeres Schlüsselbein und Schulterblatt (Schulterhöhe und Gräte)|Außenseite des Oberarmknochens, etwa in der Mitte
coraco|shoulder blade (coracoid process)|inner middle of the upper arm bone|Schulterblatt (Rabenschnabelfortsatz)|Innenseite des Oberarmknochens, etwa in der Mitte
biceps|shoulder blade (above the socket and coracoid process)|radius below the elbow and the forearm fascia|Schulterblatt (über der Gelenkpfanne und Rabenschnabelfortsatz)|Speiche unterhalb des Ellenbogens und Unterarmfaszie
brachialis|lower front of the upper arm bone|top of the ulna, at the front|untere Vorderseite des Oberarmknochens|Elle oben vorne
triceps|shoulder blade below the socket and back of the upper arm bone|tip of the elbow (olecranon)|Schulterblatt unter der Gelenkpfanne und Rückseite des Oberarmknochens|Ellenbogenspitze (Olekranon)
brachiorad|outer lower end of the upper arm bone|radius near the wrist, thumb side|außen am unteren Oberarmknochen|Speiche nahe dem Handgelenk, Daumenseite
pronator|inner elbow and top of the ulna|outer middle of the radius|innerer Ellenbogen und obere Elle|Außenseite der Speiche, etwa in der Mitte
fcr|inner elbow|base of the 2nd and 3rd hand bones, palm side|innerer Ellenbogen|Basis des 2. und 3. Mittelhandknochens, Handflächenseite
palmaris|inner elbow|tendon sheet of the palm|innerer Ellenbogen|Sehnenplatte der Handfläche
fcu|inner elbow and back of the ulna|wrist bones on the little-finger side (pisiform, hamate) and 5th hand bone|innerer Ellenbogen und Rückseite der Elle|Handwurzel auf der Kleinfingerseite (Erbsenbein, Hakenbein) und 5. Mittelhandknochen
ecr|upper arm bone just above the outer elbow|back of the 2nd hand bone|Oberarmknochen knapp über dem äußeren Ellenbogen|Rückseite des 2. Mittelhandknochens
extDig|outer elbow|back of the middle and end bones of fingers 2 to 5|äußerer Ellenbogen|Rückseite der Mittel- und Endglieder der Finger 2 bis 5
ecu|outer elbow and back of the ulna|base of the 5th hand bone|äußerer Ellenbogen und Rückseite der Elle|Basis des 5. Mittelhandknochens
apb|wrist bones on the thumb side and wrist band (flexor retinaculum)|base of the thumb|Handwurzelknochen der Daumenseite und Halteband am Handgelenk|Grundglied des Daumens
adminH|pisiform bone of the wrist|base of the little finger|Erbsenbein der Handwurzel|Grundglied des kleinen Fingers
interossei|facing sides of neighbouring hand bones|base of fingers 2 to 4 and their extensor tendons|einander zugewandte Seiten der Mittelhandknochen|Grundglieder der Finger 2 bis 4 und ihre Strecksehnen
sartorius|front corner of the hip bone (ASIS)|inner side of the shin bone, below the knee|vorderer Beckenstachel|Innenseite des Schienbeins unterhalb des Knies
rectusFem|front of the hip bone (AIIS) and rim of the hip socket|kneecap, then the shin bone by the patellar ligament|unterer vorderer Beckenstachel und Rand der Hüftpfanne|Kniescheibe, weiter über das Kniescheibenband zum Schienbein
vastusLat|outer and back side of the thigh bone|kneecap, then the shin bone by the patellar ligament|Außen- und Rückseite des Oberschenkelknochens|Kniescheibe, weiter über das Kniescheibenband zum Schienbein
vastusMed|inner and back side of the thigh bone|kneecap, then the shin bone by the patellar ligament|Innen- und Rückseite des Oberschenkelknochens|Kniescheibe, weiter über das Kniescheibenband zum Schienbein
addLong|pubic bone|middle of the back of the thigh bone|Schambein|Mitte der Rückseite des Oberschenkelknochens
addMag|pubic bone and sit bone|back of the thigh bone and its inner lower end|Schambein und Sitzbein|Rückseite des Oberschenkelknochens und dessen inneres unteres Ende
gracilis|pubic bone|inner side of the shin bone, below the knee|Schambein|Innenseite des Schienbeins unterhalb des Knies
itb|iliac crest, TFL and gluteus maximus|outer front of the shin bone (Gerdy’s tubercle)|Beckenkamm, Schenkelbindenspanner und großer Gesäßmuskel|außen vorne am Schienbein (Gerdy-Höcker)
bicepsFem|sit bone|top of the fibula|Sitzbein|Kopf des Wadenbeins
bicepsFemS|back of the thigh bone, middle|top of the fibula|Rückseite des Oberschenkelknochens, Mitte|Kopf des Wadenbeins
semitend|sit bone|inner side of the shin bone, below the knee|Sitzbein|Innenseite des Schienbeins unterhalb des Knies
semimemb|sit bone|back of the inner top of the shin bone|Sitzbein|hinten innen oben am Schienbein
tibAnt|outer side of the shin bone|inner side of the foot (medial cuneiform and 1st metatarsal)|Außenseite des Schienbeins|Innenseite des Fußes (inneres Keilbein und 1. Mittelfußknochen)
edl|outer top of the shin bone and front of the fibula|middle and end bones of toes 2 to 5|außen oben am Schienbein und Vorderseite des Wadenbeins|Mittel- und Endglieder der Zehen 2 bis 5
fibularis|top and outer side of the fibula|under the foot to the medial cuneiform and 1st metatarsal|Kopf und Außenseite des Wadenbeins|unter dem Fuß zum inneren Keilbein und 1. Mittelfußknochen
soleus|back of the upper fibula and shin bone|heel bone, by the Achilles tendon|Rückseite von oberem Wadenbein und Schienbein|Fersenbein, über die Achillessehne
gastrocL|back of the lower thigh bone above the knee, outer side|heel bone, by the Achilles tendon|Rückseite des unteren Oberschenkelknochens über dem Knie, außen|Fersenbein, über die Achillessehne
gastrocM|back of the lower thigh bone above the knee, inner side|heel bone, by the Achilles tendon|Rückseite des unteren Oberschenkelknochens über dem Knie, innen|Fersenbein, über die Achillessehne
achilles|calf muscles (gastrocnemius and soleus)|back of the heel bone|Wadenmuskeln (Zwillingswadenmuskel und Schollenmuskel)|Rückseite des Fersenbeins
edb|top of the heel bone|extensor tendons of toes 2 to 4|Oberseite des Fersenbeins|Strecksehnen der Zehen 2 bis 4
plantar|underside of the heel bone|base of the toes|Unterseite des Fersenbeins|Grundglieder der Zehen
supraspinatus|back of the shoulder blade, above its spine|outer top of the upper arm bone (greater tubercle)|Rückseite des Schulterblatts oberhalb der Gräte|außen oben am Oberarmknochen (großer Höcker)
teresMinor|outer edge of the shoulder blade|outer top of the upper arm bone (greater tubercle)|äußerer Rand des Schulterblatts|außen oben am Oberarmknochen (großer Höcker)
subscapularis|front of the shoulder blade|front top of the upper arm bone (lesser tubercle)|Vorderseite des Schulterblatts|vorne oben am Oberarmknochen (kleiner Höcker)
levatorScap|side of the neck vertebrae C1 to C4|upper corner and inner edge of the shoulder blade|Seite der Halswirbel C1 bis C4|oberer Winkel und innerer Rand des Schulterblatts
pecMinor|front of ribs 3 to 5|shoulder blade (coracoid process)|Vorderseite der Rippen 3 bis 5|Schulterblatt (Rabenschnabelfortsatz)
quadLumb|iliac crest|12th rib and side of the lower back vertebrae|Beckenkamm|12. Rippe und Seite der Lendenwirbel
psoas|side of vertebrae T12 to L5|inner top of the thigh bone (lesser trochanter)|Seite der Wirbel Th12 bis L5|innen oben am Oberschenkelknochen (kleiner Rollhügel)
iliacus|inside of the hip bone (ilium)|inner top of the thigh bone (lesser trochanter)|Innenseite des Beckens (Darmbein)|innen oben am Oberschenkelknochen (kleiner Rollhügel)
piriformis|front of the sacrum|outer top of the thigh bone (greater trochanter)|Vorderseite des Kreuzbeins|außen oben am Oberschenkelknochen (großer Rollhügel)
gluteMin|outer side of the hip bone (ilium)|front of the greater trochanter of the thigh bone|Außenseite des Beckens (Darmbein)|Vorderseite des großen Rollhügels am Oberschenkelknochen
popliteus|outer lower end of the thigh bone|back of the upper shin bone|außen am unteren Oberschenkelknochen|Rückseite des oberen Schienbeins
tibPost|back of the shin bone and fibula|inner side of the foot (navicular and medial cuneiform)|Rückseite von Schienbein und Wadenbein|Innenseite des Fußes (Kahnbein und inneres Keilbein)
obliquusInt|iliac crest, back fascia and inguinal ligament|ribs 10 to 12, midline of the belly and pubic bone|Beckenkamm, Rückenfaszie und Leistenband|Rippen 10 bis 12, Mittellinie des Bauchs und Schambein
transvAbd|rib cartilages 7 to 12, back fascia, iliac crest and inguinal ligament|midline of the belly and pubic bone|Rippenknorpel 7 bis 12, Rückenfaszie, Beckenkamm und Leistenband|Mittellinie des Bauchs und Schambein
diaphragma|lower breastbone, ribs 7 to 12 and upper lower-back vertebrae|its own tendon in the middle of the diaphragm|unteres Brustbein, Rippen 7 bis 12 und obere Lendenwirbel|eigene Sehnenplatte in der Mitte des Zwerchfells
multifidus|sacrum and sides of the vertebrae|spines of the vertebrae 2 to 4 levels higher|Kreuzbein und Seiten der Wirbel|Dornfortsätze der Wirbel 2 bis 4 Etagen höher
rotatores|side of one vertebra|spine of the vertebra 1 or 2 levels higher|Seite eines Wirbels|Dornfortsatz des Wirbels 1 oder 2 Etagen höher
interspinales|spine of one vertebra|spine of the next vertebra|Dornfortsatz eines Wirbels|Dornfortsatz des nächsten Wirbels
intertrans|side of one vertebra|side of the next vertebra|Querfortsatz eines Wirbels|Querfortsatz des nächsten Wirbels
levCostarum|side of vertebrae C7 to T11|rib below|Querfortsätze der Wirbel C7 bis Th11|darunterliegende Rippe
intercostExt|lower edge of one rib|upper edge of the rib below|Unterrand einer Rippe|Oberrand der Rippe darunter
intercostInt|lower edge of one rib, on the inside|upper edge of the rib below|innen am Unterrand einer Rippe|Oberrand der Rippe darunter
intercostIntimi|inner side of one rib|inner side of the next rib|Innenseite einer Rippe|Innenseite der nächsten Rippe
subcostales|inner side of the lower ribs near the back|inner side of the ribs 2 or 3 levels away|Innenseite der unteren Rippen nahe dem Rücken|Innenseite der Rippen 2 oder 3 Etagen entfernt
lumbricalsH|tendons of the deep finger flexor|extensor tendons of fingers 2 to 5|Sehnen des tiefen Fingerbeugers|Strecksehnen der Finger 2 bis 5
interossPalm|2nd, 4th and 5th hand bones|base of the same fingers and their extensor tendons|2., 4. und 5. Mittelhandknochen|Grundglieder derselben Finger und ihre Strecksehnen
lumbricalsF|tendons of the long toe flexor|base of toes 2 to 5 and their extensor tendons|Sehnen des langen Zehenbeugers|Grundglieder der Zehen 2 bis 5 und ihre Strecksehnen
interossDorsF|facing sides of neighbouring metatarsal bones|base of toes 2 to 4|einander zugewandte Seiten der Mittelfußknochen|Grundglieder der Zehen 2 bis 4
interossPlant|3rd to 5th metatarsal bones|base of toes 3 to 5|3. bis 5. Mittelfußknochen|Grundglieder der Zehen 3 bis 5
procerus|bridge of the nose|skin between the eyebrows|Nasenrücken|Haut zwischen den Augenbrauen
nasalis|upper jaw beside the nose|bridge and wing of the nose|Oberkiefer neben der Nase|Nasenrücken und Nasenflügel
levLabiiNasi|upper jaw beside the nose|wing of the nose and upper lip|Oberkiefer neben der Nase|Nasenflügel und Oberlippe
levLabii|lower rim of the eye socket|upper lip|unterer Rand der Augenhöhle|Oberlippe
zygoMinor|cheekbone|upper lip|Jochbein|Oberlippe
risorius|tissue over the cheek and jaw muscle|corner of the mouth|Gewebe über Wange und Kaumuskel|Mundwinkel
depAngOris|lower edge of the lower jaw|corner of the mouth|Unterrand des Unterkiefers|Mundwinkel
depLabii|front of the lower jaw|lower lip|Vorderseite des Unterkiefers|Unterlippe
mentalis|front of the lower jaw|skin of the chin|Vorderseite des Unterkiefers|Haut des Kinns
auricAnt|tissue over the temple|front of the ear|Gewebe über der Schläfe|Vorderseite der Ohrmuschel
auricSup|tendon sheet above the ear|top of the ear|Sehnenplatte über dem Ohr|Oberseite der Ohrmuschel
auricPost|bony bump behind the ear (mastoid)|back of the ear|Knochen hinter dem Ohr (Warzenfortsatz)|Rückseite der Ohrmuschel
anconeus|outer elbow, at the back|tip of the elbow and upper ulna|äußerer Ellenbogen, hinten|Ellenbogenspitze und obere Elle
platysma|tissue over the upper chest and shoulder|lower edge of the jaw and skin of the lower face|Gewebe über oberer Brust und Schulter|Unterrand des Unterkiefers und Haut des unteren Gesichts
temporopar|tissue above the ear|tendon sheet on top of the skull|Gewebe über dem Ohr|Sehnenplatte auf dem Schädeldach
corrugator|inner end of the brow bone|skin of the eyebrow|inneres Ende des Augenbrauenbogens|Haut der Augenbraue
depSupercilii|inner rim of the eye socket|skin at the inner eyebrow|innerer Rand der Augenhöhle|Haut an der inneren Augenbraue
levAngOris|upper jaw below the eye socket|corner of the mouth|Oberkiefer unter der Augenhöhle|Mundwinkel
buccinator|upper and lower jaw beside the back teeth|corner of the mouth and lips|Ober- und Unterkiefer neben den Backenzähnen|Mundwinkel und Lippen
depSepti|upper jaw above the front teeth|partition of the nose|Oberkiefer über den Schneidezähnen|Nasenscheidewand
latPterygoid|base of the skull behind the upper jaw (sphenoid bone)|neck of the lower jaw and disc of the jaw joint|Schädelbasis hinter dem Oberkiefer (Keilbein)|Hals des Unterkiefers und Scheibe des Kiefergelenks
medPterygoid|base of the skull and back of the upper jaw|inner side of the angle of the lower jaw|Schädelbasis und hinterer Oberkiefer|Innenseite des Unterkieferwinkels
rectSup|tendon ring at the back of the eye socket|top of the eyeball|Sehnenring hinten in der Augenhöhle|Oberseite des Augapfels
rectInf|tendon ring at the back of the eye socket|underside of the eyeball|Sehnenring hinten in der Augenhöhle|Unterseite des Augapfels
rectMed|tendon ring at the back of the eye socket|inner side of the eyeball|Sehnenring hinten in der Augenhöhle|Innenseite des Augapfels
rectLat|tendon ring at the back of the eye socket|outer side of the eyeball|Sehnenring hinten in der Augenhöhle|Außenseite des Augapfels
oblSup|back of the eye socket, through a small loop at its inner upper rim|top of the eyeball, towards the back|hinten in der Augenhöhle, durch eine kleine Schlaufe innen oben|Oberseite des Augapfels, weiter hinten
oblInf|front floor of the eye socket, near the nose|outer back of the eyeball|vorderer Boden der Augenhöhle, nahe der Nase|Augapfel außen hinten
levPalp|back of the eye socket|upper eyelid|hinten in der Augenhöhle|Oberlid
tensTymp|ear trumpet and the skull bone around it|hammer bone in the middle ear|Ohrtrompete und umgebender Schädelknochen|Hammer im Mittelohr
stapedius|wall of the middle ear|stirrup bone in the middle ear|Wand des Mittelohrs|Steigbügel im Mittelohr
genioglossus|inside of the chin|tongue and tongue bone (hyoid)|Innenseite des Kinns|Zunge und Zungenbein
hyoglossus|tongue bone (hyoid)|side of the tongue|Zungenbein|Seite der Zunge
styloglossus|thin bony spike below the ear (styloid process)|side of the tongue|dünner Knochenfortsatz unter dem Ohr (Griffelfortsatz)|Seite der Zunge
palatoglossus|soft palate|side of the tongue|weicher Gaumen|Seite der Zunge
tongueIntr|inside the tongue|inside the tongue; no bone involved|innerhalb der Zunge|innerhalb der Zunge; kein Knochen beteiligt
tensorVeli|base of the skull and ear trumpet|soft palate|Schädelbasis und Ohrtrompete|weicher Gaumen
levatorVeli|base of the skull (temporal bone) and ear trumpet|soft palate|Schädelbasis (Schläfenbein) und Ohrtrompete|weicher Gaumen
palatophar|soft palate|thyroid cartilage and side wall of the throat|weicher Gaumen|Schildknorpel und Seitenwand des Rachens
uvulae|back edge of the hard palate|uvula|Hinterrand des harten Gaumens|Zäpfchen
constrSup|base of the skull behind the upper jaw and inside of the lower jaw|seam at the back of the throat|Schädelbasis hinter dem Oberkiefer und Innenseite des Unterkiefers|Naht an der Rückwand des Rachens
constrMed|tongue bone (hyoid)|seam at the back of the throat|Zungenbein|Naht an der Rückwand des Rachens
constrInf|thyroid and cricoid cartilage|seam at the back of the throat|Schild- und Ringknorpel|Naht an der Rückwand des Rachens
stylophar|thin bony spike below the ear (styloid process)|thyroid cartilage and side wall of the throat|dünner Knochenfortsatz unter dem Ohr (Griffelfortsatz)|Schildknorpel und Seitenwand des Rachens
salpingophar|ear trumpet|side wall of the throat|Ohrtrompete|Seitenwand des Rachens
cricothyroid|cricoid cartilage|thyroid cartilage|Ringknorpel|Schildknorpel
cricoarPost|back of the cricoid cartilage|arytenoid cartilage at the vocal cord|Rückseite des Ringknorpels|Stellknorpel am Stimmband
cricoarLat|upper side edge of the cricoid cartilage|arytenoid cartilage at the vocal cord|oberer Seitenrand des Ringknorpels|Stellknorpel am Stimmband
arytenoid|one arytenoid cartilage|the arytenoid cartilage on the other side|ein Stellknorpel|Stellknorpel der anderen Seite
thyroaryt|inside of the thyroid cartilage|arytenoid cartilage|Innenseite des Schildknorpels|Stellknorpel
vocalis|inside of the thyroid cartilage|arytenoid cartilage and vocal cord|Innenseite des Schildknorpels|Stellknorpel und Stimmband
digastric|bump behind the ear and inside of the chin|tongue bone (hyoid), by a tendon loop|Knochen hinter dem Ohr und Innenseite des Kinns|Zungenbein, über eine Sehnenschlaufe
stylohyoid|thin bony spike below the ear (styloid process)|tongue bone (hyoid)|dünner Knochenfortsatz unter dem Ohr (Griffelfortsatz)|Zungenbein
mylohyoid|inside of the lower jaw|tongue bone (hyoid) and midline of the floor of the mouth|Innenseite des Unterkiefers|Zungenbein und Mittellinie des Mundbodens
geniohyoid|inside of the chin|tongue bone (hyoid)|Innenseite des Kinns|Zungenbein
omohyoid|upper edge of the shoulder blade|tongue bone (hyoid)|Oberrand des Schulterblatts|Zungenbein
sternothyroid|back of the upper breastbone and 1st rib cartilage|thyroid cartilage|Rückseite des oberen Brustbeins und 1. Rippenknorpel|Schildknorpel
thyrohyoid|thyroid cartilage|tongue bone (hyoid)|Schildknorpel|Zungenbein
longusColli|front of vertebrae C3 to T3|front of the upper neck vertebrae C1 to C6|Vorderseite der Wirbel C3 bis Th3|Vorderseite der Halswirbel C1 bis C6
longusCap|side of the neck vertebrae C3 to C6|underside of the skull|Seite der Halswirbel C3 bis C6|Unterseite des Schädels
rectCapAnt|1st neck vertebra (atlas)|underside of the skull|1. Halswirbel (Atlas)|Unterseite des Schädels
rectCapLat|side of the 1st neck vertebra (atlas)|underside of the skull|Seite des 1. Halswirbels (Atlas)|Unterseite des Schädels
rectCapPMaj|spine of the 2nd neck vertebra (axis)|back of the skull|Dornfortsatz des 2. Halswirbels (Axis)|Hinterkopf
rectCapPMin|back of the 1st neck vertebra (atlas)|back of the skull|Rückseite des 1. Halswirbels (Atlas)|Hinterkopf
oblCapSup|side of the 1st neck vertebra (atlas)|back of the skull|Seite des 1. Halswirbels (Atlas)|Hinterkopf
oblCapInf|spine of the 2nd neck vertebra (axis)|side of the 1st neck vertebra (atlas)|Dornfortsatz des 2. Halswirbels (Axis)|Seite des 1. Halswirbels (Atlas)
scalAnt|side of the neck vertebrae C3 to C6|1st rib|Seite der Halswirbel C3 bis C6|1. Rippe
scalPost|side of the lower neck vertebrae C5 to C7|2nd rib|Seite der unteren Halswirbel C5 bis C7|2. Rippe
spleniusCerv|spines of vertebrae T3 to T6|side of the upper neck vertebrae C1 to C3|Dornfortsätze der Wirbel Th3 bis Th6|Seite der oberen Halswirbel C1 bis C3
semispCap|lower neck and upper chest vertebrae C4 to T6|back of the skull|untere Hals- und obere Brustwirbel C4 bis Th6|Hinterkopf
semispCerv|side of vertebrae T1 to T6|spines of the neck vertebrae C2 to C5|Querfortsätze der Wirbel Th1 bis Th6|Dornfortsätze der Halswirbel C2 bis C5
semispThor|side of vertebrae T6 to T10|spines of vertebrae C6 to T4|Querfortsätze der Wirbel Th6 bis Th10|Dornfortsätze der Wirbel C6 bis Th4
rhomboidMin|vertebrae C7 and T1|inner edge of the shoulder blade, at the top|Wirbel C7 und Th1|innerer Rand des Schulterblatts, oben
serrPostSup|vertebrae C7 to T3|ribs 2 to 5|Wirbel C7 bis Th3|Rippen 2 bis 5
serrPostInf|vertebrae T11 to L2|ribs 9 to 12|Wirbel Th11 bis L2|Rippen 9 bis 12
iliocostalis|sacrum, iliac crest and ribs|ribs and side of the lower neck vertebrae|Kreuzbein, Beckenkamm und Rippen|Rippen und Seite der unteren Halswirbel
longissimus|sacrum, lower back and chest vertebrae|ribs, vertebrae and bump behind the ear|Kreuzbein, Lenden- und Brustwirbel|Rippen, Wirbel und Knochen hinter dem Ohr
spinalis|spines of the lower chest and upper lower-back vertebrae|spines of the upper chest vertebrae|Dornfortsätze der unteren Brust- und oberen Lendenwirbel|Dornfortsätze der oberen Brustwirbel
subclavius|1st rib|underside of the collarbone|1. Rippe|Unterseite des Schlüsselbeins
transThor|inside of the lower breastbone|inside of rib cartilages 2 to 6|Innenseite des unteren Brustbeins|Innenseite der Rippenknorpel 2 bis 6
pyramidalis|pubic bone|midline of the lower belly|Schambein|Mittellinie des Unterbauchs
cremaster|internal oblique muscle and inguinal ligament|covering of the testicle and spermatic cord|innerer schräger Bauchmuskel und Leistenband|Hülle von Hoden und Samenstrang
puborectalis|back of the pubic bone|loop around the back of the rectum|Rückseite des Schambeins|Schlinge hinter dem Enddarm
pubococc|back of the pubic bone|tailbone and midline of the pelvic floor|Rückseite des Schambeins|Steißbein und Mittellinie des Beckenbodens
iliococc|inner side wall of the pelvis|tailbone and midline of the pelvic floor|innere Seitenwand des Beckens|Steißbein und Mittellinie des Beckenbodens
coccygeus|ischial spine of the hip bone|tailbone and lower sacrum|Sitzbeinstachel des Beckens|Steißbein und unteres Kreuzbein
analSph|tailbone|ring around the anus to the middle of the perineum|Steißbein|Ring um den After bis zur Mitte des Damms
bulbospong|middle of the perineum|tissue at the base of the penis or clitoris|Mitte des Damms|Gewebe an der Wurzel von Penis oder Klitoris
ischiocav|sit bone|root of the penis or clitoris|Sitzbein|Wurzel von Penis oder Klitoris
transPerSup|sit bone|middle of the perineum|Sitzbein|Mitte des Damms
transPerProf|lower branch of the sit bone and pubic bone|middle of the perineum|unterer Ast von Sitz- und Schambein|Mitte des Damms
urethSph|lower branch of the pubic bone|ring around the urethra|unterer Ast des Schambeins|Ring um die Harnröhre
fds|inner elbow, top of the ulna and front of the radius|middle bones of fingers 2 to 5|innerer Ellenbogen, obere Elle und Vorderseite der Speiche|Mittelglieder der Finger 2 bis 5
fdp|front of the ulna|end bones of fingers 2 to 5|Vorderseite der Elle|Endglieder der Finger 2 bis 5
fpl|front of the radius|end bone of the thumb|Vorderseite der Speiche|Endglied des Daumens
pronQuad|front of the lower ulna|front of the lower radius|Vorderseite der unteren Elle|Vorderseite der unteren Speiche
ecrb|outer elbow|back of the 3rd hand bone|äußerer Ellenbogen|Rückseite des 3. Mittelhandknochens
edm|outer elbow|extensor tendon of the little finger|äußerer Ellenbogen|Strecksehne des kleinen Fingers
supinator|outer elbow and top of the ulna|outer side of the upper radius|äußerer Ellenbogen und obere Elle|Außenseite der oberen Speiche
apl|back of the radius and ulna|base of the thumb hand bone (1st metacarpal)|Rückseite von Speiche und Elle|Basis des 1. Mittelhandknochens
epb|back of the radius|base of the thumb|Rückseite der Speiche|Grundglied des Daumens
epl|back of the ulna|end bone of the thumb|Rückseite der Elle|Endglied des Daumens
extIndicis|back of the lower ulna|extensor tendon of the index finger|Rückseite der unteren Elle|Strecksehne des Zeigefingers
palmBrev|tendon sheet of the palm|skin on the little-finger side of the palm|Sehnenplatte der Handfläche|Haut am Kleinfingerrand der Handfläche
fpb|wrist band (flexor retinaculum) and wrist bones|base of the thumb|Halteband am Handgelenk und Handwurzelknochen|Grundglied des Daumens
oppPoll|wrist band (flexor retinaculum) and trapezium bone|thumb hand bone (1st metacarpal)|Halteband am Handgelenk und großes Vieleckbein|1. Mittelhandknochen
addPoll|wrist bones and the 2nd and 3rd hand bones|base of the thumb|Handwurzelknochen sowie 2. und 3. Mittelhandknochen|Grundglied des Daumens
fdmbH|hamate bone and wrist band (flexor retinaculum)|base of the little finger|Hakenbein und Halteband am Handgelenk|Grundglied des kleinen Fingers
oppDm|hamate bone and wrist band (flexor retinaculum)|5th hand bone|Hakenbein und Halteband am Handgelenk|5. Mittelhandknochen
psoasMin|side of vertebrae T12 and L1|upper front edge of the pelvis|Seite der Wirbel Th12 und L1|oberer vorderer Rand des Beckens
obtInt|inside of the pelvis, around its lower opening|outer top of the thigh bone (greater trochanter)|Innenseite des Beckens um dessen untere Öffnung|außen oben am Oberschenkelknochen (großer Rollhügel)
obtExt|outside of the pelvis, around its lower opening|pit at the inner side of the greater trochanter|Außenseite des Beckens um dessen untere Öffnung|Grube innen am großen Rollhügel
gemSup|ischial spine of the hip bone|outer top of the thigh bone (greater trochanter)|Sitzbeinstachel des Beckens|außen oben am Oberschenkelknochen (großer Rollhügel)
gemInf|sit bone|outer top of the thigh bone (greater trochanter)|Sitzbein|außen oben am Oberschenkelknochen (großer Rollhügel)
quadFem|sit bone|ridge at the back of the upper thigh bone|Sitzbein|Knochenleiste hinten am oberen Oberschenkelknochen
vastInt|front and outer side of the thigh bone|kneecap, then the shin bone by the patellar ligament|Vorder- und Außenseite des Oberschenkelknochens|Kniescheibe, weiter über das Kniescheibenband zum Schienbein
articGenus|front of the lower thigh bone|upper part of the knee joint capsule|Vorderseite des unteren Oberschenkelknochens|oberer Teil der Kniegelenkkapsel
pectineus|pubic bone|back of the upper thigh bone|Schambein|Rückseite des oberen Oberschenkelknochens
addBrev|pubic bone|upper back of the thigh bone|Schambein|obere Rückseite des Oberschenkelknochens
ehl|front of the fibula|end bone of the big toe|Vorderseite des Wadenbeins|Endglied der Großzehe
fibBrev|outer side of the lower fibula|base of the 5th metatarsal|Außenseite des unteren Wadenbeins|Basis des 5. Mittelfußknochens
fibTert|front of the lower fibula|base of the 5th metatarsal|Vorderseite des unteren Wadenbeins|Basis des 5. Mittelfußknochens
plantaris|back of the lower thigh bone, outer side|heel bone, beside the Achilles tendon|Rückseite des unteren Oberschenkelknochens, außen|Fersenbein, neben der Achillessehne
fdl|back of the shin bone|end bones of toes 2 to 5|Rückseite des Schienbeins|Endglieder der Zehen 2 bis 5
fhl|back of the lower fibula|end bone of the big toe|Rückseite des unteren Wadenbeins|Endglied der Großzehe
abdHall|heel bone, inner side|base of the big toe|Fersenbein, Innenseite|Grundglied der Großzehe
fdbP|underside of the heel bone|middle bones of toes 2 to 5|Unterseite des Fersenbeins|Mittelglieder der Zehen 2 bis 5
admP|underside of the heel bone|base of the little toe|Unterseite des Fersenbeins|Grundglied der kleinen Zehe
quadPlant|heel bone|tendons of the long toe flexor|Fersenbein|Sehnen des langen Zehenbeugers
fhb|cuboid and cuneiform bones of the foot|base of the big toe|Würfelbein und Keilbeine des Fußes|Grundglied der Großzehe
addHall|2nd to 4th metatarsal bones and ligaments at the ball of the foot|base of the big toe|2. bis 4. Mittelfußknochen und Bänder am Fußballen|Grundglied der Großzehe
fdmbP|base of the 5th metatarsal|base of the little toe|Basis des 5. Mittelfußknochens|Grundglied der kleinen Zehe
ehb|top of the heel bone|base of the big toe|Oberseite des Fersenbeins|Grundglied der Großzehe
patLig|lower edge of the kneecap|bump at the front of the upper shin bone|Unterrand der Kniescheibe|Höcker vorne am oberen Schienbein
tsPalm|palmaris tendon and wrist band (flexor retinaculum)|base of fingers 2 to 5|Sehne des langen Hohlhandmuskels und Halteband am Handgelenk|Basis der Finger 2 bis 5
tsBiceps|biceps tendon in the crook of the elbow|tissue over the inner forearm muscles|Bizepssehne in der Ellenbeuge|Hülle der inneren Unterarmmuskeln
tsGalea|forehead muscle|muscle at the back of the head|Stirnmuskel|Hinterhauptsmuskel
tsAlba|lower end of the breastbone|pubic bone|unteres Ende des Brustbeins|Schambein
tsLumb|spines of the chest and lower back vertebrae, sacrum|iliac crest and the deep belly and back muscles|Dornfortsätze der Brust- und Lendenwirbel, Kreuzbein|Beckenkamm und tiefe Bauch- und Rückenmuskeln
tsHood|extensor tendon at the knuckle|middle and end bones of the finger|Strecksehne am Fingergrundgelenk|Mittel- und Endglied des Fingers
apRect|white line of the belly|side edge of the straight belly muscle|Weiße Linie des Bauches|Seitenrand des geraden Bauchmuskels
apRectP|white line of the belly, down to just below the navel|side edge of the straight belly muscle|Weiße Linie des Bauches, bis knapp unter den Nabel|Seitenrand des geraden Bauchmuskels
apObE|external oblique muscle|rectus sheath, inguinal ligament and pubic bone|äußerer schräger Bauchmuskel|Rektusscheide, Leistenband und Schambein
apObI|internal oblique muscle|rectus sheath|innerer schräger Bauchmuskel|Rektusscheide
apTrA|transversus abdominis muscle|rectus sheath|querer Bauchmuskel|Rektusscheide
shBiceps|shoulder joint|groove at the top of the upper arm bone|Schultergelenk|Rinne oben am Oberarmknochen
shWristA|above the wrist, thumb side|base of the thumb|über dem Handgelenk, Daumenseite|Basis des Daumens
shWristB|above the wrist, back|base of the 2nd and 3rd hand bones|über dem Handgelenk, hinten|Basis des 2. und 3. Mittelhandknochens
shWristC|back of the wrist|thumb hand bone|Rückseite des Handgelenks|Mittelhandknochen des Daumens
shWristD|back of the wrist|middle of the back of the hand|Rückseite des Handgelenks|Mitte des Handrückens
shWristE|back of the wrist|5th hand bone|Rückseite des Handgelenks|5. Mittelhandknochen
shWristF|lower end of the ulna|base of the 5th hand bone|unteres Ende der Elle|Basis des 5. Mittelhandknochens
shFlexH|above the wrist, palm side|middle of the palm|über dem Handgelenk, Handflächenseite|Mitte der Handfläche
shFPL|above the wrist, palm side|end bone of the thumb|über dem Handgelenk, Handflächenseite|Endglied des Daumens
shDigH|knuckles, palm side|end bones of fingers 2 to 5|Fingergrundgelenke, Handflächenseite|Endglieder der Finger 2 bis 5
shTibAnt|front of the shin above the ankle|inner side of the instep|Vorderseite des Schienbeins über dem Knöchel|Innenseite des Spanns
shEHL|front of the ankle|1st foot bone|Vorderseite des Sprunggelenks|1. Mittelfußknochen
shEDL|front of the ankle|middle of the instep|Vorderseite des Sprunggelenks|Mitte des Spanns
shTibPost|behind the inner ankle|inner side of the foot (navicular)|hinter dem Innenknöchel|Innenseite des Fußes (Kahnbein)
shFDL|behind the inner ankle|sole of the foot|hinter dem Innenknöchel|Fußsohle
shFHL|behind the ankle, inner side|sole of the foot|hinter dem Sprunggelenk, innen|Fußsohle
shFib|behind the outer ankle|outer side of the heel bone|hinter dem Außenknöchel|Außenseite des Fersenbeins
shDigF|ball of the foot|end bones of the toes|Fußballen|Endglieder der Zehen
nvCord|base of the skull|1st to 2nd lumbar vertebra|Schädelbasis|1. bis 2. Lendenwirbel
nvCauda|end of the spinal cord|sacrum|Ende des Rückenmarks|Kreuzbein
nvTrig|brainstem, skull base|forehead, cheek and chin|Hirnstamm, Schädelbasis|Stirn, Wange und Kinn
nvFac|brainstem, behind the ear|muscles of the face|Hirnstamm, hinter dem Ohr|Gesichtsmuskeln
nvOcc|2nd neck nerve (C2)|scalp up to the crown|2. Halsnerv (C2)|Kopfhaut bis zum Scheitel
nvPhr|neck nerves C3 to C5|diaphragm|Halsnerven C3 bis C5|Zwerchfell
nvVag|brainstem|throat, heart, lungs, stomach and bowel|Hirnstamm|Kehle, Herz, Lunge, Magen und Darm
nvPlexB|neck nerves C5 to T1|armpit|Halsnerven C5 bis Th1|Achselhöhle
nvSupS|brachial plexus (C5, C6)|muscles on the back of the shoulder blade|Armnervengeflecht (C5, C6)|Muskeln hinten am Schulterblatt
nvLT|neck nerves C5 to C7|serratus anterior at the side of the ribs|Halsnerven C5 bis C7|vorderer Sägemuskel seitlich an den Rippen
nvAx|brachial plexus (C5, C6)|around the neck of the upper arm bone to the deltoid|Armnervengeflecht (C5, C6)|um den Oberarmhals zum Deltamuskel
nvMusc|brachial plexus (C5 to C7)|outer side of the forearm|Armnervengeflecht (C5 bis C7)|Außenseite des Unterarms
nvMed|brachial plexus (C5 to T1)|through the carpal tunnel to thumb, index, middle and half the ring finger|Armnervengeflecht (C5 bis Th1)|durch den Karpaltunnel zu Daumen, Zeige-, Mittel- und halbem Ringfinger
nvUln|brachial plexus (C8, T1)|behind the inner elbow to the little and half the ring finger|Armnervengeflecht (C8, Th1)|hinter dem inneren Ellenbogen zum kleinen und halben Ringfinger
nvRad|brachial plexus (C5 to T1)|around the back of the upper arm to the back of the hand|Armnervengeflecht (C5 bis Th1)|hinten um den Oberarm zum Handrücken
nvInt|chest part of the spine (T1 to T12)|along each rib to the front of the chest and belly|Brustwirbelsäule (Th1 bis Th12)|an jeder Rippe entlang nach vorn zu Brust und Bauch
nvPlexL|lower back and sacrum (L1 to S3)|groin and buttock|untere Wirbelsäule und Kreuzbein (L1 bis S3)|Leiste und Gesäß
nvIlio|1st lumbar nerve (L1)|groin, along the inguinal canal|1. Lendennerv (L1)|Leiste, durch den Leistenkanal
nvLFC|2nd and 3rd lumbar nerves (L2, L3)|under the inguinal ligament to the outer thigh|2. und 3. Lendennerv (L2, L3)|unter dem Leistenband zum äußeren Oberschenkel
nvFem|2nd to 4th lumbar nerves (L2 to L4)|under the inguinal ligament to the front of the thigh|2. bis 4. Lendennerv (L2 bis L4)|unter dem Leistenband zur Vorderseite des Oberschenkels
nvSaph|femoral nerve in the groin|inner knee, shin and inner ankle|Oberschenkelnerv in der Leiste|Innenseite von Knie, Schienbein und Knöchel
nvObt|2nd to 4th lumbar nerves (L2 to L4)|through the pelvis to the inner thigh|2. bis 4. Lendennerv (L2 bis L4)|durch das Becken zur Innenseite des Oberschenkels
nvPud|sacral nerves S2 to S4|around the spine of the sit bone to the pelvic floor|Kreuzbeinnerven S2 bis S4|um den Sitzbeinstachel zum Beckenboden
nvSci|lower back and sacrum (L4 to S3)|through the buttock down the back of the thigh, divides above the knee|untere Wirbelsäule und Kreuzbein (L4 bis S3)|durch das Gesäß hinten am Oberschenkel hinab, teilt sich über dem Knie
nvTib|sciatic nerve above the knee|down the calf, behind the inner ankle|Ischiasnerv über dem Knie|durch die Wade, hinter dem Innenknöchel
nvPlM|tibial nerve at the inner ankle|sole and big toe to half the 4th toe|Schienbeinnerv am Innenknöchel|Fußsohle und große bis halbe 4. Zehe
nvPlL|tibial nerve at the inner ankle|outer sole, little toe and half the 4th toe|Schienbeinnerv am Innenknöchel|äußere Fußsohle, kleine und halbe 4. Zehe
nvFibC|sciatic nerve above the knee|around the neck of the fibula at the outer knee|Ischiasnerv über dem Knie|um den Wadenbeinhals außen am Knie
nvFibP|common fibular nerve at the outer knee|between shin bone and fibula to the first two toes|gemeinsamer Wadenbeinnerv außen am Knie|zwischen Schien- und Wadenbein zu den ersten beiden Zehen
nvFibS|common fibular nerve at the outer knee|outer lower leg to the top of the foot|gemeinsamer Wadenbeinnerv außen am Knie|Außenseite des Unterschenkels zum Fußrücken
nvSur|tibial and common fibular nerve at the back of the knee|down the calf, behind the outer ankle to the little toe|Schienbein- und Wadenbeinnerv in der Kniekehle|über die Wade, hinter dem Außenknöchel zur kleinen Zehe`
    .split('\n')
    .map((l) => {
      const [id, a, b, c, d] = l.split('|');
      return [id, { en: `${a} → ${b}`, de: `${c} → ${d}` }];
    }),
);
/* What is fixed to what, by id, so that it can be read in both directions. A muscle: where it starts | where it ends. Anything else: the parts it joins or lies at.
   "C7-T3" stands for every bone from C7 to T3. An empty side means skin or soft tissue that is not in the model. */
export const LINKS = {};
{
  const row = [
      SPINE,
      Array.from({ length: 12 }, (_, i) => 'rib' + (i + 1)),
      [1, 2, 3].map((i) => 'cuneiforme' + i),
      ...['mc', 'mt'].map((k) => [1, 2, 3, 4, 5].map((i) => k + i)),
      ...['fp', 'tp'].flatMap((k) => ['p', 'm', 'd'].map((e) => [1, 2, 3, 4, 5].map((i) => k + i + e))),
    ],
    open = (t) => {
      const [a, b] = t.split('-');
      if (!b) return [a];
      const R = row.find((q) => q.includes(a) && q.includes(b));
      return R.slice(R.indexOf(a), R.indexOf(b) + 1);
    };
  for (const l of `frontalis:tsGalea|
occipitalis:os_occipitale os_temporale|tsGalea
temporalis:os_temporale os_parietale os_frontale os_sphenoidale|mandibula
masseter:os_zygomaticum os_temporale|mandibula
orbOculi:os_frontale maxilla os_lacrimale|
orbOris:maxilla mandibula|
zygomaticus:os_zygomaticum|orbOris
zygoMinor:os_zygomaticum|orbOris
scm:sternum clavicula|os_temporale os_occipitale
sternohyoid:sternum clavicula|hyoid
scalAnt:C3-C6|rib1
scalMed:C2-C7|rib1
scalPost:C5-C7|rib2
splenius:lgNuchae C7-T3|os_temporale os_occipitale
spleniusCerv:T3-T6|C1-C3
trapezius:os_occipitale lgNuchae C7-T12|clavicula scapula
pecMajor:clavicula sternum cartilage|humerus
serratus:rib1-rib8|scapula
rectusAbd:coxae|sternum cartilage
obliquusExt:rib5-rib12|coxae tsAlba
obliquusInt:coxae tsLumb lgInguinal|rib10-rib12 tsAlba
transvAbd:cartilage coxae tsLumb lgInguinal|tsAlba
latissimus:T7-T12 tsLumb coxae rib10-rib12|humerus
infraspinatus:scapula|humerus
teresMajor:scapula|humerus
rhomboid:T2-T5|scapula
rhomboidMin:C7-T1|scapula
erector:sacrum coxae L1-L5|rib7-rib12
gluteMax:coxae sacrum coccyx lgSacrotub|femur itb
gluteMed:coxae|femur
gluteMin:coxae|femur
tfl:coxae|itb
iliopsoas:psoas iliacus|femur
deltoid:clavicula scapula|humerus
coraco:scapula|humerus
biceps:scapula|radius tsBiceps
brachialis:humerus|ulna
triceps:scapula humerus|ulna
brachiorad:humerus|radius
pronator:humerus ulna|radius
fcr:humerus|mc2 mc3
palmaris:humerus|lgFlexRet tsPalm
fcu:humerus ulna|pisiforme hamatum mc5
ecr:humerus|mc2
ecrb:humerus|mc3
extDig:humerus|tsHood fp2m-fp5m fp2d-fp5d
ecu:humerus ulna|mc5
apb:scaphoideum trapezium lgFlexRet|fp1p
adminH:pisiforme|fp5p
interossei:mc1-mc5|fp2p-fp4p tsHood
sartorius:coxae|tibia
rectusFem:coxae|patella
vastusLat:femur|patella
vastusMed:femur|patella
vastInt:femur|patella
addLong:coxae|femur
addMag:coxae|femur
addBrev:coxae|femur
pectineus:coxae|femur
gracilis:coxae|tibia
itb:tfl gluteMax|tibia
bicepsFem:coxae|fibula
bicepsFemS:femur|fibula
semitend:coxae|tibia
semimemb:coxae|tibia lgPopObl
tibAnt:tibia lgMembCru|cuneiforme1 mt1
edl:tibia fibula lgMembCru|tp2m-tp5m tp2d-tp5d
fibularis:fibula|cuneiforme1 mt1
soleus:fibula tibia|achilles
gastrocL:femur|achilles
gastrocM:femur|achilles
achilles:gastrocL gastrocM soleus|calcaneus
edb:calcaneus|edl
plantar:calcaneus|tp1p-tp5p
supraspinatus:scapula|humerus
teresMinor:scapula|humerus
subscapularis:scapula|humerus
levatorScap:C1-C4|scapula
pecMinor:rib3-rib5|scapula
quadLumb:coxae lgIliolumb|rib12 L1-L4
psoas:T12-L5|femur
psoasMin:T12-L1|coxae
iliacus:coxae|femur
piriformis:sacrum|femur
popliteus:femur lgMenLat|tibia
tibPost:tibia fibula lgMembCru|naviculare cuneiforme1-cuneiforme3
diaphragma:sternum cartilage rib7-rib12 L1-L3|
multifidus:sacrum coxae C4-L5|C2-L5
rotatores:T2-T12|T1-T11
interspinales:C3-C7 L1-L5|
intertrans:C2-C7 L1-L5|
levCostarum:C7-T11|rib1-rib12
intercostExt:rib1-rib11|rib2-rib12
intercostInt:rib1-rib11|rib2-rib12
intercostIntimi:rib2-rib10|rib3-rib11
subcostales:rib7-rib10|rib9-rib12
lumbricalsH:fdp|tsHood fp2p-fp5p
interossPalm:mc2 mc4 mc5|fp2p fp4p fp5p tsHood
lumbricalsF:fdl|tp2p-tp5p
interossDorsF:mt1-mt5|tp2p-tp4p
interossPlant:mt3-mt5|tp3p-tp5p
procerus:os_nasale|
nasalis:maxilla|
levLabiiNasi:maxilla|orbOris
levLabii:maxilla|orbOris
risorius:masseter|orbOris
depAngOris:mandibula|orbOris
depLabii:mandibula|orbOris
mentalis:mandibula|
auricPost:os_temporale|
auricAnt:tsGalea|
auricSup:tsGalea|
anconeus:humerus|ulna
platysma:|mandibula
temporopar:|tsGalea
corrugator:os_frontale|
depSupercilii:os_frontale maxilla|
levAngOris:maxilla|orbOris
buccinator:maxilla mandibula|orbOris
depSepti:maxilla|
latPterygoid:os_sphenoidale|mandibula tmjDisc
medPterygoid:os_sphenoidale os_palatinum maxilla|mandibula
rectSup:os_sphenoidale|
rectInf:os_sphenoidale|
rectMed:os_sphenoidale|
rectLat:os_sphenoidale|
oblSup:os_sphenoidale|
oblInf:maxilla|
levPalp:os_sphenoidale|
tensTymp:os_temporale os_sphenoidale|malleus
stapedius:os_temporale|stapes
genioglossus:mandibula|hyoid tongueIntr
hyoglossus:hyoid|tongueIntr
styloglossus:os_temporale|tongueIntr
palatoglossus:os_palatinum|tongueIntr
tongueIntr:|
tensorVeli:os_sphenoidale|os_palatinum
levatorVeli:os_temporale|
palatophar:os_palatinum|thyroidC
uvulae:os_palatinum|
constrSup:os_sphenoidale mandibula|
constrMed:hyoid|
constrInf:thyroidC cricoidC|
stylophar:os_temporale|thyroidC
salpingophar:|palatophar
cricothyroid:cricoidC|thyroidC
cricoarPost:cricoidC|
cricoarLat:cricoidC|
arytenoid:|
thyroaryt:thyroidC|
vocalis:thyroidC|
digastric:os_temporale mandibula|hyoid
stylohyoid:os_temporale|hyoid
mylohyoid:mandibula|hyoid
geniohyoid:mandibula|hyoid
omohyoid:scapula|hyoid
sternothyroid:sternum|thyroidC
thyrohyoid:thyroidC|hyoid
longusColli:C3-T3|C1-C6
longusCap:C3-C6|os_occipitale
rectCapAnt:C1|os_occipitale
rectCapLat:C1|os_occipitale
rectCapPMaj:C2|os_occipitale
rectCapPMin:C1|os_occipitale
oblCapSup:C1|os_occipitale
oblCapInf:C2|C1
semispCap:C4-T6|os_occipitale
semispCerv:T1-T6|C2-C5
semispThor:T6-T10|C6-T4
serrPostSup:C7-T3|rib2-rib5
serrPostInf:T11-L2|rib9-rib12
iliocostalis:sacrum coxae rib3-rib12|rib1-rib12 C4-C6
longissimus:sacrum coxae L1-L5 T1-T5|os_temporale C2-C6 rib3-rib12
spinalis:T11-L2|T2-T8
subclavius:rib1|clavicula
transThor:sternum|cartilage
pyramidalis:coxae|tsAlba
cremaster:obliquusInt lgInguinal|
puborectalis:coxae|
pubococc:coxae|coccyx
iliococc:coxae|coccyx
coccygeus:coxae|coccyx sacrum
analSph:coccyx|
bulbospong:|
ischiocav:coxae|
transPerSup:coxae|
transPerProf:coxae|
urethSph:coxae|
fds:humerus ulna radius|fp2m-fp5m
fdp:ulna lgMembAnt|fp2d-fp5d
fpl:radius lgMembAnt|fp1d
pronQuad:ulna|radius
edm:humerus|fp5p tsHood
supinator:humerus ulna|radius
apl:ulna radius|mc1
epb:radius|fp1p
epl:ulna|fp1d
extIndicis:ulna|tsHood fp2p
palmBrev:tsPalm|
fpb:trapezium lgFlexRet|fp1p sesH
oppPoll:trapezium|mc1
addPoll:capitatum mc2 mc3|fp1p sesH
fdmbH:hamatum|fp5p
oppDm:hamatum|mc5
obtInt:coxae lgObtMemb|femur
obtExt:coxae lgObtMemb|femur
gemSup:coxae|femur
gemInf:coxae|femur
quadFem:coxae|femur
articGenus:femur|buSuprapat
ehl:fibula lgMembCru|tp1d
ehb:calcaneus|tp1p
fibBrev:fibula|mt5
fibTert:fibula|mt5
plantaris:femur|calcaneus
fdl:tibia|tp2d-tp5d
fhl:fibula|tp1d
abdHall:calcaneus|sesFm tp1p
fdbP:calcaneus|tp2m-tp5m
admP:calcaneus|tp5p
quadPlant:calcaneus|fdl
fhb:cuboideum cuneiforme3|sesFm sesFl tp1p
addHall:mt2-mt4|sesFl tp1p
fdmbP:mt5|tp5p
patLig:patella tibia
tsGalea:
tsAlba:sternum coxae
tsLumb:L1-L5 sacrum coxae
tsHood:fp2p-fp5p
tsA1:mc2-mc5 fp2p-fp5p
tsA2:fp2p-fp5p
tsA3:fp2p-fp5p fp2m-fp5m
tsA4:fp2m-fp5m
tsA5:fp2m-fp5m fp2d-fp5d
tsCru:fp2p-fp5p fp2m-fp5m
tsPoA1:mc1 fp1p
tsPoOb:fp1p
tsPoA2:fp1p fp1d
tsPalm:lgFlexRet fp2p-fp5p
tsBiceps:biceps
lgLongAnt:C1-L5 sacrum
lgLongPost:C2-L5 sacrum
lgFlava:C2-L5 sacrum
lgSupraspin:C7-L5
lgInterspin:C3-L5
lgIntertrans:T1-L5
lgCostotrans:rib1-rib10 T1-T10
lgCapCostae:rib1-rib12 T1-T12
lgSternocost:sternum cartilage
lgMCP:mc2-mc5 fp2p-fp5p
lgPIP:fp2p-fp5p fp2m-fp5m
lgDIP:fp2m-fp5m fp2d-fp5d
lgThumbUCL:mc1 fp1p
lgThumbRCL:mc1 fp1p
lgPalmar:mc2-mc5 fp2p-fp5p fp2m-fp5m fp2d-fp5d
lgMCdeep:mc2-mc5
lgMTdeep:mt1-mt5
lgMTP:mt1-mt5 tp1p-tp5p
lgToeIP:tp1p-tp5p tp2m-tp5m tp1d
lgTMJ:os_temporale mandibula
lgStylomand:os_temporale mandibula
lgSphenomand:os_sphenoidale mandibula
lgStylohyoid:os_temporale hyoid
lgThyrohy:thyroidC hyoid
lgCricothy:cricoidC thyroidC
lgNuchae:os_occipitale C1-C7
lgAlar:C2 os_occipitale
lgApicis:C2 os_occipitale
lgTransAtl:C1
lgTectoria:C2 os_occipitale
lgAOant:C1 os_occipitale
lgAOpost:C1 os_occipitale
lgSCant:clavicula sternum
lgSCpost:clavicula sternum
lgInterclav:clavicula sternum
lgCostoclav:rib1 clavicula
lgAC:clavicula scapula
lgTrapezoid:clavicula scapula
lgConoid:clavicula scapula
lgCoracoacr:scapula
lgCoracohum:scapula humerus
lgGlenohum:scapula humerus
lgTransHum:humerus
lgTransScap:scapula
lgUCLelb:humerus ulna
lgRCLelb:humerus lgAnnulare
lgAnnulare:ulna radius
lgChorda:ulna radius
lgMembAnt:ulna radius
lgTFCC:ulna radius
lgRCpalm:radius scaphoideum lunatum capitatum
lgRCdors:radius triquetrum
lgUCpalm:ulna lunatum triquetrum capitatum
lgUCLwr:ulna triquetrum
lgRCLwr:radius scaphoideum
lgScapholun:scaphoideum lunatum
lgLunotriq:lunatum triquetrum
lgIntercarp:scaphoideum lunatum triquetrum trapezium trapezoideum capitatum hamatum
lgCMC:trapezium trapezoideum capitatum hamatum mc2-mc5
lgFlexRet:scaphoideum trapezium pisiforme hamatum
lgExtRet:radius triquetrum pisiforme
lgIliolumb:L5 coxae
lgSIant:sacrum coxae
lgSIpost:sacrum coxae
lgSIint:sacrum coxae
lgSacrotub:sacrum coccyx coxae
lgSacrospin:sacrum coccyx coxae
lgSacrococ:sacrum coccyx
lgPubSup:coxae
lgPubInf:coxae
lgSymph:coxae
lgInguinal:coxae
lgObtMemb:coxae
lgIliofem:coxae femur
lgPubofem:coxae femur
lgIschiofem:coxae femur
lgCapFem:coxae femur
lgZona:femur
lgTransAcet:coxae
lgACL:femur tibia
lgPCL:femur tibia
lgMCL:femur tibia
lgLCL:femur fibula
lgMenMed:tibia
lgMenLat:tibia
lgTransGen:lgMenMed lgMenLat
lgMenFem:lgMenLat femur
lgPopObl:tibia femur
lgPopArc:fibula femur
lgRetMed:patella tibia
lgRetLat:patella tibia
lgMPFL:patella femur
lgFibHead:fibula tibia
lgMembCru:tibia fibula
lgTibfibA:tibia fibula
lgTibfibP:tibia fibula
lgDeltoid:tibia talus calcaneus naviculare
lgATFL:fibula talus
lgCFL:fibula calcaneus
lgPTFL:fibula talus
lgTaloCalc:talus calcaneus
lgSpring:calcaneus naviculare
lgLongPlant:calcaneus cuboideum mt2-mt4
lgShortPlant:calcaneus cuboideum
lgBifurc:calcaneus naviculare cuboideum
lgTaloNav:talus naviculare
lgLisfranc:cuneiforme1 mt2
lgTMT:cuneiforme1-cuneiforme3 cuboideum mt1-mt5
lgRetExtF:tibia fibula calcaneus
lgRetFlexF:tibia calcaneus
lgRetFib:fibula calcaneus
apRect:rectusAbd tsAlba
apRectP:rectusAbd tsAlba
apObE:obliquusExt tsAlba
apObI:obliquusInt tsAlba
apTrA:transvAbd tsAlba
shBiceps:biceps humerus
shWristA:apl epb
shWristB:ecr ecrb
shWristC:epl
shWristD:extDig extIndicis
shWristE:edm
shWristF:ecu
shFlexH:fds fdp
shFPL:fpl
shDigH:fds fdp
shTibAnt:tibAnt
shEHL:ehl
shEDL:edl
shTibPost:tibPost
shFDL:fdl
shFHL:fhl
shFib:fibularis fibBrev
shDigF:fdl fhl fdbP
caHum:humerus jcShould
caGlen:scapula lbGlen jcShould
caElbH:humerus jcElb
caElbU:ulna jcElb
caElbR:radius jcElb
caWrR:radius jcWrist
caWrC:scaphoideum lunatum triquetrum jcWrist
caHipF:femur jcHip
caHipA:coxae lbAcet jcHip
caKnF:femur jcKnee
caKnT:tibia lgMenMed lgMenLat jcKnee
caPat:patella jcKnee
caAnkT:tibia fibula jcAnk
caAnkA:talus jcAnk
jcShould:scapula humerus lbGlen
jcElb:humerus ulna radius
jcWrist:radius ulna scaphoideum lunatum triquetrum
jcHip:coxae femur lbAcet
jcKnee:femur tibia patella
jcAnk:tibia fibula talus
faTemp:os_temporale os_zygomaticum
faCerv:mandibula clavicula sternum
faNuch:os_occipitale
fdPretr:hyoid sternum clavicula
fdPrev:os_occipitale T3
faPec:clavicula sternum
faAbd:coxae
faDelt:clavicula scapula
faBrach:humerus faDelt faAnteb
faAnteb:ulna faBrach tsBiceps
faDMan:mc2-mc5 faAnteb
faGlut:coxae sacrum faLata
faLata:coxae itb tibia patella faGlut faCrur
faCrur:tibia fibula faLata lgRetExtF lgRetFlexF lgRetFib
faDPed:faCrur lgRetExtF
siBrLat:humerus faBrach
siBrMed:humerus faBrach
siFemLat:femur faLata itb
siFemMed:femur faLata
siCrAnt:fibula faCrur
siCrPost:fibula faCrur
fdCrur:tibia fibula
cartilage:sternum
lbGlen:scapula biceps
lbAcet:coxae lgTransAcet
tmjDisc:os_temporale mandibula
sesFm:mt1
sesFl:mt1
sesH:mc1
buSubacr:scapula supraspinatus deltoid
buOlec:ulna
buIliopec:iliopsoas coxae
buTroch:femur gluteMax
buIsch:coxae gluteMax
buSuprapat:femur rectusFem
buPrepat:patella
buInfrapat:patLig tibia
buAns:tibia sartorius gracilis semitend
buCalc:achilles calcaneus`.split('\n')) {
    const [id, t] = l.split(':'),
      S = t.split('|').map((q) => q.split(' ').filter(Boolean));
    LINKS[id] = { m: S.length > 1, raw: S, ids: S.map((q) => q.flatMap(open)) };
  }
}
SPINE.slice(1).forEach((v, i) => {
  const q = [v, SPINE[i + 2] || 'sacrum'];
  LINKS['d' + v] = { m: false, raw: [q], ids: [q] };
});
for (const m of MARKS) LINKS[m.id] = { m: false, raw: [[m.bone]], ids: [[m.bone]] };
/** The same table read from the other end: what starts, ends or lies at a part. */
export const LINKED = {};
for (const [id, L] of Object.entries(LINKS))
  L.ids.forEach((q, i) => {
    for (const t of q) (LINKED[t] ??= { s: [], e: [], l: [] })[!L.m ? 'l' : i ? 'e' : 's'].push(id);
  });
/** The bone points a muscle, ligament or bursa is fixed to. */
export const SPOTS = {};
for (const m of MARKS) for (const t of new Set([...m.s, ...m.e, ...m.l])) (SPOTS[t] ??= []).push(m.id);
