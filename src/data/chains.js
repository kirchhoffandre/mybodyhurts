import { nameLang, state } from '../state.ts';
import { DICT } from './terms.js';

/* Muscle chains: a way of thinking used in training and therapy, not structures of the anatomical nomenclature.
   id|English|German|camera|crosses the middle|stations "English~German~ids" from one end to the other; an x after an id = on the other side */
export const TRAILS = Object.fromEntries(
  `back|Back line|Rückenlinie|back|0|Sole~Fußsohle~plantar;Achilles tendon and calf~Achillessehne und Wade~achilles gastrocL gastrocM;Back of the thigh~Rückseite des Oberschenkels~bicepsFem semitend semimemb;Ligament from sit bone to sacrum~Band vom Sitzbein zum Kreuzbein~lgSacrotub;Long back muscles~Lange Rückenmuskeln~erector iliocostalis longissimus spinalis;Neck~Nacken~semispCap;Back of the head to forehead~Hinterkopf bis Stirn~occipitalis tsGalea frontalis
bfun|Back diagonal line|Hintere Diagonallinie|back|1|Broad back muscle~Breiter Rückenmuskel~latissimus;Lower back fascia~Rückenfaszie~tsLumb;Buttock, other side~Gesäß, andere Seite~gluteMaxx;Outer thigh, other side~Äußerer Oberschenkel, andere Seite~vastusLatx;Kneecap tendon, other side~Kniescheibensehne, andere Seite~patLigx
ffun|Front diagonal line|Vordere Diagonallinie|front|1|Chest muscle~Brustmuskel~pecMajor;Straight belly muscle~Gerader Bauchmuskel~rectusAbd;Inner thigh, other side~Innerer Oberschenkel, andere Seite~addLongx
spir|Spiral line|Spirallinie|reset|1|Neck~Nacken~splenius spleniusCerv;Between spine and shoulder blade, other side~Zwischen Wirbelsäule und Schulterblatt, andere Seite~rhomboidx rhomboidMinx;Side of the ribs, other side~Seite der Rippen, andere Seite~serratusx;Outer belly muscle, other side~Äußerer Bauchmuskel, andere Seite~obliquusExtx;Inner belly muscle~Innerer Bauchmuskel~obliquusInt;Outer hip and thigh~Äußere Hüfte und Oberschenkel~tfl itb;Front of the shin~Vorderseite des Schienbeins~tibAnt;Outer lower leg~Äußerer Unterschenkel~fibularis;Back of the thigh~Rückseite des Oberschenkels~bicepsFem;Ligament from sit bone to sacrum~Band vom Sitzbein zum Kreuzbein~lgSacrotub;Long back muscles~Lange Rückenmuskeln~erector longissimus
side|Side line|Seitenlinie|left|0|Outer lower leg~Äußerer Unterschenkel~fibularis fibBrev;Outer band of the thigh~Äußeres Band des Oberschenkels~itb;Hip~Hüfte~tfl gluteMax;Side of the belly~Seitlicher Bauch~obliquusExt obliquusInt;Between the ribs~Zwischen den Rippen~intercostExt intercostInt;Side of the neck~Seite des Halses~splenius scm
fron|Front line|Vorderlinie|front|0|Front of the lower leg~Vorderseite des Unterschenkels~tibAnt edl ehl;Kneecap tendon~Kniescheibensehne~patLig;Front of the thigh~Vorderseite des Oberschenkels~rectusFem;Straight belly muscle~Gerader Bauchmuskel~rectusAbd;Front of the neck~Vorderseite des Halses~scm`
    .split('\n')
    .map((l) => {
      const [id, en, de, cam, x, st] = l.split('|');
      return [
        id,
        {
          en,
          de,
          cam,
          x: x === '1',
          st: st.split(';').map((q) => {
            const [en, de, m] = q.split('~');
            return {
              en,
              de,
              m: m
                .split(' ')
                .map((t) => (t.endsWith('x') && !DICT[t] ? { id: t.slice(0, -1), x: true } : { id: t, x: false })),
            };
          }),
        },
      ];
    }),
);
/* What a review of dissection studies found (Wilke and others, Arch Phys Med Rehabil 2016;97:454-461). */
for (const l of `back|3|All 3 links tested were found in dissection studies (14 studies).|Alle 3 geprüften Verbindungen wurden in Studien an Körperspendern gefunden (14 Studien).
bfun|3|All 3 links tested were found in dissection studies (8 studies).|Alle 3 geprüften Verbindungen wurden in Studien an Körperspendern gefunden (8 Studien).
ffun|3|Both links tested were found in dissection studies (6 studies).|Beide geprüften Verbindungen wurden in Studien an Körperspendern gefunden (6 Studien).
spir|2|Only partly supported: 5 of 9 links were found in dissection studies (21 studies).|Nur teilweise belegt: 5 von 9 Verbindungen wurden in Studien an Körperspendern gefunden (21 Studien).
side|2|Only partly supported: 2 of 5 links were found in dissection studies (10 studies).|Nur teilweise belegt: 2 von 5 Verbindungen wurden in Studien an Körperspendern gefunden (10 Studien).
fron|0|Not supported: none of the links was found in dissection studies (7 studies). It is shown only because it is often mentioned.|Nicht belegt: Keine der Verbindungen wurde in Studien an Körperspendern gefunden (7 Studien). Sie steht nur hier, weil sie oft genannt wird.`.split(
  '\n',
)) {
  const [id, n, en, de] = l.split('|');
  TRAILS[id].ev = { en, de };
}
for (const t of Object.values(TRAILS)) t.has = new Map(t.st.flatMap((q) => q.m).map((m) => [m.id, m.x]));
export const trailName = (id) =>
  nameLang() === 'all' ? `${TRAILS[id].en} / ${TRAILS[id].de}` : TRAILS[id][state.lang === 'de' ? 'de' : 'en'];
