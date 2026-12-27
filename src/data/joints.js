import { DICT } from './terms.js';
import { JOINT } from './small-parts.js';
import { CONN } from './connections.js';
import { SUPPLIES } from './vessels.js';

/* Joints: id|Latin|English|German, and for capsules |from|to|von|nach|what it does|Aufgabe */
for (const l of `caHum|Cartilago articularis capitis humeri|Joint cartilage of the head of the upper arm bone|Gelenkknorpel des Oberarmkopfs
caGlen|Cartilago articularis cavitatis glenoidalis|Joint cartilage of the shoulder socket|Gelenkknorpel der Schulterpfanne
caElbH|Cartilago articularis condyli humeri|Joint cartilage of the upper arm bone at the elbow|Gelenkknorpel des Oberarmknochens am Ellenbogen
caElbU|Cartilago articularis incisurae trochlearis ulnae|Joint cartilage of the ulna at the elbow|Gelenkknorpel der Elle am Ellenbogen
caElbR|Cartilago articularis capitis radii|Joint cartilage of the head of the radius|Gelenkknorpel des Speichenkopfs
caWrR|Cartilago articularis carpalis radii|Joint cartilage of the radius at the wrist|Gelenkknorpel der Speiche am Handgelenk
caWrC|Cartilago articularis ossium carpi proximalium|Joint cartilage of the first row of wrist bones|Gelenkknorpel der ersten Handwurzelreihe
caHipF|Cartilago articularis capitis femoris|Joint cartilage of the head of the thigh bone|Gelenkknorpel des Hüftkopfs
caHipA|Cartilago articularis faciei lunatae acetabuli|Joint cartilage of the hip socket|Gelenkknorpel der Hüftpfanne
caKnF|Cartilago articularis condylorum femoris|Joint cartilage of the thigh bone at the knee|Gelenkknorpel des Oberschenkelknochens am Knie
caKnT|Cartilago articularis condylorum tibiae|Joint cartilage of the shin bone at the knee|Gelenkknorpel des Schienbeins am Knie
caPat|Cartilago articularis patellae|Joint cartilage behind the kneecap|Gelenkknorpel hinter der Kniescheibe
caAnkT|Cartilago articularis malleolorum et tibiae distalis|Joint cartilage of the ankle fork (shin bone and fibula)|Gelenkknorpel der Knöchelgabel (Schien- und Wadenbein)
caAnkA|Cartilago articularis trochleae tali|Joint cartilage of the ankle bone (talus)|Gelenkknorpel des Sprungbeins
jcShould|Capsula articularis articulationis glenohumeralis|Shoulder joint capsule|Gelenkkapsel der Schulter|rim of the shoulder socket|neck of the upper arm bone|Rand der Schulterpfanne|Hals des Oberarmknochens|wide and loose, with a fold in the armpit, so that the arm can move far|weit und locker, mit einer Falte in der Achsel, damit sich der Arm weit bewegen kann
jcElb|Capsula articularis articulationis cubiti|Elbow joint capsule|Gelenkkapsel des Ellenbogens|upper arm bone above the joint surfaces|ulna and the ring band around the radius|Oberarmknochen über den Gelenkflächen|Elle und Ringband der Speiche|encloses three joints: the hinge, the head of the radius and the turning joint between ulna and radius|umschließt drei Gelenke: das Scharnier, den Speichenkopf und das Drehgelenk zwischen Elle und Speiche
jcWrist|Capsula articularis articulationis radiocarpalis|Wrist joint capsule|Gelenkkapsel des Handgelenks|lower end of the radius and the wrist disc|first row of wrist bones|unteres Ende der Speiche und Handgelenksscheibe|erste Handwurzelreihe|encloses the wrist joint; bands strengthen it on both sides|umschließt das Handgelenk; Bänder verstärken sie auf beiden Seiten
jcHip|Capsula articularis articulationis coxae|Hip joint capsule|Gelenkkapsel der Hüfte|rim of the hip socket|neck of the thigh bone|Rand der Hüftpfanne|Hals des Oberschenkelknochens|thick and tight; strong bands are woven into it|dick und straff; kräftige Bänder sind in sie eingewebt
jcKnee|Capsula articularis articulationis genus|Knee joint capsule|Gelenkkapsel des Knies|thigh bone above the joint surfaces|upper edge of the shin bone and the kneecap|Oberschenkelknochen über den Gelenkflächen|Oberrand des Schienbeins und Kniescheibe|encloses the knee and reaches up behind the thigh muscle; the kneecap sits in its front|umschließt das Knie und reicht oben bis hinter den Oberschenkelmuskel; die Kniescheibe sitzt in ihrer Vorderseite
jcAnk|Capsula articularis articulationis talocruralis|Ankle joint capsule|Gelenkkapsel des oberen Sprunggelenks|lower edge of the shin bone and fibula|edge of the ankle bone (talus)|Unterrand von Schien- und Wadenbein|Rand des Sprungbeins|encloses the upper ankle joint; thin in front and behind|umschließt das obere Sprunggelenk; vorn und hinten dünn`.split(
  '\n',
)) {
  const [id, la, en, de, a, b, c, d, e, f] = l.split('|');
  JOINT.push(id);
  DICT[id] = [la, en, de];
  SUPPLIES[id] = a
    ? { en: e, de: f }
    : {
        en: 'lets the bones glide almost without friction; it has no nerves of its own, so pain comes from the tissue around it',
        de: 'lässt die Knochen fast reibungsfrei gleiten; er hat selbst keine Nerven, Schmerz kommt aus dem Gewebe um ihn herum',
      };
  if (a) CONN[id] = { en: `${a} → ${b}`, de: `${c} → ${d}` };
}
