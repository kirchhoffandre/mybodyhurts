// independent reference list, written from standard anatomy headings, matched on the English names
const fs = require('fs'),
  L = require('./lib.cjs');
const REF = {
  bone: `frontal,parietal,temporal,occipital,sphenoid,ethmoid,nasal bone,lacrimal,cheekbone,maxilla,palatine,inferior nasal concha,vomer,malleus,incus,stapes,hyoid,sacrum,coccyx,sternum,scaphoid,lunate,triquetrum,pisiform,trapezium,trapezoid,capitate,hamate,talus,calcaneus,navicular,cuboid,medial cuneiform,intermediate cuneiform,lateral cuneiform,femur,patella,tibia,fibula,humerus,radius,ulna`,
  muscle: `frontalis,occipitalis,temporoparietalis,procerus,nasalis,depressor septi,orbicularis oculi,corrugator,depressor supercilii,auricularis anterior,auricularis superior,auricularis posterior,orbicularis oris,depressor anguli,risorius,zygomaticus major,zygomaticus minor,levator labii superioris,alaeque nasi,depressor labii,levator anguli,buccinator,mentalis,masseter,temporalis,lateral pterygoid,medial pterygoid,superior rectus,inferior rectus,medial rectus,lateral rectus,superior oblique,inferior oblique,levator palpebrae,tensor tympani,stapedius,genioglossus,hyoglossus,styloglossus,palatoglossus,intrinsic tongue,tensor veli,levator veli,uvulae,palatopharyngeus,superior pharyngeal,middle pharyngeal,inferior pharyngeal,stylopharyngeus,salpingopharyngeus,cricothyroid,posterior cricoarytenoid,lateral cricoarytenoid,arytenoids,thyroarytenoid,vocalis,platysma,sternocleidomastoid,digastric,stylohyoid,mylohyoid,geniohyoid,sternohyoid,sternothyroid,thyrohyoid,omohyoid,anterior scalene,middle scalene,posterior scalene,longus colli,longus capitis,rectus capitis anterior,rectus capitis lateralis,rectus capitis posterior major,rectus capitis posterior minor,obliquus capitis superior,obliquus capitis inferior,splenius capitis,splenius cervicis,iliocostalis,longissimus,spinalis,semispinalis capitis,semispinalis cervicis,semispinalis thoracis,multifidus,rotatores,interspinales,intertransversarii,external intercostals,internal intercostals,innermost intercostals,subcostales,transversus thoracis,levatores costarum,serratus posterior superior,serratus posterior inferior,diaphragm,external oblique,internal oblique,transversus abdominis,rectus abdominis,pyramidalis,cremaster,quadratus lumborum,puborectalis,pubococcygeus,iliococcygeus,coccygeus,anal sphincter,bulbospongiosus,ischiocavernosus,superficial transverse perineal,deep transverse perineal,urethral sphincter,trapezius,latissimus,rhomboid major,rhomboid minor,levator scapulae,pectoralis major,pectoralis minor,subclavius,serratus anterior,deltoid,teres major,teres minor,supraspinatus,infraspinatus,subscapularis,biceps brachii,coracobrachialis,brachialis,triceps,anconeus,pronator teres,flexor carpi radialis,palmaris longus,flexor carpi ulnaris,flexor digitorum superficialis,flexor digitorum profundus,flexor pollicis longus,pronator quadratus,brachioradialis,extensor carpi radialis longus,extensor carpi radialis brevis,extensor digitorum,extensor digiti minimi,extensor carpi ulnaris,supinator,abductor pollicis longus,extensor pollicis brevis,extensor pollicis longus,extensor indicis,abductor pollicis brevis,flexor pollicis brevis,opponens pollicis,adductor pollicis,palmaris brevis,abductor digiti minimi (hand),flexor digiti minimi brevis (hand),opponens digiti minimi,lumbricals (hand),palmar interossei,dorsal interossei,iliopsoas,psoas major,psoas minor,iliacus,gluteus maximus,gluteus medius,gluteus minimus,tensor fasciae,piriformis,obturator internus,obturator externus,superior gemellus,inferior gemellus,quadratus femoris,sartorius,rectus femoris,vastus lateralis,vastus medialis,vastus intermedius,articularis genus,pectineus,adductor longus,adductor brevis,adductor magnus,gracilis,biceps femoris,semitendinosus,semimembranosus,tibialis anterior,extensor hallucis longus,extensor digitorum longus,tertius,fibularis longus|fibularis (peroneus) longus|peroneus longus,brevis (peroneus)|fibularis (peroneus) brevis,gastrocnemius,soleus,plantaris,popliteus,flexor digitorum longus,flexor hallucis longus,tibialis posterior,extensor digitorum brevis,extensor hallucis brevis,abductor hallucis,flexor digitorum brevis,abductor digiti minimi (foot),quadratus plantae,lumbricals (foot),flexor hallucis brevis,adductor hallucis,flexor digiti minimi brevis (foot),plantar interossei,interossei of the foot`,
  lig: `anterior longitudinal,posterior longitudinal,flava,supraspinous,interspinous,intertransverse,nuchal,alar,apical,transverse ligament of the atlas,tectorial,costotransverse,radiate ligaments,sternocostal,stylomandibular,sphenomandibular,stylohyoid,sternoclavicular,interclavicular,costoclavicular,acromioclavicular,trapezoid,conoid,coracoacromial,coracohumeral,glenohumeral,transverse humeral,transverse scapular,ulnar collateral ligament (elbow),radial collateral ligament (elbow),annular,oblique cord,interosseous membrane of the forearm,palmar radiocarpal,dorsal radiocarpal,ulnocarpal,scapholunate,lunotriquetral,triangular fibro,flexor retinaculum (carpal,iliolumbar,anterior sacroiliac,posterior sacroiliac,interosseous sacroiliac,sacrotuberous,sacrospinous,inguinal,iliofemoral,pubofemoral,ischiofemoral,head of the femur,anterior cruciate,posterior cruciate,medial collateral,lateral collateral,medial meniscus,lateral meniscus,oblique popliteal,arcuate,patellofemoral,anterior tibiofibular,posterior tibiofibular,deltoid,anterior talofibular,calcaneofibular,posterior talofibular,interosseous talocalcaneal,spring,long plantar,plantar calcaneocuboid,bifurcate,lisfranc,deep transverse metatarsal,deep transverse metacarpal`,
};
(async () => {
  const h = 'window.__s=()=>({structs,DICT});';
  const { b, p } = await L.open({}, h);
  const M = await p.evaluate(() =>
    __s()
      .structs.filter((m) => m.userData.id && m.userData.id !== 'fascia')
      .map((m) => [m.userData.layer, m.userData.id, m.userData.side, !!m.userData.cart, ...__s().DICT[m.userData.id]]),
  );
  for (const k in REF) {
    const miss = REF[k]
      .split(',')
      .filter(
        (n) => !n.split('|').some((q) => M.some((m) => m[0] === k && (m[5] + ' ' + m[4]).toLowerCase().includes(q))),
      );
    console.log(k, REF[k].split(',').length, 'checked, missing:', miss.join(', ') || 'none');
  }
  const D = new Map();
  for (const m of M) {
    for (const i of [4, 5, 6]) {
      const key = i + m[i];
      if (D.has(key) && D.get(key) !== m[1]) console.log('duplicate name', m[i], m[1], D.get(key));
      D.set(key, m[1]);
    }
  }
  const T = ['itb', 'patLig', 'achilles', 'plantar'];
  console.log(
    'muscle names',
    new Set(M.filter((m) => m[0] === 'muscle' && !T.includes(m[1])).map((m) => m[1])).size,
    'bones',
    M.filter((m) => m[0] === 'bone' && !m[3]).length,
    'ligs',
    new Set(M.filter((m) => m[0] === 'lig').map((m) => m[1])).size,
  );
  // new controls
  let bad = 0;
  const ok = (c, t) => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', t);
  };
  await p.click('#all');
  ok((await p.locator('#list details').count()) === 13, 'list has 13 groups');
  console.log(await p.locator('#list summary').allTextContents());
  await p.locator('#list summary').nth(6).click();
  await p.locator('#list details').nth(6).locator('.it', { hasText: 'ACL' }).locator('button').first().click();
  await p.waitForTimeout(900);
  ok(/ACL/.test(await p.textContent('#toast')), 'ACL opened from list');
  await p.locator('#toast button').first().click();
  await p.waitForTimeout(500);
  await p.locator('#toast button').count();
  const pins = () => p.evaluate(() => JSON.parse(localStorage['bodyPainMap.v1'] || '{}').pins || []);
  await p.waitForTimeout(500);
  let q = await pins();
  ok(q[0]?.id === 'lgACL' && q[0].layer === 'lig', 'ligament pin saved');
  await p.fill('#find', 'diaphragm');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(900);
  ok(await p.locator('#solo').isVisible(), 'buried structure shown alone');
  await p.locator('#view').screenshot({ path: process.cwd() + '/s1.png' });
  await p.click('#solo');
  ok(!(await p.locator('#solo').isVisible()), 'whole body back');
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden' });
  q = await pins();
  ok(q[0]?.id === 'lgACL', 'ligament pin survives reload');
  await p.evaluate(() => {
    const d = JSON.parse(localStorage['bodyPainMap.v1']);
    const o = { ...d.pins[0], key: 'old1', id: 'carpi', layer: 'bone' };
    d.pins.push(o);
    d.deep = true;
    delete d.depth;
    delete d.peel;
    delete d.op.lig;
    window.onbeforeunload = null;
    localStorage['bodyPainMap.v1'] = JSON.stringify(d);
  });
  await p.reload();
  await p.waitForSelector('#load', { state: 'hidden' });
  const txt = await p.textContent('body');
  q = await pins();
  ok(q.length === 2, 'pins from the earlier version still load');
  ok((await p.inputValue('#o-muscle')) === '100', 'old deep setting maps over');
  await p.setViewportSize({ width: 390, height: 844 });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll on phone');
  await b.close();
  console.log(bad ? bad + ' FAILED' : 'ALL OK');
})();
