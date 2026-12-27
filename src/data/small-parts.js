import { DICT, ROM, ord } from './terms.js';

/* The pulleys that hold the bending tendons on the finger bones: id|Latin|English|German|bones */
const PULLEYS =
  `tsA1|Pars anularis vaginae fibrosae digitorum manus (A1)|Finger pulley A1 (base of the finger)|Ringband A1 (Fingergrundgelenk)|mc2-mc5 fp2p-fp5p
tsA2|Pars anularis vaginae fibrosae digitorum manus (A2)|Finger pulley A2 (first finger bone)|Ringband A2 (Fingergrundglied)|fp2p-fp5p
tsA3|Pars anularis vaginae fibrosae digitorum manus (A3)|Finger pulley A3 (middle joint)|Ringband A3 (Fingermittelgelenk)|fp2p-fp5p fp2m-fp5m
tsA4|Pars anularis vaginae fibrosae digitorum manus (A4)|Finger pulley A4 (middle finger bone)|Ringband A4 (Fingermittelglied)|fp2m-fp5m
tsA5|Pars anularis vaginae fibrosae digitorum manus (A5)|Finger pulley A5 (end joint)|Ringband A5 (Fingerendgelenk)|fp2m-fp5m fp2d-fp5d
tsCru|Pars cruciformis vaginae fibrosae digitorum manus (C1–C3)|Cross-shaped finger pulleys C1 to C3|Kreuzbänder der Finger C1 bis C3|fp2p-fp5p fp2m-fp5m
tsPoA1|Pars anularis vaginae fibrosae pollicis (A1)|Thumb pulley A1 (base joint)|Daumen-Ringband A1 (Grundgelenk)|mc1 fp1p
tsPoOb|Pars obliqua vaginae fibrosae pollicis|Oblique pulley of the thumb|Schrägband des Daumens|fp1p
tsPoA2|Pars anularis vaginae fibrosae pollicis (A2)|Thumb pulley A2 (end joint)|Daumen-Ringband A2 (Endgelenk)|fp1p fp1d`
    .split('\n')
    .map((l) => l.split('|'));
for (const [id, ...n] of PULLEYS) DICT[id] = n.slice(0, 3);
/* Bursae, joint lips, the disc of the jaw joint and the sesamoid bones: id|Latin|English|German */
export const FASC = [];
/* Joint cartilage (ca) and joint capsules (jc) */
export const JOINT = [];
for (const l of `buSubacr|Bursa subacromialis|Bursa under the shoulder roof (subacromial)|Schleimbeutel unter dem Schulterdach
buOlec|Bursa subcutanea olecrani|Bursa at the tip of the elbow (olecranon)|Schleimbeutel an der Ellenbogenspitze
buIliopec|Bursa iliopectinea|Bursa at the front of the hip (iliopsoas)|Schleimbeutel vorne an der Hüfte (Iliopsoas)
buTroch|Bursa trochanterica musculi glutei maximi|Bursa at the outer hip (trochanteric)|Schleimbeutel außen an der Hüfte
buIsch|Bursa ischiadica musculi glutei maximi|Bursa at the sit bone (ischial)|Schleimbeutel am Sitzbein
buSuprapat|Bursa suprapatellaris|Bursa above the kneecap (suprapatellar)|Schleimbeutel über der Kniescheibe
buPrepat|Bursa subcutanea prepatellaris|Bursa in front of the kneecap (prepatellar)|Schleimbeutel vor der Kniescheibe
buInfrapat|Bursa infrapatellaris profunda|Bursa behind the patellar tendon (deep infrapatellar)|Schleimbeutel hinter der Kniescheibensehne
buAns|Bursa anserina|Bursa at the inner side below the knee (pes anserine)|Schleimbeutel innen unterhalb des Knies (Pes anserinus)
buCalc|Bursa tendinis calcanei|Bursa in front of the Achilles tendon (retrocalcaneal)|Schleimbeutel vor der Achillessehne
lbGlen|Labrum glenoidale|Cartilage rim of the shoulder socket (labrum)|Gelenklippe der Schulter (Labrum)
lbAcet|Labrum acetabuli|Cartilage rim of the hip socket (labrum)|Gelenklippe der Hüfte (Labrum)
tmjDisc|Discus articularis articulationis temporomandibularis|Disc of the jaw joint|Scheibe des Kiefergelenks (Diskus)
sesFm|Os sesamoideum mediale hallucis|Inner sesamoid bone under the big toe|Inneres Sesambein unter der Großzehe
sesFl|Os sesamoideum laterale hallucis|Outer sesamoid bone under the big toe|Äußeres Sesambein unter der Großzehe
sesH|Ossa sesamoidea pollicis|Sesamoid bones of the thumb|Sesambeine des Daumens`.split('\n')) {
  const [id, ...n] = l.split('|');
  DICT[id] = n;
}
{
  const P = {
      p: ['proximalis', 'Proximal', 'Grundglied'],
      m: ['media', 'Middle', 'Mittelglied'],
      d: ['distalis', 'Distal', 'Endglied'],
    },
    Fe = ['thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'],
    Fd = ['Daumens', 'Zeigefingers', 'Mittelfingers', 'Ringfingers', 'kleinen Fingers'],
    Te = ['big toe', '2nd toe', '3rd toe', '4th toe', 'little toe'],
    Td = ['Großzehe', '2. Zehe', '3. Zehe', '4. Zehe', 'Kleinzehe'];
  for (let i = 1; i <= 5; i++) {
    DICT['mc' + i] = [`Os metacarpale ${ROM[i]}`, `${ord(i)} metacarpal`, `${i}. Mittelhandknochen`];
    DICT['mt' + i] = [`Os metatarsale ${ROM[i]}`, `${ord(i)} metatarsal`, `${i}. Mittelfußknochen`];
    for (const k in P) {
      if (i === 1 && k === 'm') continue;
      DICT[`fp${i}${k}`] = [
        `Phalanx ${P[k][0]} digiti ${ROM[i]} manus`,
        `${P[k][1]} phalanx of the ${Fe[i - 1]}`,
        `${P[k][2]} des ${Fd[i - 1]}`,
      ];
      DICT[`tp${i}${k}`] = [
        `Phalanx ${P[k][0]} digiti ${ROM[i]} pedis`,
        `${P[k][1]} phalanx of the ${Te[i - 1]}`,
        `${P[k][2]} der ${Td[i - 1]}`,
      ];
    }
  }
}
