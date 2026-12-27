import { DICT } from './terms.js';
import { FASC } from './small-parts.js';
import { CONN } from './connections.js';
import { SUPPLIES } from './vessels.js';

/* Fascia: fa a wrapping sheet, fd a deep sheet, si a wall between two muscle groups. id|Latin|English|German|from|to|von|nach|what it does|Aufgabe */
for (const l of `faTemp|Fascia temporalis|Temporal fascia (temple)|Schläfenfaszie|upper edge of the temple|cheekbone|oberer Rand der Schläfe|Jochbein|covers the chewing muscle at the temple|bedeckt den Kaumuskel an der Schläfe
faCerv|Fascia cervicalis, lamina superficialis|Neck fascia, surface layer|Halsfaszie, oberflächliches Blatt|lower jaw|collarbone and breastbone|Unterkiefer|Schlüsselbein und Brustbein|wraps the whole neck like a collar|umhüllt den ganzen Hals wie ein Kragen
faNuch|Fascia nuchae|Fascia of the back of the neck|Nackenfaszie|base of the skull|top of the back|Schädelbasis|oberer Rücken|covers the muscles at the back of the neck|bedeckt die Muskeln im Nacken
fdPretr|Fascia cervicalis, lamina pretrachealis|Neck fascia, middle layer (in front of the windpipe)|Halsfaszie, mittleres Blatt (vor der Luftröhre)|hyoid bone|breastbone and collarbones|Zungenbein|Brustbein und Schlüsselbeine|holds the small muscles in front of the windpipe together|hält die kleinen Muskeln vor der Luftröhre zusammen
fdPrev|Fascia cervicalis, lamina prevertebralis|Neck fascia, deep layer (in front of the spine)|Halsfaszie, tiefes Blatt (vor der Wirbelsäule)|base of the skull|upper chest vertebrae|Schädelbasis|obere Brustwirbel|covers the deep muscles in front of the neck vertebrae, so that the throat can glide on them|bedeckt die tiefen Muskeln vor den Halswirbeln, damit der Rachen darauf gleiten kann
faPec|Fascia pectoralis|Chest fascia|Brustfaszie|collarbone and breastbone|lower edge of the chest muscle|Schlüsselbein und Brustbein|unterer Rand des Brustmuskels|covers the large chest muscle|bedeckt den großen Brustmuskel
faAbd|Fascia investiens superficialis abdominis|Belly fascia, surface layer|Bauchfaszie, oberflächliches Blatt|lower edge of the chest|groin band and hip crest|unterer Rand der Brust|Leistenband und Beckenkamm|covers the belly muscles|bedeckt die Bauchmuskeln
faDelt|Fascia deltoidea|Shoulder fascia|Schulterfaszie|collarbone and shoulder blade|outer middle of the upper arm|Schlüsselbein und Schulterblatt|außen an der Mitte des Oberarms|covers the shoulder muscle|bedeckt den Schultermuskel
faBrach|Fascia brachii|Upper arm fascia|Oberarmfaszie|shoulder and armpit|elbow|Schulter und Achsel|Ellenbogen|wraps the upper arm like a sleeve|umhüllt den Oberarm wie ein Ärmel
faAnteb|Fascia antebrachii|Forearm fascia|Unterarmfaszie|elbow|wrist bands|Ellenbogen|Haltebänder am Handgelenk|wraps the forearm like a sleeve and gives some of its muscles a hold|umhüllt den Unterarm wie ein Ärmel und gibt einigen seiner Muskeln Halt
faDMan|Fascia dorsalis manus|Fascia of the back of the hand|Handrückenfaszie|back of the wrist|knuckles|Rückseite des Handgelenks|Fingergrundgelenke|covers the back of the hand|bedeckt den Handrücken
faGlut|Fascia glutea|Buttock fascia|Gesäßfaszie|hip crest and sacrum|thigh fascia|Beckenkamm und Kreuzbein|Oberschenkelfaszie|covers the buttock muscles|bedeckt die Gesäßmuskeln
faLata|Fascia lata|Thigh fascia (fascia lata)|Oberschenkelfaszie (Fascia lata)|hip crest, groin band and pubic bone|knee and upper shin bone|Beckenkamm, Leistenband und Schambein|Knie und oberes Schienbein|wraps the thigh like a firm stocking; its thick outer strip is the iliotibial band|umhüllt den Oberschenkel wie ein fester Strumpf; ihr dicker äußerer Streifen ist das Tractus-Band
faCrur|Fascia cruris|Lower leg fascia|Unterschenkelfaszie|knee|bands at the ankle|Knie|Haltebänder am Sprunggelenk|wraps the lower leg; it hardly stretches, so swelling inside raises the pressure|umhüllt den Unterschenkel; sie dehnt sich kaum, eine Schwellung darin erhöht deshalb den Druck
faDPed|Fascia dorsalis pedis|Fascia of the top of the foot|Fußrückenfaszie|bands at the ankle|base of the toes|Haltebänder am Sprunggelenk|Zehengrundgelenke|covers the top of the foot|bedeckt den Fußrücken
siBrLat|Septum intermusculare brachii laterale|Outer dividing wall of the upper arm|Äußere Trennwand des Oberarms|upper arm bone, outer edge|upper arm fascia|Oberarmknochen, äußere Kante|Oberarmfaszie|separates the bending muscles in front from the triceps behind|trennt die Beugemuskeln vorn vom Trizeps hinten
siBrMed|Septum intermusculare brachii mediale|Inner dividing wall of the upper arm|Innere Trennwand des Oberarms|upper arm bone, inner edge|upper arm fascia|Oberarmknochen, innere Kante|Oberarmfaszie|separates the bending muscles in front from the triceps behind|trennt die Beugemuskeln vorn vom Trizeps hinten
siFemLat|Septum intermusculare femoris laterale|Outer dividing wall of the thigh|Äußere Trennwand des Oberschenkels|thigh bone, rough line at the back|thigh fascia and iliotibial band|Oberschenkelknochen, raue Linie hinten|Oberschenkelfaszie und Tractus-Band|separates the quadriceps from the hamstrings|trennt den Quadrizeps von der hinteren Oberschenkelmuskulatur
siFemMed|Septum intermusculare femoris mediale|Inner dividing wall of the thigh|Innere Trennwand des Oberschenkels|thigh bone, rough line at the back|thigh fascia, inner side|Oberschenkelknochen, raue Linie hinten|Oberschenkelfaszie, Innenseite|separates the quadriceps from the muscles that pull the leg in|trennt den Quadrizeps von den Muskeln, die das Bein heranziehen
siCrAnt|Septum intermusculare cruris anterius|Front dividing wall of the lower leg|Vordere Trennwand des Unterschenkels|fibula, front edge|lower leg fascia|Wadenbein, vordere Kante|Unterschenkelfaszie|separates the muscles that lift the foot from those on the outer side|trennt die Fußheber von den Muskeln an der Außenseite
siCrPost|Septum intermusculare cruris posterius|Back dividing wall of the lower leg|Hintere Trennwand des Unterschenkels|fibula, back edge|lower leg fascia|Wadenbein, hintere Kante|Unterschenkelfaszie|separates the muscles on the outer side from the calf|trennt die Muskeln an der Außenseite von der Wade
fdCrur|Fascia cruris, lamina profunda|Lower leg fascia, deep layer|Unterschenkelfaszie, tiefes Blatt|shin bone, inner edge|fibula|Schienbein, innere Kante|Wadenbein|separates the calf muscles from the deep muscles that bend the toes|trennt die Wadenmuskeln von den tiefen Zehenbeugern`.split(
  '\n',
)) {
  const [id, la, en, de, a, b, c, d, e, f] = l.split('|');
  FASC.push(id);
  DICT[id] = [la, en, de];
  CONN[id] = { en: `${a} → ${b}`, de: `${c} → ${d}` };
  SUPPLIES[id] = { en: e, de: f };
}
/* Muscles a sheet wraps, or on either side of a wall. */
export const WRAPS = {},
  WRAPPED = {};
for (const l of `faTemp:temporalis
faCerv:scm trapezius
faNuch:splenius spleniusCerv semispCap
fdPretr:sternohyoid omohyoid sternothyroid thyrohyoid
fdPrev:longusColli longusCap scalAnt scalMed scalPost levatorScap
faPec:pecMajor
faAbd:obliquusExt rectusAbd
faDelt:deltoid
faBrach:biceps brachialis coraco triceps
faAnteb:pronator fcr palmaris fcu fds fdp fpl pronQuad brachiorad ecr ecrb extDig edm ecu supinator apl epb epl extIndicis anconeus
faDMan:interossei
faGlut:gluteMax gluteMed
faLata:tfl sartorius rectusFem vastusLat vastusMed vastInt pectineus addLong addBrev addMag gracilis bicepsFem bicepsFemS semitend semimemb
faCrur:tibAnt edl ehl fibTert fibularis fibBrev gastrocL gastrocM soleus plantaris tibPost fdl fhl
faDPed:edb ehb
siBrLat:brachialis brachiorad|triceps
siBrMed:brachialis coraco|triceps
siFemLat:vastusLat vastInt|bicepsFem bicepsFemS
siFemMed:vastusMed|addLong addMag
siCrAnt:tibAnt edl ehl fibTert|fibularis fibBrev
siCrPost:fibularis fibBrev|soleus gastrocL fhl
fdCrur:gastrocL gastrocM soleus plantaris|tibPost fdl fhl popliteus`.split('\n')) {
  const [id, m] = l.split(':');
  WRAPS[id] = m.split('|').map((t) => t.split(' '));
  for (const k of WRAPS[id].flat()) (WRAPPED[k] ??= []).push(id);
}
