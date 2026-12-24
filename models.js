(() => {
'use strict';
if (!window.THREE) return;

const NR = window.NR = window.NR || {};
const LANES = [-2.3, 0, 2.3];

/* ---------- dati principali ---------- */
const CH = [
  {jaw:.1,n:'Ñæko',skin:0xd9a178,hair:0x3b2a1e,style:'buzz',beard:1,frown:1,top:0x17171c,shirt:0xf4f4f4,legs:0x3f4a32,shoe:0x222228,arms:'long',prop:'torch',buff:1.15,
    board:'Moto naked grigia',bc:0x2bff77,sup:'Torcione Bullet-Time',dur:8,say:'Calma raga, tutto al rallentatore',desc:'Il tempo rallenta del 50% e i punti raddoppiano.',map:0,q:['Mappiccio sto siluro']},
  {q:["Gli alieni esistono e sono tra noi!","Colpa dell'acceleratore di particelle!","Film dimmerda!"],ht:.99,jaw:.18,n:'Hass',skin:0x9c6340,hair:0x17100c,style:'curlTop',top:0x35b7a0,shirt:null,legs:0x24344f,shoe:0xf4f4f4,arms:'bare',shorts:1,flowers:1,prop:'racket',buff:1,chain:1,hoop:1,band2:1,
    board:'Racchettone',bc:0xd8ff2b,sup:'Contestazione Arbitrale!',dur:7,say:'Arbitro! Era fuori!',desc:'Palline infuocate trasformano gli ostacoli in monete. Punti x2.',map:1},
  {ht:1.07,jaw:0,n:'Corbe',skin:0xdfaa86,hair:0x4a2f1c,style:'crop',top:0xc9352c,shirt:null,legs:0x2f4466,shoe:0x6a4326,arms:'bare',overall:1,star:1,prop:'wrench',buff:1.4,
    board:'Mini-jet',bc:0xff4a22,sup:'Piano Quinquennale Propulsivo',dur:8,say:'Si decolla, compagni!',desc:'Voli sopra tutto e attiri le monete di ogni corsia.',map:2,q:['Compagni è il momento della rivoluzione']},
  {q:['Caldooo!','Hai bisogno?'],jaw:.14,n:'Gilbeitto',skin:0xe6b490,hair:0x8a5f33,style:'wavy',beard:2,glasses:1,top:0xd92d2d,shirt:null,legs:0x27304a,shoe:0x333333,arms:'long',stripes:1,prop:'kit',buff:1,
    board:'Moto verde',bc:0x7dff1f,sup:'Codice Rosso: Defibrillatore',dur:8,say:'Codice rosso! Libera!',desc:'Sirene, velocità e uno scudo che salva da uno schianto.',map:3},
  {q:['Sì, ma tanto poi vado in Svizzera a fare soldi','Cucina marocchina, la migliore al mondo!','Mhhh, che buono il seffa!'],ht:1.02,jaw:.2,n:'Yedda',skin:0x8c5635,hair:0x140d0a,style:'afro',top:0x1c1c22,shirt:null,legs:0x26262e,shoe:0x8a4bd6,arms:'long',hoodie:1,prop:'laptop',buff:1,zaino:1,
    board:'Glitch board',bc:0x22e8ff,sup:'Kernel Panic',dur:7,say:'Ho fatto sudo alla vita!',desc:'Il gioco va in crash: ostacoli intangibili che diventano monete.',map:4},
  {q:['Beddu!','Easy!','No ma aspè, dove devo andare?','Buono!'],ht:.95,jaw:.22,n:'Morgante',skin:0xe8b896,hair:0x3d2718,style:'messy',top:0x1f2c52,shirt:null,legs:0x3b5d8f,shoe:0xc8622c,arms:'long',band:1,prop:'wheel',buff:.95,
    board:'Skate anime',bc:0x7fd8ff,sup:'Drift Fantasma: Isekai',dur:7,say:'Tecnica segreta: senza patente!',desc:'Autopilota in drift tra le corsie, invincibile.',map:5},
  {q:['Hus hus hus!','Io sono pura... velocità'],jaw:.17,n:'MaxSamma',skin:0xdca680,hair:0x35231a,style:'fade',top:0xf7f7f7,shirt:null,legs:0x1f3566,shoe:0xffd21f,arms:'bare',shorts:1,jersey:1,prop:'none',buff:1,fast:1,kickStyle:0,
    board:'Scarpe Niguarda',bc:0xffd21f,sup:'Il Più Veloce di Niguarda',dur:7,say:'Non mi prendete mai!',desc:'Il più veloce di base. Ombra dorata intangibile, punti x3.',map:6}
];

[
  {skin:0xd29c79,hair:0x2e2018,jaw:.1,fw:1,fl:1.04,ear:1.35,nw:1.1,nl:1.05,lid:.02,br:[.15,.178,.165,.03],mouth:'pout',beard:1,bcol:0x6e4328},
  {skin:0xbf8a66,jaw:.13,fw:1,fl:1.03,ear:1.15,nw:1.12,nl:1,lid:.016,br:[.152,.174,.162,.027],mouth:'full',beard:0},
  {skin:0xd6a080,hair:0x342318,jaw:.04,fw:1.07,fl:1,ear:1,nw:1.05,nl:1.02,lid:.012,br:[.155,.172,.165,.022],mouth:'smirk',stubble:.34},
  {skin:0xddaa88,hair:0x7a522e,jaw:.2,fw:.95,fl:1.06,ear:1,nw:.94,nl:1.18,lid:.005,br:[.16,.182,.168,.02],mouth:'full',beard:2,bcol:0x4a2e1c},
  {skin:0xc99270,hair:0x24150f,jaw:.14,fw:.98,fl:1.06,ear:1.1,nw:1.22,nl:1,lid:.01,br:[.165,.198,.168,.03],mouth:'grin'},
  {skin:0xe2ad8a,hair:0x36231a,jaw:.22,fw:.94,fl:1.06,ear:1.12,nw:1,nl:1.12,lid:0,br:[.165,.194,.172,.025],mouth:'soft'},
  {skin:0xd29d7a,hair:0x2b1d15,jaw:.2,fw:.93,fl:1.03,ear:1.35,nw:.95,nl:1.05,lid:.008,br:[.152,.18,.165,.023],mouth:'smirk'}
].forEach((f, i) => Object.assign(CH[i], f));

const MAPS = [
  {n:'Metro Tech-Gym',sky:0x2a3566,ground:0x4a4f66,side:0x39406b,acc:0x2bff77,train:0x3d4a78,sign:'ERROR 404',low:'barbell',deco:'tech',root:110,bpm:118},
  {n:'Il Cairo Smash Tour',sky:0xffc977,ground:0xc4603a,side:0xe0b56a,acc:0xfff27a,train:0xd9a032,sign:'FUORI!',low:'net',deco:'egypt',root:123,bpm:122},
  {n:'Aeroporto Rosso',sky:0xffa46b,ground:0x6b5a5c,side:0xa52a22,acc:0xffcc33,train:0xc62b23,sign:'机库 7',low:'cart',deco:'air',root:98,bpm:128},
  {n:'Viali del Pronto Soccorso',sky:0x86cdf2,ground:0x5a6170,side:0xd8dde6,acc:0xff3348,train:0xf2f2f2,sign:'PRONTO SOCCORSO',low:'stretcher',deco:'hospital',root:130,bpm:126},
  {n:'Server Medina',sky:0x4b2a63,ground:0x8a4a3b,side:0xc8734a,acc:0x22e8ff,train:0x24243a,sign:'BSOD :(',low:'stall',deco:'medina',root:104,bpm:116},
  {n:'Tokyo Drift · Scuola Guida',sky:0x14123a,ground:0x34364a,side:0x20204a,acc:0xff5fb0,train:0xeef4ff,sign:'SCUOLA GUIDA',low:'cones',deco:'tokyo',root:146,bpm:136},
  {n:'Niguarda Attraverso i Secoli',sky:0x7ec8ff,ground:0x8b6f58,side:0xc4785a,acc:0x38e08a,train:0xff7a18,sign:'NIGUARDA',low:'hurdle',deco:'milan',root:116,bpm:132}
];

const look = (n, p, o = {}) => ({n, p, o});
const SKINS = [
  [look('Bomber',0),look('Napoli',80,{kit:'NAPOLI',shirt:null,arms:'bare',tee:1,shorts:1,legs:0xf4f4f4,shoe:0x1c1c22,trim:0xf4f4f4}),look('Palestra',200,{beard:0,top:0xc8141c,shirt:null,legs:0x17171c,shoe:0x141418,arms:'bare',shorts:1,tank:1,sweat:0,prop:'dumbbell',buff:1.25})],
  [look('Tropicale',0),look('Milan',80,{kit:'MILAN',prop:'ball',flowers:0,chain:0,tee:1,legs:0xf4f4f4,shoe:0xb3151b,trim:0x141418}),look('Palestra',200,{top:0x22232c,legs:0x14151b,shoe:0xff3348,flowers:0,chain:0,tank:1,sweat:0,prop:'dumbbell',buff:1.16})],
  [look('Officina',0),look('Palestra',80,{top:0x17171c,legs:0x2a2c33,shoe:0xc9352c,overall:0,star:0,tank:1,shorts:1,sweat:0,prop:'dumbbell',buff:1.55}),look('Abito cinese',200,{top:0xb3151b,legs:0x17171c,shoe:0x111114,overall:0,star:0,arms:'long',tang:1,cap:'tang',prop:''})],
  [look('Soccorritore',0),look('Turno di notte',80,{top:0x1d4f9c,legs:0x141a2c}),look('Divisa militare',200,{top:'camo',legs:'camo',shoe:0x3a2c1c,stripes:0,army:1,cap:'beret',style:'buzz',prop:''})],
  [look('Hoodie',0),look('Sabbia',80,{sun:1,top:0xd9b98a,legs:0x4a3b30,shoe:0x22e8ff}),look('Djellaba',200,{zaino:0,top:0xf1e6cc,legs:0xf1e6cc,shoe:0xf2b705,hoodie:0,robe:1,cap:'fez',style:'curlTop',babouche:1})],
  [look('Giacca blu',0),look('Sakura',80,{top:0xe8739f,legs:0x2a2a38,shoe:0xf4f4f4}),look('Samurai',200,{top:0x8c1d22,legs:0x23253a,shoe:0x4a3020,arms:'long',samurai:1,prop:'katana'})],
  [look('Niguarda 01',0),look('Inter',80,{kit:'INTER',jersey:0,tee:1,legs:0x101014,shoe:0x1f5fd0,trim:0x101014}),look('Sprint + occhiali',200,{top:0x0d9b8a,legs:0x101018,shoe:0xff5fb0,ink:'#ffffff',trim:0xffd21f,visor:1,sweat:0xf4f4f4})]
];

const PRICE = [150, 150, 200, 250, 300, 350, 500];
const RIDE = [
  {n:'Cruiser FatBoy',p:400,ico:'🏍️',moto:1,d:[.34,0]},
  {n:'Naked grigio, bianco e rosso',p:400,ico:'🏍️',moto:1,d:[.34,0]},
  {n:'Elettrica cinese full optional',p:450,ico:'🚗',moto:1,d:[.34,0]},
  {n:'125 livrea racing',p:400,ico:'🏍️',moto:1,d:[.34,0]},
  {n:'Piatto di seffa',p:350,ico:'🍽️',moto:0,d:[.2,.25]},
  {n:'Minicar blu',p:400,ico:'🚙',moto:1,d:[.34,0]}
];

/* 2 sole versioni ridisegnate per MaxSamma: 0 di serie, 1 alate */
const KICKS = [
  {n:'Sprint Niguarda',p:0,col:0xffd21f,trim:0x1f3566,accent:0x38e08a,winged:0},
  {n:'Alate Turbo',p:220,col:0xe4232b,trim:0xffd21f,accent:0x63c8ff,winged:1}
];
const KPRICE = 220;

const DECK = [[.34,0],[.2,.25],[.42,.6],[.34,0],[.2,.25],[.32,.36],[.03,0]];
const ICON = {
  magnet:[0xff3348,'U','Calamita'],
  x2:[0x8a4bd6,'x2','Punti x2'],
  boots:[0x38e08a,'▲','Super-salto'],
  jet:[0x63c8ff,'JET','Jetpack'],
  board:[0xff6a13,'+1','Zaino del Gruppo']
};
const UP = [
  ['magnet','Calamita','🧲'],
  ['x2','Punti x2','✨'],
  ['boots','Super-salto','👟'],
  ['jet','Jetpack','🚀'],
  ['charge','Carica Super','⚡']
];
const UPCOST = [200, 400, 700, 1100];
const MIS = {
  coins:['Raccogli {n} monete',80],
  jump:['Fai {n} salti',15],
  slide:['Fai {n} scivolate',12],
  super:['Attiva {n} Super',2],
  miss:['Fai {n} sfiorate',8]
};

/* ---------- helper stato salvataggio ---------- */
const saveRef = () => NR.save || {coins:0,boards:3,best:0,own:{},skin:{},chars:{},ride:{},kick:0};
const hasChar = i => {
  const s = saveRef();
  return !PRICE[i] || s.starter === i || !!(s.chars && s.chars[i]) || Object.keys(s.own || {}).some(k => k.startsWith(i + '-'));
};
const hasSkin = (i, j) => !SKINS[i][j].p || !!((saveRef().own || {})[i + '-' + j]);
const hasKick = k => !k || !!(KICKS[k] && (saveRef().own || {})['sh' + k]);
const kickIdx = () => {
  const k = Number(saveRef().kick) || 0;
  return KICKS[k] && hasKick(k) ? k : 0;
};
const kickObj = idx => KICKS[idx !== undefined ? idx : kickIdx()] || KICKS[0];
const kickOf = () => kickObj().col;
const boot = () => kickOf() || 0xffd21f;
const rideOf = i => (RIDE[i] && saveRef().ride && saveRef().ride[i]) ? RIDE[i] : null;
const skinOf = i => (saveRef().skin && saveRef().skin[i]) || 0;
const lookOf = i => {
  const j = NR.preview === null || NR.preview === undefined ? skinOf(i) : NR.preview;
  const sk = (SKINS[i] && SKINS[i][j]) ? SKINS[i][j].o : {};
  if (i === 6) {
    const ko = kickObj();
    return Object.assign({}, CH[i], sk, {
      shoe: ko.col,
      kickStyle: kickIdx(),
      kickTrim: ko.trim,
      kickAccent: ko.accent,
      wings: !!ko.winged
    });
  }
  return Object.assign({}, CH[i], sk);
};

/* ---------- mattoncini 3D ---------- */
const grad = new THREE.DataTexture(new Uint8Array([120,120,120,255,172,172,172,255,226,226,226,255,255,255,255,255]), 4, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter;
grad.needsUpdate = true;

const mats = {}, geos = {}, texts = {}, texC = {}, fabs = {};
const mat = c => mats[c] || (mats[c] = new THREE.MeshToonMaterial({color:c,gradientMap:grad}));
const glow = c => mats['g' + c] || (mats['g' + c] = new THREE.MeshBasicMaterial({color:c}));
const geo = (k, f) => geos[k] || (geos[k] = f());
const inkMat = new THREE.MeshBasicMaterial({color:0x1b1430,side:THREE.BackSide});

function add(p, g, m, x = 0, y = 0, z = 0, ink) {
  const o = new THREE.Mesh(g, typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z);
  p.add(o);
  if (ink) {
    const l = new THREE.Mesh(g, inkMat);
    l.scale.setScalar(ink);
    o.add(l);
  }
  return o;
}
const box = (p, w, h, d, c, x, y, z, ink) => add(p, geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), c, x, y, z, ink);
const ball = (p, r, c, x, y, z, ink) => add(p, geo('s' + r, () => new THREE.SphereGeometry(r, 16, 12)), c, x, y, z, ink);
const cyl = (p, a, b, h, c, x, y, z, ink, n = 14) => add(p, geo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n)), c, x, y, z, ink);
const tor = (p, r, t, c, x, y, z) => add(p, geo(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, 8, 24)), c, x, y, z);
const obox = (p, w, h, d, c, x, y, z) => {
  const m = box(p, w, h, d, c, x, y, z);
  box(m, w + .07, h + .07, d + .07, inkMat, 0, 0, 0);
  return m;
};

function sign(p, str, w, h, bg, fg, x, y, z) {
  const k = str + bg + fg + w;
  let m = texts[k];
  if (!m) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = Math.max(64, Math.round(512 * h / w));
    const g = c.getContext('2d');
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let s = c.height * .7;
    do { g.font = `900 ${s}px Nunito,Arial,sans-serif`; s -= 4; } while (g.measureText(str).width > 480 && s > 12);
    if (!bg && fg === '#ffffff') {
      g.lineWidth = Math.max(6, c.height * .09);
      g.lineJoin = 'round';
      g.strokeStyle = '#1b1430';
      g.strokeText(str, 256, c.height / 2);
    }
    g.fillText(str, 256, c.height / 2);
    m = texts[k] = new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true});
  }
  return add(p, geo(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), m, x, y, z);
}

const rnd = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
function tex(key, w, h, draw) {
  if (!texC[key]) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    texC[key] = new THREE.MeshToonMaterial({map:t,gradientMap:grad});
  }
  return texC[key];
}

function bake(src) {
  src.updateMatrixWorld(true);
  const by = new Map();
  src.traverse(o => {
    if (!o.isMesh) return;
    const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    if (!q.attributes.normal) q.computeVertexNormals();
    q.applyMatrix4(o.matrixWorld);
    let e = by.get(o.material);
    if (!e) by.set(o.material, e = {p:[],n:[],u:[]});
    const n = q.attributes.position.count;
    for (let i = 0; i < n * 3; i++) {
      e.p.push(q.attributes.position.array[i]);
      e.n.push(q.attributes.normal.array[i]);
    }
    for (let i = 0; i < n * 2; i++) e.u.push(q.attributes.uv ? q.attributes.uv.array[i] : 0);
    q.dispose();
  });
  const out = new THREE.Group();
  by.forEach((e, m) => {
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(e.p, 3));
    b.setAttribute('normal', new THREE.Float32BufferAttribute(e.n, 3));
    b.setAttribute('uv', new THREE.Float32BufferAttribute(e.u, 2));
    out.add(new THREE.Mesh(b, m));
  });
  return out;
}

/* ---------- geometria e tessuti personaggio ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const HR = .37, UA = .33, FA = .33;

function jawed(g, j, r) {
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const y = a.getY(i) / r;
    if (y < 0) a.setX(i, a.getX(i) * (1 - j * y * y));
  }
  return g;
}

function shell(p, key, r, keep, color, ink, j = 0) {
  const g = geo('sh' + key + j, () => {
    const s = new THREE.SphereGeometry(r, 64, 48).toNonIndexed();
    const a = s.attributes.position, out = [];
    for (let i = 0; i < a.count; i += 3) {
      const x = (a.getX(i) + a.getX(i+1) + a.getX(i+2)) / 3 / r;
      const y = (a.getY(i) + a.getY(i+1) + a.getY(i+2)) / 3 / r;
      const z = (a.getZ(i) + a.getZ(i+1) + a.getZ(i+2)) / 3 / r;
      if (keep(x, y, z)) for (let k = i; k < i + 3; k++) out.push(a.getX(k), a.getY(k), a.getZ(k));
    }
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    jawed(b, j, r);
    b.computeVertexNormals();
    const n = b.attributes.normal, q = b.attributes.position, v = V();
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    return b;
  });
  return add(p, g, color, 0, 0, 0, ink);
}

const hairline = (x, y, z) => y > (z < 0 ? .12 + .5 * Math.min(1, -z * 1.15) : .12 - .62 * z);
const surf = (x, y, off = 0) => V(x, y, -Math.sqrt(Math.max(.0001, HR * HR - x * x - y * y)) - off);
const tube = (p, key, pts, r, c) => add(p, geo('tu' + key, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 7, false)), c);

function curls(p, n, r, rad, keep, color) {
  const g = geo('s' + r, () => new THREE.SphereGeometry(r, 10, 8)), pos = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996;
    const x = Math.cos(a) * q, z = Math.sin(a) * q;
    if (keep(x, y, z)) pos.push([x, y, z, i]);
  }
  const o = new THREE.Object3D();
  [[mat(color), 1], [inkMat, 1.18]].forEach(([m, k]) => {
    const im = new THREE.InstancedMesh(g, m, pos.length);
    pos.forEach(([x, y, z, i], j) => {
      o.position.set(x * rad, y * rad, z * rad);
      o.scale.setScalar(k * (.85 + (i * 7 % 10) / 32));
      o.updateMatrix();
      im.setMatrixAt(j, o.matrix);
    });
    p.add(im);
  });
}

function seg(p, r0, r1, len, color, ink = 1.09) {
  cyl(p, r0, r1, len, color, 0, -len / 2, 0, ink, 16);
  ball(p, r0, color, 0, 0, 0);
  ball(p, r1, color, 0, -len, 0);
}

let camoMat;
function camo() {
  if (camoMat) return camoMat;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#66743f'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = ['#3f4a28','#8a8452','#4d3b26'][i % 3];
    g.beginPath(); g.ellipse(i * 53 % 128, i * 89 % 128, 6 + i * 7 % 11, 4 + i * 5 % 7, i, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return camoMat = new THREE.MeshToonMaterial({map:t,gradientMap:grad});
}

function fabric(k) {
  if (fabs[k]) return fabs[k];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const fill = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (k === 'NAPOLI') fill('#19a7e0', 0, 0, 512, 256);
  else if (k === 'MILAN' || k === 'INTER') {
    fill('#111116', 0, 0, 512, 256);
    for (let i = 0; i < 6; i++) fill(k === 'MILAN' ? '#d0121f' : '#1256c4', i * 512 / 6 + 21, 0, 43, 256);
  } else {
    fill('#2fae9b', 0, 0, 512, 256);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
      const x = i * 64 + (r % 2 ? 48 : 16), y = r * 64 + 32;
      const col = ['#ff6f91','#fff4e0','#ffc23a'][(i + r) % 3];
      g.fillStyle = '#1d7f6c';
      [-.7, 2.4].forEach(a => { g.beginPath(); g.ellipse(x + Math.cos(a) * 19, y + Math.sin(a) * 19, 13, 6, a, 0, 7); g.fill(); });
      g.fillStyle = col;
      for (let p = 0; p < 5; p++) { const a = p * 1.2566 + i; g.beginPath(); g.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 9, 7, a, 0, 7); g.fill(); }
      g.fillStyle = '#8a2a3a'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return fabs[k] = new THREE.MeshToonMaterial({map:t,gradientMap:grad});
}

function art(k, draw) {
  return mats[k] || (mats[k] = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 640;
    draw(c.getContext('2d'));
    return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)});
  })());
}

/* ---------- scarpe di MaxSamma ridisegnate + ali 3D ---------- */
function wingBladeGeo(key, sx, sy, thick) {
  return geo('sn_wing_' + key, () => {
    const sh = new THREE.Shape();
    sh.moveTo(0, -.04 * sy);
    sh.quadraticCurveTo(.14 * sx, .2 * sy, .44 * sx, .36 * sy);
    sh.quadraticCurveTo(.35 * sx, .18 * sy, .28 * sx, .13 * sy);
    sh.quadraticCurveTo(.37 * sx, .11 * sy, .39 * sx, .06 * sy);
    sh.quadraticCurveTo(.29 * sx, -.02 * sy, .22 * sx, -.02 * sy);
    sh.quadraticCurveTo(.28 * sx, -.08 * sy, .29 * sx, -.13 * sy);
    sh.quadraticCurveTo(.16 * sx, -.14 * sy, 0, -.09 * sy);
    sh.closePath();
    const e = new THREE.ExtrudeGeometry(sh, {
      depth: thick,
      bevelEnabled: true,
      bevelThickness: .006,
      bevelSize: .005,
      bevelSegments: 1
    });
    e.translate(0, 0, -thick / 2);
    return e;
  });
}

function addShoeWing(parent, x, y, z, side, scale = 1, gold = 0xffd21f) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  pivot.scale.setScalar(scale);
  pivot.userData.side = side;
  pivot.userData.baseZ = side * .22;
  pivot.rotation.z = pivot.userData.baseZ;

  const orient = new THREE.Group();
  orient.rotation.y = side > 0 ? -.65 : Math.PI + .65;
  pivot.add(orient);

  add(orient, wingBladeGeo('main', 1, 1, .022), 0xffffff, 0, 0, 0, 1.07);
  add(orient, wingBladeGeo('trim', .76, .74, .032), gold, .01, .055, 0, 1.06);
  const sub = add(orient, wingBladeGeo('sub', .58, .52, .026), 0xfff3c4, .03, -.06, 0, 1.08);
  sub.rotation.z = -.24;

  parent.add(pivot);
  return pivot;
}

function makeSneaker(ko, wingSide = 0, bigWings = false) {
  const col = ko.col, trim = ko.trim || 0x1f3566, acc = ko.accent || 0x38e08a;
  const g = new THREE.Group();
  const wings = [];

  /* battistrada e intersuola scolpita */
  box(g, .25, .026, .43, 0x1b1430, 0, -.087, -.055, 1.07);
  box(g, .265, .056, .44, 0xffffff, 0, -.052, -.055, 1.06);
  [-.18, -.06, .06].forEach(z => box(g, .275, .018, .05, 0x1b1430, 0, -.082, z));

  /* capsula d'aria sul tallone */
  [-.126, .126].forEach(x => {
    const pod = box(g, .022, .032, .11, glow(acc), x, -.052, .07);
    pod.scale.set(1, .85, 1);
  });

  /* tomaia affusolata + punta protettiva + collo caviglia */
  const upper = ball(g, .135, col, 0, .018, -.05, 1.08);
  upper.scale.set(.96, .74, 1.56);
  const toe = ball(g, .11, ko.winged ? 0xffd21f : 0xf7f7f7, 0, -.005, -.205, 1.08);
  toe.scale.set(1.08, .56, .95);
  const bumper = box(g, .19, .026, .09, trim, 0, -.03, -.265, 1.1);
  bumper.rotation.x = .22;

  /* tallone scolpito con spoilerino aerodinamico e linguetta */
  const collar = cyl(g, .105, .118, .12, col, 0, .095, .065, 1.08, 16);
  collar.scale.set(1, 1, 1.08);
  const rim = tor(g, .098, .022, 0xffffff, 0, .148, .068);
  rim.rotation.x = Math.PI / 2;
  const heelClip = box(g, .21, .065, .09, trim, 0, .005, .125, 1.09);
  heelClip.rotation.x = -.15;
  const fin = box(g, .1, .024, .11, trim, 0, .035, .19, 1.14);
  fin.rotation.x = .32;
  const tab = box(g, .055, .075, .022, trim, 0, .185, .155, 1.15);
  tab.rotation.x = .35;

  /* linguetta frontale + lacci */
  const tongue = box(g, .13, .13, .032, col, 0, .11, -.045, 1.1);
  tongue.rotation.x = -.42;
  [0, 1, 2, 3].forEach(i => {
    const lace = box(g, .125 - i * .008, .016, .026, 0xffffff, 0, .095 - i * .018, -.082 - i * .042);
    lace.rotation.x = .24;
  });

  /* strisce laterali velocità */
  [-1, 1].forEach(s => {
    const st1 = box(g, .018, .032, .22, trim, s * .128, .012, -.045);
    st1.rotation.x = -.18;
    const st2 = box(g, .018, .02, .14, 0xffffff, s * .13, -.008, -.075);
    st2.rotation.x = -.22;
  });

  /* ali 3D sulla versione Alate Turbo */
  if (ko.winged) {
    const wScale = bigWings ? 1.18 : .95;
    if (wingSide === 0) {
      [-1, 1].forEach(s => wings.push(addShoeWing(g, s * .128, .095, .07, s, wScale, trim)));
    } else {
      wings.push(addShoeWing(g, wingSide * .132, .095, .07, wingSide, wScale, trim));
    }
  }

  g.userData.wings = wings;
  return g;
}

function makeShoePair(k) {
  const ko = kickObj(k), g = new THREE.Group(), wings = [];
  [[-.28, -.08, -.12, .22, -1], [.28, .02, .14, -.16, 1]].forEach(([x, y, z, ry, side]) => {
    const s = makeSneaker(ko, side, true);
    s.position.set(x, y, z);
    s.rotation.y = ry;
    s.scale.setScalar(1.22);
    g.add(s);
    wings.push(...s.userData.wings);
  });
  g.userData.wings = wings;
  g.userData.tick = t => {
    wings.forEach((w, i) => {
      w.rotation.z = w.userData.baseZ + w.userData.side * Math.sin(t * 7 + i * .4) * .22;
    });
  };
  return g;
}

/* ---------- modello personaggio (fronte verso -z) ---------- */
function makeHero(c) {
  c = Object.assign({}, c);
  if (c.top === 'camo') c.top = camo();
  if (c.legs === 'camo') c.legs = camo();
  if (c.kit) c.top = fabric(c.kit);
  else if (c.flowers) c.top = fabric('flowers');

  const ht = c.ht || 1, jaw = c.jaw === undefined ? .16 : c.jaw;
  const root = new THREE.Group(), hips = new THREE.Group();
  hips.position.y = .92 * ht;
  hips.scale.setScalar(ht);
  root.add(hips);
  const b = c.buff, sh = .3 * b;
  const shoeWings = [];

  /* gambe e scarpe */
  const legs = [-1, 1].map(s => {
    const h = new THREE.Group(); h.position.set(s * .17, 0, 0); hips.add(h);
    seg(h, .14, .115, .42, c.shorts ? c.skin : c.legs);
    if (c.shorts) { cyl(h, .162, .148, .3, c.legs, 0, -.13, 0, 1.07); ball(h, .155, c.legs, 0, 0, 0); }
    const k = new THREE.Group(); k.position.y = -.42; h.add(k);
    seg(k, .112, .082, .4, c.shorts ? c.skin : c.legs);
    if (c.shorts) cyl(k, .092, .09, .12, 0xffffff, 0, -.34, 0);
    const f = new THREE.Group(); f.position.y = -.42; k.add(f);

    if (c.kickStyle !== undefined) {
      const sn = makeSneaker({
        col: c.shoe,
        trim: c.kickTrim || 0x1f3566,
        accent: c.kickAccent || 0x38e08a,
        winged: !!c.wings
      }, s, false);
      sn.position.set(0, -.01, -.02);
      sn.scale.setScalar(.96);
      f.add(sn);
      shoeWings.push(...sn.userData.wings);
    } else {
      const up = ball(f, .13, c.shoe, 0, 0, -.06, 1.1); up.scale.set(1, .72, 1.6);
      box(f, .25, .055, .42, 0xffffff, 0, -.075, -.06, 1.06);
      if (c.babouche) {
        const tip = cyl(f, 0, .075, .2, c.shoe, 0, -.02, -.32, 1.1, 10);
        tip.rotation.x = -Math.PI / 2;
      } else {
        [0, 1, 2].forEach(i => box(f, .11, .012, .025, 0xffffff, 0, .085 - i * .008, -.08 - i * .05));
        const toe = ball(f, .09, 0xf4f4f4, 0, -.035, -.21, 1.08); toe.scale.set(1.25, .55, .8);
        ball(f, .08, c.shoe, 0, .05, .09, 1.1).scale.set(1.3, .9, .8);
        [-1, 1].forEach(q => box(f, .012, .03, .2, 0xffffff, q * .128, 0, -.04));
      }
    }
    return {h, k};
  });
  ball(hips, .2 * b, c.legs, 0, .03, 0, 1.06).scale.set(1.3, .75, .95);

  /* busto */
  const torso = new THREE.Group(); hips.add(torso);
  const prof = [[0,0],[.23,.01],[.235,.14],[.27,.34],[.31,.49],[.27,.6],[.12,.66],[0,.67]];
  const chest = add(torso, geo('torso', () => new THREE.LatheGeometry(prof.map(a => new THREE.Vector2(a[0], a[1])), 28)), c.top, 0, 0, 0, 1.06);
  chest.scale.set(b * 1.02, 1, .74 * (.6 + .4 * b));
  const depth = .74 * (.6 + .4 * b);
  const zAt = y => {
    let r = .23;
    for (let i = 1; i < prof.length - 1; i++) {
      const [a0, a1] = [prof[i], prof[i + 1]];
      if (y >= a0[1] && y <= a1[1]) r = a0[0] + (a1[0] - a0[0]) * (y - a0[1]) / (a1[1] - a0[1]);
    }
    return r * depth;
  };
  const ring = (y, h, col) => {
    const m = cyl(torso, 1, 1, h, col, 0, y, 0, 0, 28);
    m.scale.set(zAt(y) / depth * b * 1.02 + .008, 1, zAt(y) + .008);
    return m;
  };
  const panel = (y0, y1, wd, col, f = -1) => {
    for (let i = 0; i < 5; i++) {
      const y = y0 + (y1 - y0) * (i + .5) / 5;
      box(torso, wd, (y1 - y0) / 5 + .004, .03, col, 0, y, f * (zAt(y) + .002));
    }
  };
  if (c.shirt) {
    panel(.06, .6, .17 * b, c.shirt);
    [-1, 1].forEach(s => { const l = box(torso, .055, .26, .03, 0x2a2a33, s * .11 * b, .46, -zAt(.46) - .022); l.rotation.z = -s * .28; });
  }
  if (c.overall) {
    ring(.1, .22, c.legs); panel(.16, .43, .3 * b, c.legs);
    [-1, 1].forEach(s => {
      [-1, 1].forEach(f => box(torso, .06, .26, .03, c.legs, s * .12 * b, .51, f * (zAt(.5) + .004)));
      ball(torso, .028, 0xd9b34a, s * .12 * b, .42, -zAt(.42) - .022);
    });
    panel(.16, .4, .1, c.legs, 1);
  }
  if (c.star) sign(torso, '★', .17, .17, null, '#ffd21f', 0, .52, -zAt(.52) - .015).rotation.y = Math.PI;
  if (c.stripes) {
    ring(.2, .05, 0xffd21f); ring(.26, .025, 0xdfe8e8); ring(.4, .05, 0xffd21f);
    [-1, 1].forEach(f => { box(torso, .11, .035, .02, 0xffffff, 0, .52, f * (zAt(.52) + .008)); box(torso, .035, .11, .02, 0xffffff, 0, .52, f * (zAt(.52) + .008)); });
  }
  if (c.jersey) {
    const ink = c.ink || '#1f3566';
    [1, -1].forEach(f => {
      const a = sign(torso, 'NIGUARDA', .4, .09, null, ink, 0, .46, f * (zAt(.46) + .014));
      const n = sign(torso, '01', .3, .2, null, ink, 0, .3, f * (zAt(.3) + .022));
      if (f < 0) a.rotation.y = n.rotation.y = Math.PI;
    });
    ring(.06, .07, c.trim || 0x2c62c9);
  }
  if (c.hoodie) {
    const hd = ball(torso, .2, c.top, 0, .56, .17, 1.08); hd.scale.set(1.25, .85, .75);
    [-1, 1].forEach(s => cyl(torso, .012, .012, .2, 0xffffff, s * .06, .45, -zAt(.45) - .018));
    ring(.05, .09, 0x2d2d36);
  }
  if (c.legs && !c.hoodie && !c.jersey && !c.overall) ring(.03, .06, 0x1b1430);
  cyl(torso, .1 * b, .115 * b, .14, c.skin, 0, .69, 0, 1.07);

  const gold = 0xe8b93a;
  if (c.tang) {
    cyl(torso, .128 * b, .14 * b, .075, c.top, 0, .665, 0, 1.07);
    cyl(torso, .133 * b, .133 * b, .014, gold, 0, .708, 0);
    panel(.06, .62, .022, gold);
    [.18, .3, .42, .54].forEach(y => {
      box(torso, .17, .022, .022, gold, 0, y, -zAt(y) - .02);
      [-1, 1].forEach(q => ball(torso, .022, gold, q * .09, y, -zAt(y) - .022));
    });
    ring(.05, .05, gold);
  }
  if (c.army) {
    ring(.1, .075, 0x2a2118); box(torso, .085, .065, .03, 0xc5a24a, 0, .1, -zAt(.1) - .015);
    [-1, 1].forEach(q => {
      box(torso, .13 * b, .11, .03, 0x4a5530, q * .13 * b, .42, -zAt(.42) - .008);
      box(torso, .13 * b, .025, .035, 0x2f3720, q * .13 * b, .47, -zAt(.47) - .01);
    });
    panel(.14, .56, .014, 0x2f3720);
  }
  if (c.robe) {
    panel(.05, .62, .03, gold);
    [-1, 1].forEach(q => panel(.34, .62, .012, gold));
    const hd = ball(torso, .17, c.top, 0, .52, .18, 1.08); hd.scale.set(1.25, 1.05, .7);
    const v = tor(torso, .125, .014, gold, 0, .63, -.035); v.rotation.x = 1.25;
  }
  if (c.kit) {
    const n = tor(torso, .122 * b, .022, c.trim, 0, .652, 0); n.rotation.x = Math.PI / 2;
    ring(.045, .045, c.trim);
    [1, -1].forEach(f => {
      const a = sign(torso, c.kit, .42, .13, null, '#ffffff', 0, .43, f * (zAt(.43) + .02));
      const m = sign(torso, '10', .32, .2, null, '#ffffff', 0, .27, f * (zAt(.27) + .026));
      if (f < 0) a.rotation.y = m.rotation.y = Math.PI;
    });
  }
  if (c.chain) { const n = tor(torso, .13, .011, 0xffd21f, 0, .62, -.03); n.rotation.x = 1.25; }

  /* braccia */
  const arms = [-1, 1].map(s => {
    const u = new THREE.Group(); u.position.set(s * (sh + .025), .52, 0); torso.add(u);
    const bare = c.arms === 'bare';
    seg(u, .1 * b, .078 * b, UA, bare ? c.skin : c.top);
    if (c.tank) ball(u, .118 * b, c.skin, 0, -.02, 0, 1.06);
    if (c.tee) { ball(u, .12 * b, c.top, 0, .012, 0); cyl(u, .118 * b, .105 * b, .19, c.top, 0, -.08, 0, 1.07); }
    else if (bare && !c.overall && !c.jersey && !c.tank) { cyl(u, .118 * b, .105 * b, .2, c.top, 0, -.08, 0, 1.07); ball(u, .117 * b, c.top, 0, .015, 0); }
    const e = new THREE.Group(); e.position.y = -UA; u.add(e);
    seg(e, .078 * b, .06 * b, FA - .06, bare ? c.skin : c.top);
    if (!bare) cyl(e, .075 * b, .075 * b, .06, c.stripes ? 0xffd21f : c.hoodie ? 0x2d2d36 : c.top, 0, -FA + .09, 0);
    if (c.band2 && s > 0) cyl(e, .074, .072, .09, 0xffffff, 0, -FA + .1, 0);
    const hand = new THREE.Group(); hand.position.y = -FA; e.add(hand);
    ball(hand, .078 * b, c.skin, 0, 0, 0, 1.1).scale.set(.78, 1.05, 1);
    [-1, 0, 1].forEach(q => {
      ball(hand, .031 * b, c.skin, 0, -.07 * b, q * .048 * b, 1.14);
      ball(hand, .027 * b, c.skin, -s * .035 * b, -.082 * b, q * .048 * b, 1.12);
    });
    const th = cyl(hand, .026 * b, .022 * b, .085 * b, c.skin, -s * .055 * b, -.015, -.058 * b, 1.18, 8);
    th.rotation.set(.5, 0, -s * .5);
    ball(hand, .024 * b, c.skin, -s * .076 * b, -.052 * b, -.079 * b, 1.14);
    return {u, e, hand, s, t:V(s * (sh + .12), -.05, 0), target:V(s * (sh + .12), -.05, 0)};
  });

  /* testa */
  const head = new THREE.Group(); head.position.y = 1.01; torso.add(head);
  const skull = new THREE.Group(); skull.scale.set(c.fw || 1, 1.05 * (c.fl || 1), .97); head.add(skull);
  add(skull, geo('head' + jaw, () => jawed(new THREE.SphereGeometry(HR, 32, 24), jaw, HR)), c.skin, 0, 0, 0, 1.05);
  [-1, 1].forEach(s => {
    const k = c.ear || 1;
    const ear = ball(skull, .08, c.skin, s * (HR * .98 + (k - 1) * .07), -.02, .02, 1.12);
    ear.scale.set(.55 * k, 1.1 * k, .85 * k);
    ball(skull, .035, 0xc98a6a, s * (HR + .03), -.02, 0).scale.set(.4, 1.2, .9);
  });
  const eyes = new THREE.Group(); eyes.position.y = .025; skull.add(eyes);
  [-1, 1].forEach(s => {
    const p = surf(s * .125, .025), e = new THREE.Group();
    e.position.set(p.x, 0, p.z + .012); e.rotation.y = -s * .33; eyes.add(e);
    ball(e, .074, 0xffffff, 0, 0, 0).scale.set(1, .92, .45);
    ball(e, .042, c.iris || 0x4a2a18, -s * .008, 0, -.026).scale.set(1, 1, .45);
    ball(e, .022, 0x0d0806, -s * .008, 0, -.043).scale.set(1, 1, .4);
    ball(e, .01, 0xffffff, .008, .018, -.052);
    tube(skull, 'lid' + s, [surf(s * .055, .095 - (c.lid || 0), .022), surf(s * .125, .122 - (c.lid || 0) * 2, .03), surf(s * .195, .095 - (c.lid || 0), .012)], .012, 0x2a1a12);
    const f = c.frown, br = c.br || [f ? .13 : .165, f ? .17 : .195, f ? .185 : .16, f ? .027 : .022];
    tube(skull, 'brow' + s + br.join(), [surf(s * .045, br[0], .03), surf(s * .125, br[1], .035), surf(s * .215, br[2], .015)], br[3], c.hair);
  });
  [-1, 1].forEach(q => {
    const p = surf(q * .21, -.085, .004);
    const m = add(skull, geo('blush', () => new THREE.CircleGeometry(.055, 16)), mats.blush || (mats.blush = new THREE.MeshBasicMaterial({color:0xe0605a,transparent:true,opacity:.22,depthWrite:false})), p.x, p.y, p.z);
    m.lookAt(p.clone().multiplyScalar(2));
  });
  tube(skull, 'bridge-n', [surf(0, .03, .004), surf(0, -.02, .022), surf(0, -.065, .035)], .022, c.skin);
  const nose = ball(skull, .058, c.skin, 0, -.07, -HR + .005, 1.06); nose.scale.set(.95 * (c.nw || 1), 1.05 * (c.nl || 1), 1);
  [-1, 1].forEach(s => ball(skull, .031, c.skin, s * .042 * (c.nw || 1), -.085 * (c.nl || 1), -HR + .02));

  const mouth = new THREE.Group(); skull.add(mouth);
  const lips = (y, w, h, d) => [[y + h * .8, h * .8], [y - h * .8, h]].forEach(([py, ph]) => {
    const m = ball(mouth, .1, 0xb8635a, 0, py, surf(0, py, d).z, 1.07);
    m.scale.set(w, ph * 10, .34 + d * 4);
  });
  const line = (k, pts, r = .014) => tube(mouth, k, pts.map(p => surf(p[0], p[1], .014)), r, 0x8c3f38);
  if (c.mouth === 'pout') lips(-.19, .62, .03, .04);
  else if (c.mouth === 'full') { lips(-.182, .95, .022, .008); line('seam', [[-.095, -.182], [0, -.178], [.095, -.182]], .007); }
  else if (c.mouth === 'smirk') line('smk', [[-.105, -.182], [0, -.186], [.075, -.176], [.12, -.152]]);
  else if (c.mouth === 'grin') { line('grin', [[-.17, -.135], [-.09, -.178], [0, -.19], [.09, -.178], [.17, -.135]], .018); [-1, 1].forEach(q => line('dim' + q, [[q * .165, -.11], [q * .19, -.14], [q * .175, -.17]], .007)); }
  else if (c.mouth === 'soft') line('soft', [[-.12, -.162], [0, -.19], [.12, -.162]], .015);
  else if (c.frown) tube(mouth, 'frown', [surf(-.09, -.2, .006), surf(0, -.175, .012), surf(.09, -.2, .006)], .014, 0x7a352c);
  else {
    const sm = add(mouth, geo('smile', () => new THREE.CircleGeometry(.1, 20, Math.PI, Math.PI)), 0x5a1f1c, 0, -.15, surf(0, -.19, .016).z);
    sm.rotation.y = Math.PI; sm.scale.y = .72;
    const th = add(mouth, geo('teeth', () => new THREE.CircleGeometry(.082, 20, Math.PI, Math.PI)), glow(0xffffff), 0, -.152, surf(0, -.19, .02).z);
    th.rotation.y = Math.PI; th.scale.y = .32;
    tube(mouth, 'lip', [surf(-.105, -.148, .012), surf(0, -.158, .032), surf(.105, -.148, .012)], .011, 0x8c4438);
  }

  if (c.glasses) {
    [-1, 1].forEach(s => {
      const f = surf(s * .125, .025, .075);
      const t = tor(skull, .105, .009, 0xc9ced8, f.x, f.y - .008, f.z); t.scale.set(1.2, 1.08, 1);
      tube(skull, 'top' + s, [V(s * .02, .11, f.z - .012), V(s * .14, .13, f.z), V(s * .245, .095, f.z + .025)], .008, 0xc9ced8);
      tube(skull, 'tmp' + s, [V(s * .225, .04, f.z), V(s * .36, .05, -.19), V(s * .405, .04, .02), V(s * .38, -.04, .09)], .01, 0x8d94a3);
    });
    const z = surf(.125, .025, .075).z;
    tube(skull, 'bridge', [V(-.028, .05, z), V(0, .075, z - .02), V(.028, .05, z)], .009, 0x8d94a3);
  }

  /* barba e capelli */
  const mouthGap = (x, y, z) => z < -.5 && Math.abs(x) < .34 && y > -.62 && y < -.3;
  if (c.beard === 1) shell(skull, 'full', HR * 1.028, (x, y, z) => !mouthGap(x, y, z) && ((y < -.36 - .16 * Math.max(0, -z - .5) && z < .12) || (Math.abs(x) > .78 && y < .12 && z < .08 && z > -.55)), c.bcol || c.hair, 0, jaw);
  if (c.beard === 2) shell(skull, 'goat', HR * 1.035, (x, y, z) => z < -.45 && y < -.63 && Math.abs(x) < .3, c.bcol || c.hair, 0, jaw);
  if (c.stubble) {
    const k = 'stub' + c.stubble;
    const m = mats[k] || (mats[k] = new THREE.MeshBasicMaterial({color:0x3a2a22,transparent:true,opacity:c.stubble,depthWrite:false}));
    shell(skull, 'full', HR * 1.012, (x, y, z) => !mouthGap(x, y, z) && ((y < -.36 - .16 * Math.max(0, -z - .5) && z < .12) || (Math.abs(x) > .78 && y < .12 && z < .08 && z > -.55)), m, 0, jaw);
  }
  if (c.beard) [-1, 1].forEach(s => tube(skull, 'must' + s, [surf(s * .004, -.128, .035), surf(s * .065, -.132, .04), surf(s * .13, -.172, .018)], c.beard === 2 ? .019 : .012, c.bcol || c.hair));

  if (c.style === 'buzz') shell(skull, 'buzz', HR * 1.022, hairline, c.hair);
  else if (c.style === 'afro') {
    shell(skull, 'base', HR * 1.02, hairline, c.hair);
    curls(skull, 240, .068, HR * 1.12, (x, y, z) => y > (z < 0 ? .3 + .45 * Math.min(1, -z * 1.3) : -.02 - .2 * z), c.hair);
    curls(skull, 200, .072, HR * 1.24, (x, y, z) => y > .62 + .1 * Math.abs(x), c.hair);
  } else if (c.style === 'curlTop') {
    shell(skull, 'base', HR * 1.02, hairline, c.hair);
    curls(skull, 300, .06, HR * 1.11, (x, y, z) => y > (z < 0 ? .55 + .2 * -z : .5 - .45 * z), c.hair);
    curls(skull, 180, .064, HR * 1.25, (x, y, z) => y > .68 && z < .3, c.hair);
  } else {
    shell(skull, 'base', HR * 1.025, hairline, c.hair, 1.035);
    const lock = (x, y, z, sx, sy, sz, rz = 0, rx = 0) => {
      const m = ball(skull, .13, c.hair, x, y, z, 1.09);
      m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz);
    };
    if (c.style === 'crop') {
      lock(0, .34, -.05, 2, .62, 1.85);
      [-2, -1, 0, 1, 2].forEach(i => lock(i * .075, .315 - Math.abs(i) * .012, -.235, .48, .42, .62, -i * .18, -.35));
    }
    if (c.style === 'wavy') {
      lock(0, .34, .03, 2.3, .9, 2.1);
      [-2, -1, 0, 1, 2].forEach(i => lock(i * .1 + .02, .31 - Math.abs(i) * .02, -.24, .62, .55, .9, -.55, -.45));
      [-1, 1].forEach(s => { lock(s * .3, .17, -.06, .7, 1.3, 1.1, s * .35); lock(s * .24, .05, .22, .95, 1.5, 1, s * .2); });
      lock(0, .12, .28, 1.9, 1.5, .95);
    }
    if (c.style === 'messy') {
      lock(0, .33, .03, 2.25, .85, 2.05);
      [-1, 1].forEach(q => lock(q * .27, .2, .04, .75, 1.15, 1.35, q * .3));
      [-3, -2, -1, 0, 1, 2, 3].forEach(i => lock(i * .072, .305 - Math.abs(i) * .016 - (i % 2 ? .02 : 0), -.26 - (i % 2 ? .012 : 0), .4, .72, .55, -.5 + (i % 2) * .18, -.5));
      [-1, 1, 2].forEach(i => lock(i * .09, .43, -.08, .6, .5, .9, -.35 * i));
    }
    if (c.style === 'fade') {
      lock(.02, .35, -.03, 1.75, .7, 1.85, -.12);
      [-1, 0, 1, 2].forEach(i => lock(i * .075, .37 - i * .006, -.2, .55, .6, .85, -.5, .25));
    }
  }

  /* fasce, cappelli, armature */
  if (c.band) {
    shell(skull, 'band', HR * 1.075, (x, y) => y > .34 && y < .55, 0xffffff, 1.012);
    const s = sign(skull, '忍', .13, .1, null, '#1b1430', 0, .175, surf(0, .175, .045).z);
    s.rotation.set(.45, Math.PI, 0, 'YXZ');
    [0, 1].forEach(i => {
      const t = box(head, .085, .022, .42, 0xffffff, .05 + i * .09, .14 - i * .07, .55, 1.12);
      t.rotation.set(.3 + i * .25, .15 + i * .2, 0);
      t.userData.tail = i;
    });
    ball(head, .06, 0xffffff, 0, .165, .4, 1.12);
  }
  if (c.hoop) tor(skull, .04, .009, 0xffd21f, -HR - .035, -.11, .02).rotation.y = Math.PI / 2;
  if (c.tang) arms.forEach(a => cyl(a.e, .08 * b, .082 * b, .055, 0xf4ecd8, 0, -FA + .09, 0, 1.07));
  if (c.sweat) shell(skull, 'sweat', HR * 1.085, (x, y) => y > .4 && y < .56, c.sweat, 1.012);
  if (c.visor) {
    const g = geo('visor', () => new THREE.CylinderGeometry(HR + .05, HR + .05, .115, 32, 1, true, Math.PI - 1.15, 2.3));
    add(skull, g, mats.visor || (mats.visor = new THREE.MeshBasicMaterial({color:0x8a5cff,transparent:true,opacity:.72,side:THREE.DoubleSide})), 0, .035, 0);
    [['top', .092, 0x111118], ['bot', -.022, 0xffd21f]].forEach(([k, y, col]) => tube(skull, 'vz' + k, [-1.15, -.57, 0, .57, 1.15].map(a => V(Math.sin(a) * (HR + .052), y, -Math.cos(a) * (HR + .052))), .014, col));
    [-1, 1].forEach(q => tube(skull, 'vs' + q, [V(q * (HR + .05) * .91, .07, -(HR + .05) * .41), V(q * .405, .05, .02), V(q * .385, -.03, .09)], .017, 0x111118));
  }
  if (c.cap === 'tang') {
    const k = add(skull, geo('capT', () => new THREE.SphereGeometry(.29, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2)), 0x17171c, 0, .3, .01, 1.06);
    k.scale.y = .75; cyl(skull, .296, .3, .05, 0xb3151b, 0, .31, .01, 1.05); ball(skull, .05, 0xb3151b, 0, .53, .01, 1.2);
  }
  if (c.cap === 'beret') {
    const k = ball(skull, .33, 0x3f4a28, .04, .33, .02, 1.06);
    k.scale.set(1.12, .48, 1.08); k.rotation.z = -.22;
    cyl(skull, .315, .33, .06, 0x1b1430, 0, .285, .015); ball(skull, .04, 0xc5a24a, -.16, .33, -.29, 1.2);
  }
  if (c.cap === 'fez') {
    cyl(skull, .17, .225, .25, 0xb3151b, 0, .53, .02, 1.07, 20);
    cyl(skull, .012, .012, .07, 0x111114, 0, .68, .02);
    tube(skull, 'tassel', [V(0, .69, .02), V(.15, .68, .02), V(.23, .56, .02)], .014, 0x111114);
    cyl(skull, .02, .045, .1, 0x111114, .23, .51, .02);
  }
  if (c.samurai) {
    const armor = 0x1d1d26, red = 0xb3151b;
    const plate = add(torso, geo('do', () => new THREE.LatheGeometry([[.262,.14],[.3,.32],[.34,.47],[.318,.54]].map(a => new THREE.Vector2(a[0], a[1])), 28)), armor, 0, 0, 0, 1.02);
    plate.scale.set(b * 1.02, 1, depth);
    [.19, .26, .33, .4].forEach(y => ring(y, .012, red));
    ring(.52, .022, gold); ring(.09, .11, 0xf4ecd8);
    box(torso, .1, .07, .04, 0xf4ecd8, 0, .09, -zAt(.09) - .022);
    [-1, 1].forEach(q => {
      box(torso, .04, .17, .02, 0xf4ecd8, q * .04, -.01, -zAt(.09) - .035).rotation.z = q * .2;
      box(torso, .035, .2, .02, 0xf4ecd8, q * .05, .59, -zAt(.59) - .012).rotation.z = -q * .5;
    });
    arms.forEach(a => {
      [0, 1, 2].forEach(k => { const p = box(a.u, .07, .085, .24 + k * .012, k % 2 ? red : armor, a.s * (.105 * b + k * .014), .02 - k * .082, 0, 1.1); p.rotation.z = a.s * .16; });
      cyl(a.e, .085 * b, .07 * b, .18, armor, 0, -.17, 0, 1.08);
      cyl(a.e, .088 * b, .088 * b, .02, gold, 0, -.1, 0);
    });
    legs.forEach(l => {
      cyl(l.h, .17, .19, .42, c.legs, 0, -.21, 0, 1.05);
      cyl(l.k, .19, .19, .14, c.legs, 0, -.05, 0, 1.05);
      cyl(l.k, .11, .095, .24, armor, 0, -.27, 0, 1.08);
      ball(l.h, .17, c.legs, 0, 0, 0);
    });
    const saya = new THREE.Group(); saya.position.set(-.3 * b - .06, .05, .02); saya.rotation.x = 1.95; hips.add(saya);
    cyl(saya, .038, .032, .74, 0x14141a, 0, .22, 0, 1.18, 10);
    cyl(saya, .043, .043, .045, gold, 0, -.14, 0, 1.1, 10);
  }

  /* oggetti in mano e accessori */
  const hand = arms[1].hand;
  const h = {root, hips, torso, head, skull, eyes, mouth, legs, arms, c, wings:shoeWings};
  if (c.zaino) {
    const p = new THREE.Group(); torso.add(p); h.pack = p; const col = 0x2b2350;
    box(p, .42, .44, .2, col, 0, .28, .33, 1.08);
    cyl(p, .21, .21, .2, col, 0, .49, .33, 1.07, 20).rotation.x = Math.PI / 2;
    box(p, .3, .2, .07, 0x8a4bd6, 0, .18, .46, 1.1);
    box(p, .22, .02, .02, 0xc8ced8, 0, .29, .5);
    [-.17, .17].forEach(x => { box(p, .06, .44, .03, col, x, .36, -.235, 1.15); box(p, .06, .05, .5, col, x, .58, .03, 1.1); });
  }
  if (c.sun) {
    [-1, 1].forEach(q => {
      const f = surf(q * .125, .025, .075);
      const l = add(skull, geo('sunl', () => new THREE.CircleGeometry(.1, 24)), mats.sun || (mats.sun = new THREE.MeshBasicMaterial({color:0x0a0a10,side:THREE.DoubleSide})), f.x, f.y, f.z);
      l.scale.set(1.2, .72, 1);
      const r = tor(skull, .1, .012, 0x141418, f.x, f.y, f.z); r.scale.set(1.2, .72, 1);
      box(skull, .035, .012, .006, 0xffffff, f.x - .04, f.y + .025, f.z - .006).rotation.z = .6;
      tube(skull, 'sunt' + q, [V(q * .235, .04, f.z), V(q * .37, .05, -.19), V(q * .41, .04, .02), V(q * .385, -.04, .09)], .013, 0x141418);
    });
    const z = surf(.125, .025, .075).z;
    tube(skull, 'sunb', [V(-.03, .045, z), V(0, .065, z - .02), V(.03, .045, z)], .011, 0x141418);
  }
  if (c.prop === 'torch') {
    const j = new THREE.Group(); j.position.copy(surf(.04, -.19, .01)); j.rotation.set(-Math.PI / 2 + .2, 0, -.3, 'ZXY'); skull.add(j);
    cyl(j, .04, .019, .27, 0xf4ecd8, 0, .135, 0, 1.12);
    h.tip = ball(j, .034, new THREE.MeshBasicMaterial({color:0x8a8580}), 0, .275, 0);
    const l = new THREE.Group(); hand.add(l);
    box(l, .075, .15, .05, 0xe63946, 0, .09, 0, 1.12);
    box(l, .076, .035, .052, 0xc5cbd3, 0, .18, 0);
    const fl = new THREE.Group(); fl.position.y = .26; l.add(fl);
    cyl(fl, 0, .038, .13, glow(0xff8a1f), 0, 0, 0, 0, 8);
    cyl(fl, 0, .02, .075, glow(0xfff27a), 0, -.02, -.012, 0, 8);
    h.lighter = l; h.flame = fl; l.visible = false;
  }
  if (c.prop === 'racket') {
    const w = new THREE.Group(); hand.add(w); (h.held = h.held || []).push([arms[1], w]);
    const r = new THREE.Group(); r.rotation.set(-.55, 0, -.6); w.add(r);
    cyl(r, .032, .032, .3, 0x222222, 0, .08, 0, 1.15);
    tor(r, .19, .028, 0xd8ff2b, 0, .46, 0).scale.y = 1.25;
    for (let i = -2; i < 3; i++) {
      box(r, .006, .45 - Math.abs(i) * .04, .006, 0xffffff, i * .065, .46, 0);
      box(r, .34 - Math.abs(i) * .03, .006, .006, 0xffffff, 0, .46 + i * .085, 0);
    }
  }
  if (c.prop === 'ball') {
    const w = new THREE.Group(); hand.add(w); (h.held = h.held || []).push([arms[1], w]);
    const p = new THREE.Group(); p.position.set(.03, .1, -.08); w.add(p);
    ball(p, .17, 0xffffff, 0, 0, 0, 1.09);
    const f = (1 + Math.sqrt(5)) / 2;
    [[0,1,f],[0,-1,f],[0,1,-f],[0,-1,-f],[1,f,0],[-1,f,0],[1,-f,0],[-1,-f,0],[f,0,1],[-f,0,1],[f,0,-1],[-f,0,-1]].forEach(q => {
      const n = V(...q).normalize(), m = add(p, geo('pent', () => new THREE.CircleGeometry(.058, 5)), 0x141418);
      m.position.copy(n).multiplyScalar(.172); m.quaternion.setFromUnitVectors(V(0, 0, 1), n);
    });
  }
  if (c.prop === 'wrench') {
    const w = new THREE.Group(); hand.add(w); (h.held = h.held || []).push([arms[1], w]);
    const r = new THREE.Group(); r.rotation.set(-.3, 0, -.6); w.add(r);
    box(r, .1, .8, .065, 0xc5cbd3, 0, .27, 0, 1.14);
    add(r, geo('jaw', () => new THREE.TorusGeometry(.12, .055, 8, 20, Math.PI * 1.5)), 0xc5cbd3, 0, .74, 0).rotation.z = Math.PI * .75;
    tor(r, .06, .028, 0xc5cbd3, 0, -.17, 0);
  }
  if (c.prop === 'dumbbell') {
    const w = new THREE.Group(); hand.add(w); (h.held = h.held || []).push([arms[1], w]);
    const d = new THREE.Group(); d.position.y = -.06; w.add(d);
    cyl(d, .028, .028, .34, 0xc5cbd3, 0, 0, 0, 1.15).rotation.z = Math.PI / 2;
    [-1, 1].forEach(q => {
      cyl(d, .105, .105, .07, 0x2a2c33, q * .16, 0, 0, 1.1).rotation.z = Math.PI / 2;
      cyl(d, .075, .075, .05, 0xff3348, q * .215, 0, 0, 1.1).rotation.z = Math.PI / 2;
    });
  }
  if (c.prop === 'katana') {
    const w = new THREE.Group(); hand.add(w); (h.held = h.held || []).push([arms[1], w]);
    const k = new THREE.Group(); k.quaternion.setFromUnitVectors(V(0, 1, 0), V(.5, .72, .3).normalize()); w.add(k);
    cyl(k, .033, .033, .27, 0x14141a, 0, 0, 0, 1.18, 10);
    [-.08, -.02, .04, .1].forEach(y => cyl(k, .036, .036, .022, 0xf4ecd8, 0, y, 0, 0, 10));
    cyl(k, .085, .085, .028, 0xe8b93a, 0, .15, 0, 1.12, 16);
    box(k, .022, .78, .062, 0xdfe6ee, 0, .55, 0, 1.2);
    cyl(k, 0, .036, .11, 0xdfe6ee, 0, .995, 0, 1.15, 4).scale.x = .4;
    box(k, .026, .74, .012, glow(0xffffff), 0, .55, -.022);
  }
  if (c.prop === 'kit') {
    const k = new THREE.Group(); k.position.set(-.3 * b - .09, .06, .02); torso.add(k);
    box(k, .16, .22, .26, 0xf4f4f4, 0, 0, 0, 1.1);
    box(k, .012, .13, .045, 0xd92d2d, -.086, 0, 0);
    box(k, .012, .045, .13, 0xd92d2d, -.086, 0, 0);
    [-1, 1].forEach(f => tube(torso, 'strap' + f, [V(.2, .6, f * .11), V(0, .38, f * (zAt(.38) + .015)), V(-.3, .15, f * .11)], .022, 0x1b1430));
  }
  if (c.prop === 'laptop') {
    const w = new THREE.Group(); arms[0].hand.add(w); (h.held = h.held || []).push([arms[0], w]);
    const l = new THREE.Group(); l.position.set(.04, .09, -.07); w.add(l); h.laptop = l;
    box(l, .4, .028, .27, 0x9aa3b5, 0, 0, 0, 1.06);
    const s = new THREE.Group(); s.position.set(0, .01, -.135); s.rotation.x = -.25; l.add(s);
    box(s, .4, .26, .025, 0x2a2f45, 0, .13, 0, 1.06);
    box(s, .34, .2, .008, glow(0x22e8ff), 0, .13, .016);
    box(l, .32, .008, .17, 0x333a52, 0, .018, .01);
  }
  if (c.prop === 'wheel') {
    const w = new THREE.Group(); w.position.set(0, .3, -.47); w.rotation.x = -.2; torso.add(w); h.wheel = w;
    tor(w, .22, .038, 0x22222a, 0, 0, 0);
    box(w, .42, .045, .035, 0x22222a, 0, 0, 0);
    box(w, .045, .2, .035, 0x22222a, 0, -.1, 0);
    ball(w, .055, 0x8b93a3, 0, 0, 0).scale.z = .6;
  }

  h.back = .235 * depth + .02;
  h.ht = ht;
  if (c.robe) {
    h.skirt = [[.62, .245 * b, .37, c.top, .1], [.055, .362, .372, 0xe8b93a, -.465]].map(([len, r0, r1, col, y0]) => {
      const g = new THREE.CylinderGeometry(r0, r1, len, 28, len > .1 ? 8 : 1, true);
      g.translate(0, y0 - len / 2, 0);
      const m = new THREE.MeshToonMaterial({color:col,gradientMap:grad,side:THREE.DoubleSide});
      const o = new THREE.Mesh(g, m);
      o.scale.z = .9; o.frustumCulled = false; hips.add(o);
      return {g, base:g.attributes.position.array.slice()};
    });
  }
  applyArms(h, 1);
  return h;
}

function drape(h) {
  const leg = (l, d) => {
    const a = l.h.rotation.x, f = a + l.k.rotation.x, u = Math.min(d, .42), v = Math.max(0, d - .42);
    return [-u * Math.sin(a) - v * Math.sin(f), -u * Math.cos(a) - v * Math.cos(f)];
  };
  h.skirt.forEach(k => {
    const P = k.g.attributes.position, B = k.base;
    for (let i = 0; i < P.count; i++) {
      const x = B[i*3], y = B[i*3+1], z = B[i*3+2], d = Math.max(0, .06 - y), w = Math.min(1, d / .3);
      const L = leg(h.legs[0], d), R = leg(h.legs[1], d);
      const lo = Math.min(L[0], R[0]), hi = Math.max(L[0], R[0]);
      const n = z / (Math.hypot(x, z) || 1), lift = ((L[1] + R[1]) / 2 + d) * w;
      P.setXYZ(i, x, y + lift, z + w * (n < 0 ? lo * -n + (lo + hi) / 2 * (1 + n) : hi * n + (lo + hi) / 2 * (1 - n)));
    }
    P.needsUpdate = true;
    k.g.computeVertexNormals();
  });
}

function makeJetpack(back) {
  const g = new THREE.Group(), p = new THREE.Group();
  p.position.set(0, .3, back + .13); g.add(p);
  const fl = [];
  box(p, .22, .34, .1, 0x2a2c33, 0, 0, -.05, 1.08);
  ball(p, .06, glow(0x63c8ff), 0, .06, .03, 1.2);
  [-1, 1].forEach(q => {
    const x = q * .17;
    cyl(p, .105, .105, .42, 0xff6a13, x, .02, .02, 1.09, 18);
    ball(p, .105, 0xc8ced8, x, .23, .02, 1.09).scale.y = .9;
    cyl(p, .11, .11, .05, 0xfff7e0, x, .11, .02);
    cyl(p, .11, .11, .05, 0x1b1430, x, -.09, .02);
    cyl(p, .06, .1, .13, 0x8b93a3, x, -.255, .02, 1.1);
    const f = new THREE.Group(); f.position.set(x, -.32, .02); p.add(f); fl.push(f);
    [[.09,.55,0xff5a14],[.062,.38,0xffcc1f],[.035,.2,0xbfeaff]].forEach(([r, len, col], j) => cyl(f, r, 0, len, glow(col), 0, -len / 2, j * .012, 0, 12));
    box(p, .03, .2, .15, 0xc62b23, q * .29, -.1, .04, 1.12).rotation.z = q * .35;
    tube(g, 'jst' + q + back.toFixed(2), [V(q * .1, .45, back + .07), V(q * .16, .69, 0), V(q * .17, .5, -back - .02), V(q * .14, .2, -back - .01)], .024, 0x1b1430);
    tube(g, 'jh' + q + back.toFixed(2), [V(q * .27, .28, back + .08), V(q * .42, .2, 0), V(q * .43, .17, -.2)], .022, 0x8b93a3);
  });
  return {g, fl};
}

/* cinematica inversa braccia e animazioni */
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
function applyArms(h, k) {
  h.arms.forEach(a => {
    a.t.lerp(a.target, k);
    const d = a.t.clone().sub(a.u.position);
    const len = Math.max(.14, Math.min(UA + FA - .002, d.length()));
    d.normalize();
    const bend = Math.acos(Math.max(-1, Math.min(1, (len * len - UA * UA - FA * FA) / (2 * UA * FA))));
    const rest = V(0, -UA - FA * Math.cos(bend), -FA * Math.sin(bend)).normalize();
    Q.setFromUnitVectors(rest, d);
    const el = V(0, -1, 0).applyQuaternion(Q), pole = V(a.s, -.7, .5);
    el.addScaledVector(d, -el.dot(d));
    pole.addScaledVector(d, -pole.dot(d));
    if (el.lengthSq() > 1e-5 && pole.lengthSq() > 1e-5) {
      el.normalize(); pole.normalize();
      const ang = Math.atan2(el.clone().cross(pole).dot(d), el.dot(pole));
      Q2.setFromAxisAngle(d, ang);
      Q.premultiply(Q2);
    }
    a.u.quaternion.copy(Q);
    a.e.rotation.x = bend;
  });
}

function animate(h, t, mode, dt, gest) {
  const c = h.c, sh = .3 * c.buff, k = dt >= 1 ? 1 : Math.min(1, dt * 18);
  const P = {y:.92,rx:0,ry:0,tx:0,ty:0,hx:0,hy:0,hz:0,l:[[0,0,0],[0,0,0]]};
  const H = [V(-sh - .14, -.02, 0), V(sh + .14, -.02, 0)];
  const hand = (i, x, y, z) => H[i].set(x, y, z);
  const s = Math.sin(t * 12.5), co = Math.cos(t * 12.5);

  if (mode === 'run') {
    P.y = .87 + Math.abs(co) * .09; P.tx = -.22; P.ty = s * .16; P.hx = .14; P.hy = -s * .1;
    [0, 1].forEach(i => { const q = i ? -1 : 1, a = s * q; P.l[i] = [a * .85 + .15, 0, -.25 - Math.max(0, co * q) * 1.45]; hand(i, q * -(sh + .1), .14 - a * .12, a * .36 - .06); });
  } else if (mode === 'jump') {
    P.y = .95; P.tx = -.15; P.l = [[1.15, 0, -1.7], [.35, 0, -1.2]]; hand(0, -sh - .3, .66, -.15); hand(1, sh + .3, .56, .05); P.hx = .1;
  } else if (mode === 'slide') {
    P.y = .3; P.rx = 1.18; P.hx = -.95; P.l = [[.22, 0, -.1], [.55, 0, -1.1]]; hand(0, -sh - .3, .1, .14); hand(1, sh + .22, .34, -.25);
  } else if (mode === 'ride') {
    P.y = .83 + Math.sin(t * 5) * .02; P.ry = -.85; P.hy = .8; P.tx = -.12; P.l = [[.35, -.28, -.6], [.35, .28, -.6]];
    hand(0, -sh - .38, .4 + Math.sin(t * 4) * .05, -.04); hand(1, sh + .38, .34 - Math.sin(t * 4) * .05, 0);
  } else if (mode === 'moto') {
    P.y = .84; P.tx = -.62; P.hx = .52; P.l = [[1.3, -.3, -1.45], [1.3, .3, -1.45]]; hand(0, -.27, .2, -.45); hand(1, .27, .2, -.45);
  } else if (mode === 'jet') {
    P.y = .92 + Math.sin(t * 6) * .025; P.tx = -.28; P.hx = .24; P.ty = Math.sin(t * 1.7) * .06;
    P.l = [[.12 + Math.sin(t * 5) * .1, -.07, -.55], [-.12 - Math.sin(t * 5) * .1, .07, -.85]];
    hand(0, -.43 * (c.buff > 1.2 ? 1.12 : 1), .17, -.2); hand(1, .43 * (c.buff > 1.2 ? 1.12 : 1), .17, -.2);
  } else if (mode === 'fly') {
    P.y = .9; P.tx = -.45; P.hx = .35; P.l = [[-.15 + s * .08, -.05, -.5], [-.45 - s * .08, .05, -.7]];
    hand(0, -sh - .34, .3, .12); hand(1, sh + .12, .82, -.3);
  } else if (mode === 'dead') {
    P.y = .24; P.tx = .3; P.hz = Math.sin(t * 6) * .22; P.hx = -.2; P.l = [[1.55, -.25, -.1], [1.45, .25, -.3]];
    hand(0, -sh - .22, -.1, .18); hand(1, sh + .22, -.1, .18);
  } else {
    P.y = .91 + Math.sin(t * 2.4) * .008; P.ty = Math.sin(t * .9) * .08; P.hy = Math.sin(t * .7) * .18; P.hz = Math.sin(t * 1.1) * .04;
    P.l = [[0, -.07, 0], [0, .07, 0]];
    if (c.prop === 'racket' || c.prop === 'ball') hand(1, sh + .16, .16, -.3);
    if (c.prop === 'katana') { hand(1, sh + .17, .2, -.26); hand(0, -sh - .1, .08, .02); }
    if (c.prop === 'dumbbell') { const u = (Math.sin(t * 3) + 1) / 2; hand(1, sh + .1, .04 + u * .32, -.22 - u * .12); }
    if (c.prop === 'wrench') { hand(1, sh + .1, .34, -.2); hand(0, -sh - .06, .03, -.08); }
    if (c.prop === 'none') hand(1, sh + .14, .66 + Math.sin(t * 3) * .02, -.24);
  }

  if (c.prop === 'laptop' && mode !== 'dead') {
    hand(0, -sh - .02, .14, -.36);
    if (mode === 'idle') hand(1, -.02 + Math.sin(t * 14) * .03, .2 + Math.abs(Math.sin(t * 11)) * .025, -.42);
  }
  if (h.wheel) {
    h.wheel.visible = mode !== 'dead' && mode !== 'slide';
    if (h.wheel.visible) {
      const a = Math.sin(t * (gest ? 11 : 2.2)) * (gest ? .9 : .25);
      h.wheel.rotation.z = a;
      hand(0, -.21 * Math.cos(a), .3 - .21 * Math.sin(a), -.45);
      hand(1, .21 * Math.cos(a), .3 + .21 * Math.sin(a), -.45);
    }
  }
  if (h.lighter) h.lighter.visible = false;
  let blink = (t % 3.4) < .12 ? .12 : 1;

  if (gest) {
    const p = gest.p, id = gest.id, ease = x => Math.max(0, Math.min(1, x));
    if (id === 0) {
      P.ty = 0; P.hy = 0; P.hz = 0;
      const up = ease(p / .2) * (1 - ease((p - .68) / .12));
      P.hx = -.14 * up; P.tx = -.06;
      if (up > .02) { hand(1, sh + .14 + (.13 - sh - .14) * up, -.02 + .62 * up, -.6 * up); hand(0, -sh - .14 + (sh + .14 - .14) * up, -.02 + .66 * up, -.46 * up); }
      h.lighter.visible = p < .74; h.flame.visible = p > .22 && p < .66; h.flame.scale.set(1, .85 + Math.random() * .4, 1);
      if (p > .3 && p < .68) blink = .15;
      if (p > .76) { blink = .35; P.hx = .3 * ease((p - .76) / .1); hand(1, sh + .18, .02, -.05); }
    }
    if (id === 1) { const sw = Math.sin(p * 16); P.ty = sw * .25; hand(0, -sh - .3, .72 + sw * .08, -.25); hand(1, sh + .14, .55 + Math.max(0, sw) * .35, -.4); P.hz = sw * .1; blink = 1; }
    if (id === 2) { const a = ease(p / .4); hand(1, sh + .1, .1 + a * .92, -.15); hand(0, -sh - .02, .05, -.06); P.hx = .15 * a; P.tx = .1 * a; }
    if (id === 3) { P.tx = .12; hand(0, -.2, .95, -.2); hand(1, .2, .95, -.2); if (p > .55) { hand(0, -.12, .34, -.5); hand(1, .12, .34, -.5); P.tx = -.35; } }
    if (id === 4) { const hit = Math.sin(p * 22); hand(0, -.2, .22, -.42); hand(1, .04, p < .45 ? .75 : .2 + Math.abs(hit) * .14, -.38); P.tx = -.2; P.hx = p < .45 ? .3 : -.2; P.hy = 0; }
    if (id === 6) { P.y = .72; P.tx = -.65; P.hx = .5; P.l = [[1, 0, -1.5], [-.6, 0, -.9]]; hand(0, -sh - .02, -.02, -.3); hand(1, sh + .02, -.02, .2); }
  }
  if (c.prop === 'torch' && h.tip) {
    const lit = !gest && mode !== 'idle' ? h.lit : gest ? gest.p > .38 : h.lit;
    if (gest && gest.p > .38) h.lit = true;
    h.tip.material.color.set(lit ? (Math.sin(t * 9) > 0 ? 0xff6a13 : 0xff9a2a) : 0x8a8580);
  }
  h.eyes.scale.y = mode === 'dead' ? .18 : blink;

  const L = (o, prop, v) => o[prop] += (v - o[prop]) * k;
  L(h.hips.position, 'y', P.y * (h.ht || 1)); L(h.hips.rotation, 'x', P.rx); L(h.hips.rotation, 'y', P.ry);
  L(h.torso.rotation, 'x', P.tx); L(h.torso.rotation, 'y', P.ty);
  L(h.head.rotation, 'x', P.hx); L(h.head.rotation, 'y', P.hy); L(h.head.rotation, 'z', P.hz);
  h.legs.forEach((l, i) => { L(l.h.rotation, 'x', P.l[i][0]); L(l.h.rotation, 'z', P.l[i][1]); L(l.k.rotation, 'x', P.l[i][2]); });
  h.head.children.forEach(o => { if (o.userData.tail !== undefined) o.position.y = .14 - o.userData.tail * .07 + Math.sin(t * 14 + o.userData.tail * 2) * .05; });
  h.arms.forEach((a, i) => a.target.copy(H[i]));
  applyArms(h, k);
  if (h.skirt) drape(h);
  if (h.held) h.held.forEach(([a, o]) => o.quaternion.copy(a.u.quaternion).multiply(a.e.quaternion).invert());
  if (h.lighter) { const a = h.arms[1]; h.lighter.quaternion.copy(a.u.quaternion).multiply(a.e.quaternion).invert(); }

  /* battito delle ali sulle scarpe Alate Turbo */
  if (h.wings && h.wings.length) {
    const amp = mode === 'jump' || mode === 'fly' || mode === 'jet' ? .36 : mode === 'run' ? .28 : mode === 'dead' ? .04 : .12;
    const freq = mode === 'jump' || mode === 'fly' ? 18 : mode === 'run' ? 15 : 4;
    const base = mode === 'dead' ? -.25 : mode === 'jump' ? .26 : .08;
    h.wings.forEach((w, i) => {
      w.rotation.z = w.userData.baseZ + w.userData.side * (base + Math.sin(t * freq + i * .5) * amp);
    });
  }
}

/* ---------- tavole e mezzi standard ---------- */
function deck(g, key, top, bot, edge) {
  const L = 1.95, W = .78, R = .4;
  const ge = geo('deck' + key, () => {
    const e = new THREE.BoxGeometry(W, .07, L, 6, 1, 40), p = e.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), a = Math.abs(z);
      const q = Math.max(0, a - (L / 2 - R)) / R, k = Math.max(0, a - .66) / (L / 2 - .66);
      p.setX(i, x * Math.max(.28, Math.sqrt(Math.max(0, 1 - q * q * .93))));
      p.setY(i, p.getY(i) + k * k * .17 + Math.pow(x / W * 2, 2) * .022);
    }
    e.computeVertexNormals();
    return e;
  });
  const side = glow(edge);
  add(g, ge, [side, side, top, bot, side, side], 0, 0, 0, 1.035);
}

function wheels(g, r, y, col, hub, lit) {
  const all = [];
  [-.6, .6].forEach(z => {
    box(g, .2, .05, .2, 0xc8ced8, 0, -.06, z, 1.1);
    cyl(g, .035, .05, -y - .05, 0x8b93a3, 0, (y - .05) / 2, z, 1.15);
    cyl(g, .028, .028, .82, 0xc8ced8, 0, y, z).rotation.z = Math.PI / 2;
    [-.4, .4].forEach(x => {
      const w = new THREE.Group(); w.position.set(x, y, z); g.add(w); all.push(w);
      cyl(w, r, r, .14, col, 0, 0, 0, 1.14, 20).rotation.z = Math.PI / 2;
      const q = Math.sign(x) * .075;
      cyl(w, r * .48, r * .48, .02, hub, q, 0, 0).rotation.z = Math.PI / 2;
      [0, 1, 2].forEach(k => box(w, .012, r * .9, .025, 0x1b1430, q * 1.15, 0, 0).rotation.x = k * Math.PI / 3);
      if (lit) tor(w, r * .72, .014, glow(lit), q * 1.1, 0, 0).rotation.y = Math.PI / 2;
    });
  });
  return all;
}

function glitchBoard(g, c) {
  const purple = 0x8a4bd6, dark = 0x17151f, L = 1.9;
  const slab = (w, h, d, col, x, y, z, r = .09) => {
    const ge = geo(`rb${w},${h},${d}`, () => {
      const a = w / 2, b = d / 2, sh = new THREE.Shape();
      sh.moveTo(-a + r, -b); sh.lineTo(a - r, -b); sh.quadraticCurveTo(a, -b, a, -b + r);
      sh.lineTo(a, b - r); sh.quadraticCurveTo(a, b, a - r, b); sh.lineTo(-a + r, b);
      sh.quadraticCurveTo(-a, b, -a, b - r); sh.lineTo(-a, -b + r); sh.quadraticCurveTo(-a, -b, -a + r, -b);
      const e = new THREE.ExtrudeGeometry(sh, {depth:h,bevelEnabled:false});
      e.rotateX(-Math.PI / 2); e.translate(0, -h / 2, 0); return e;
    });
    return add(g, ge, col, x, y, z, 1.04);
  };
  slab(.82, .09, L, 0xd9d4e8, 0, -.03, 0, .16);
  slab(.72, .02, L - .14, dark, 0, .022, 0, .1);
  for (let r = 0; r < 9; r++) for (let k = 0; k < 4; k++) {
    const col = r === 0 && k === 0 ? 0xff5a5f : (k === 0 || k === 3) ? purple : 0xf6f2ff;
    slab(.14, .045, .15, col, -.255 + k * .17, .052, -.73 + r * .168, .035);
  }
  slab(.5, .045, .15, 0xf6f2ff, -.085, .052, .783, .035);
  slab(.14, .045, .15, c, .255, .052, .783, .035);
  sign(g, 'ESC', .11, .07, null, '#ffffff', -.255, .082, -.73).rotation.x = -Math.PI / 2;
  sign(g, 'sudo', .3, .11, null, '#8a4bd6', -.085, .082, .783).rotation.x = -Math.PI / 2;
  const under = art('kbot', x => {
    x.fillStyle = '#8a4bd6'; x.fillRect(0, 0, 256, 640);
    x.fillStyle = '#17151f'; x.fillRect(22, 30, 212, 580);
    x.translate(128, 320); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '900 76px monospace'; x.fillStyle = '#fff'; x.fillText('> yedda_', 0, -30);
    x.font = '34px monospace'; x.fillStyle = '#22e8ff'; x.fillText('ho fatto sudo alla vita', 0, 55);
  });
  add(g, geo('kplate', () => new THREE.PlaneGeometry(.7, L - .2)), under, 0, -.078, 0).rotation.x = Math.PI / 2;
  const w = wheels(g, .1, -.16, purple, 0xf6f2ff, c);
  const leds = [];
  [-1, 1].forEach(q => { for (let i = 0; i < 10; i++) leds.push(box(g, .02, .035, .13, glow(c), q * .416, -.03, -.68 + i * .15)); });
  add(g, geo('usb', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,-.02,.94),V(.05,.04,1.12),V(-.14,.14,1.2),V(-.04,.24,1.33)]), 32, .028, 8)), dark);
  box(g, .11, .06, .15, 0xc8ced8, -.02, .25, 1.39, 1.12);
  const hue = [0xff2bd0, 0x8a4bd6, 0x22e8ff, 0x2bff77, 0xffd21f].map(h => glow(h));
  g.userData.tick = t => { w.forEach(o => o.rotation.x = -t * 13); leds.forEach((m, i) => m.material = hue[(i % 10 + Math.floor(t * 9)) % 5]); };
}

function animeBoard(g) {
  const pink = 0xff5fb0, gold = 0xffd21f;
  const star = (x, px, py, r, f) => {
    x.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .45 : r; x.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d); }
    x.closePath(); x.fillStyle = f; x.fill(); x.lineWidth = 6; x.strokeStyle = '#1b1430'; x.stroke();
  };
  const paint = (bg, ray, word) => x => {
    x.fillStyle = bg; x.fillRect(0, 0, 256, 640); x.fillStyle = ray;
    for (let i = 0; i < 20; i += 2) {
      x.beginPath(); x.moveTo(128, 320);
      for (const k of [i, i + 1]) { const a = k * Math.PI / 10; x.lineTo(128 + Math.cos(a) * 500, 320 + Math.sin(a) * 500); }
      x.fill();
    }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 120px sans-serif';
    x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = '#1b1430'; x.fillStyle = '#fff';
    [...word].forEach((ch, i) => { const y = 245 + i * 145; x.strokeText(ch, 128, y); x.fillText(ch, 128, y); });
    star(x, 128, 95, 62, '#ffd21f'); star(x, 128, 545, 62, '#ff5fb0');
  };
  deck(g, 'a', art('atop', paint('#7fd8ff', '#bdeaff', '疾風')), art('abot', paint('#2a1e5c', '#ff5fb0', '異界')), pink);
  const w = wheels(g, .14, -.18, pink, 0xffffff, 0);
  [-1, 1].forEach(q => [0, 1, 2].forEach(k => {
    const f = ball(g, .1, k ? 0xffffff : 0xbdeaff, q * (.47 + k * .07), .04 + k * .07, .55 + k * .13, 1.14);
    f.scale.set(.35, .42, 2.1 - k * .35); f.rotation.x = -.35 - k * .12; f.rotation.y = q * .25;
  }));
  const fl = [-.17, .17].map(x => {
    cyl(g, .08, .08, .2, 0x8b93a3, x, -.1, .86, 1.12).rotation.x = Math.PI / 2;
    const f = new THREE.Group(); f.position.set(x, -.1, .97); g.add(f);
    [[.09,.5,0xff6a13],[.05,.34,gold]].forEach(([r, h, col]) => cyl(f, 0, r, h, glow(col), 0, 0, h / 2).rotation.x = Math.PI / 2);
    return f;
  });
  g.userData.tick = t => { w.forEach(o => o.rotation.x = -t * 12); fl.forEach((f, i) => f.scale.set(1, 1, .8 + Math.sin(t * 38 + i * 2) * .25)); };
}

function racketBoard(g, c) {
  const dark = 0x1b1430, white = 0xf7f7f7, cz = -.34, A = .47, B = .64, r = new THREE.Group();
  g.add(r);
  const rt = (k, pts, rad, col, closed) => add(r, geo('rk' + k, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(p[0], 0, p[1])), closed), closed ? 96 : 24, rad, 12, closed)), col, 0, 0, 0, 1);
  const oval = Array.from({length:32}, (_, i) => { const a = i / 32 * Math.PI * 2; return [Math.cos(a) * A, cz + Math.sin(a) * B]; });
  const edge = mats.rkink || (mats.rkink = new THREE.MeshBasicMaterial({color:dark,side:THREE.BackSide}));
  rt('oe', oval, .063, edge, true); rt('o', oval, .05, c, true);
  [-1, 1].forEach(q => {
    const arm = [[q * .34, .09], [q * .15, .38], [q * .04, .62], [0, .76]];
    rt('ae' + q, arm, .058, edge, false); rt('a' + q, arm, .045, c, false);
  });
  rt('br', [[-.27, .19], [0, .3], [.27, .19]], .032, c, false);
  for (let k = -4; k <= 4; k++) { const x = k * .095, h = B * Math.sqrt(1 - (x / A) ** 2) * 2 - .06; box(r, .01, .01, +h.toFixed(3), white, x, 0, cz); }
  for (let k = -5; k <= 5; k++) { const z = k * .105, w = A * Math.sqrt(1 - (z / B) ** 2) * 2 - .06; box(r, +w.toFixed(3), .01, .01, white, 0, .006, cz + z); }
  cyl(r, .075, .075, .64, white, 0, 0, 1.04, 1.14).rotation.x = Math.PI / 2;
  for (let k = 0; k < 6; k++) tor(r, .077, .008, 0x8b93a3, 0, 0, .8 + k * .095);
  cyl(r, .1, .1, .08, dark, 0, 0, 1.39).rotation.x = Math.PI / 2;
  const soft = mats.rksoft || (mats.rksoft = new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.2,depthWrite:false}));
  const glowUnder = add(r, geo('rkglow', () => new THREE.CircleGeometry(.5, 32)), soft, 0, -.15, cz + .2);
  glowUnder.rotation.x = -Math.PI / 2; glowUnder.scale.set(.8, 1.7, 1);
  g.userData.tick = t => { r.position.y = Math.sin(t * 4) * .025; r.rotation.z = Math.sin(t * 2.6) * .04; };
}

function rocketBoard(g) {
  const red = 0xd62f25, cream = 0xf1e6c8, gold = 0xffcc1f, steel = 0x8b93a3, dark = 0x2a2c33, Y = -.1;
  const lathe = (k, pts, col, x = 0, y = Y, ink = 1.05) => {
    const m = add(g, geo('lt' + k, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 24)), col, x, y, 0, ink);
    m.rotation.x = Math.PI / 2; return m;
  };
  const ring = (z, r, col, t = .03) => tor(g, r, t, col, 0, Y, z);
  lathe('body', [[.2,.8],[.27,.6],[.3,.2],[.3,-.4],[.26,-.8]], cream);
  lathe('nose', [[.262,-.8],[.2,-1.04],[.11,-1.24],[.001,-1.4]], red);
  lathe('bell', [[.14,.8],[.17,.9],[.25,1.04]], dark);
  ring(-.8, .265, gold, .04); ring(.55, .28, red, .05); ring(.8, .2, gold, .035); ring(-.5, .3, red, .022);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ball(g, .018, steel, Math.cos(a) * .3, Y + Math.sin(a) * .3, -.42); }
  [-1, 1].forEach(q => {
    [-.62, -.26].forEach(z => {
      const r = z < -.5 ? .28 : .3;
      cyl(g, .085, .085, .04, gold, q * r, Y, z, 1.1).rotation.z = Math.PI / 2;
      cyl(g, .06, .06, .05, glow(0x9fe4ff), q * (r + .005), Y, z).rotation.z = Math.PI / 2;
    });
    sign(g, '★ 5 ANNI', .62, .17, null, '#d62f25', q * .308, Y, .17).rotation.y = q * Math.PI / 2;
  });
  const fin = geo('fin', () => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.5, 0); sh.lineTo(.7, .46); sh.lineTo(.46, .46); sh.closePath();
    const e = new THREE.ExtrudeGeometry(sh, {depth:.05,bevelEnabled:false}); e.translate(0, .22, -.025); e.rotateY(-Math.PI / 2); return e;
  });
  [Math.PI / 2, -Math.PI / 2, Math.PI].forEach(a => { const p = new THREE.Group(); p.position.set(0, Y, .2); p.rotation.z = a; g.add(p); add(p, fin, red, 0, 0, 0, 1.06); });
  box(g, .3, .07, .62, 0x6a4326, 0, .19, .12, 1.1); box(g, .3, .1, .09, 0x6a4326, 0, .23, .46, 1.12);
  cyl(g, .022, .022, .24, steel, 0, .29, -.48, 1.2); cyl(g, .022, .022, .56, steel, 0, .4, -.48, 1.2).rotation.z = Math.PI / 2;
  [-.3, .3].forEach(x => cyl(g, .04, .04, .12, red, x, .4, -.48, 1.15).rotation.z = Math.PI / 2);
  [-.5, .5].forEach(x => {
    box(g, .3, .05, .2, steel, x * .68, Y - .03, .3, 1.1);
    lathe('boost', [[.1,.62],[.14,.4],[.14,-.05],[.09,-.2],[.001,-.32]], steel, x, Y - .03, 1.08);
    tor(g, .145, .028, red, x, Y - .03, .05); tor(g, .145, .028, red, x, Y - .03, .4);
    cyl(g, .1, .13, .1, dark, x, Y - .03, .67, 1.1).rotation.x = Math.PI / 2;
  });
  const fl = [[0,Y,1.04,.2,.8],[-.5,Y-.03,.72,.1,.5],[.5,Y-.03,.72,.1,.5]].map(([x, y, z, r, h]) => {
    const f = new THREE.Group(); f.position.set(x, y, z); g.add(f);
    [[1,0xff4a22],[.68,0xff9a1f],[.38,0xfff6a0]].forEach(([k, col], i) => cyl(f, 0, r * k, h * (1 - i * .14), glow(col), 0, 0, h * (1 - i * .14) / 2 + i * .02).rotation.x = Math.PI / 2);
    return f;
  });
  g.userData.tick = t => fl.forEach((f, i) => f.scale.set(1, 1, .75 + Math.sin(t * 40 + i * 2) * .18 + Math.sin(t * 23 + i) * .1));
}

function makeBoard(i, opts) {
  const g = new THREE.Group(), c = CH[i].bc;
  if (i === 0) {
    const grey = 0x8e959f, dark = 0x2a2c33, steel = 0xc8ced8;
    const rod = (a, b, r, col) => {
      const A = V(...a), d = V(...b).sub(A), m = cyl(g, r, r, +d.length().toFixed(3), col, 0, 0, 0, 1.15, 8);
      m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    };
    [-.74, .74].forEach(z => {
      const w = new THREE.Group(); w.position.set(0, .02, z); g.add(w);
      tor(w, .27, .08, 0x1c1c20, 0, 0, 0).rotation.y = Math.PI / 2;
      tor(w, .19, .018, steel, 0, 0, 0).rotation.y = Math.PI / 2;
      for (let k = 0; k < 5; k++) box(w, .035, .37, .03, dark, 0, 0, 0).rotation.x = k * Math.PI / 5;
      cyl(w, .06, .06, .16, steel, 0, 0, 0).rotation.z = Math.PI / 2;
    });
    box(g, .24, .26, .42, dark, 0, .1, -.04, 1.08);
    cyl(g, .13, .13, .29, steel, 0, .07, .04, 1.1).rotation.z = Math.PI / 2;
    [0, 1, 2, 3].forEach(k => box(g, .27, .018, .3, steel, 0, .19 + k * .04, -.1));
    [-.13, .13].forEach(x => {
      rod([x,.56,-.45],[x,.22,.2],.022,steel); rod([x,.56,-.45],[x,.4,.3],.022,steel);
      rod([x,.22,.2],[x,.44,.62],.022,steel); rod([x*.85,.02,.74],[x,.2,.18],.035,dark);
      rod([x,.02,-.74],[x,.78,-.5],.038,dark);
    });
    ball(g, .2, grey, 0, .48, -.16, 1.07).scale.set(.95, .72, 1.55);
    box(g, .07, .02, .42, 0xf4f4f4, 0, .625, -.16);
    [-.19, .19].forEach(x => box(g, .04, .17, .34, grey, x, .42, -.27, 1.12).rotation.x = .4);
    box(g, .22, .09, .46, 0x141418, 0, .45, .3, 1.08);
    box(g, .18, .1, .32, grey, 0, .52, .66, 1.1).rotation.x = .3;
    box(g, .12, .06, .04, glow(0xff2233), 0, .57, .83);
    cyl(g, .14, .11, .14, dark, 0, .6, -.72, 1.1).rotation.x = Math.PI / 2;
    cyl(g, .105, .105, .02, glow(0xfff6d0), 0, .6, -.8).rotation.x = Math.PI / 2;
    box(g, .2, .07, .1, grey, 0, .74, -.66, 1.12);
    rod([-.34,.8,-.5],[.34,.8,-.5],.024,dark);
    [-.34, .34].forEach(x => {
      rod([x*.82,.8,-.5],[x*1.08,.8,-.5],.038,0x141418);
      rod([x*.6,.8,-.5],[x,.93,-.55],.012,dark);
      ball(g, .045, grey, x, .94, -.55, 1.2);
    });
    rod([.16,.02,0],[.2,.06,.42],.035,steel);
    rod([.2,.06,.42],[.22,.2,.82],.072,steel);
  } else if (i === 1) racketBoard(g, c);
  else if (i === 2) rocketBoard(g);
  else if (i === 3) {
    const dark = 0x16171d, carb = 0x2a2d36, steel = 0xc8ced8, lime = c, deep = 0x3fae12;
    const rod = (a, b, r, col) => {
      const A = V(...a), d = V(...b).sub(A), m = cyl(g, r, r, +d.length().toFixed(3), col, 0, 0, 0, 1.14, 8);
      m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    };
    const plate = (key, pts, w, col, x = 0) => {
      const ge = geo('pl' + key, () => {
        const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
        const e = new THREE.ExtrudeGeometry(sh, {depth:w,bevelEnabled:true,bevelThickness:.028,bevelSize:.022,bevelSegments:2});
        e.rotateY(-Math.PI / 2); e.translate(w / 2, 0, 0); return e;
      });
      const m = add(g, ge, col, x, 0, 0);
      m.add(new THREE.LineSegments(geo('ed' + key, () => new THREE.EdgesGeometry(ge, 28)), mats.line || (mats.line = new THREE.LineBasicMaterial({color:0x1b1430}))));
      return m;
    };
    [-.76, .76].forEach(z => {
      const w = new THREE.Group(); w.position.set(0, .03, z); g.add(w);
      tor(w, .265, z > 0 ? .105 : .085, 0x1c1c20, 0, 0, 0).rotation.y = Math.PI / 2;
      [-1, 1].forEach(q => tor(w, .185, .016, lime, q * .045, 0, 0).rotation.y = Math.PI / 2);
      for (let k = 0; k < 5; k++) box(w, .04, .36, .035, dark, 0, 0, 0).rotation.x = k * Math.PI / 5;
      cyl(w, .12, .12, .015, steel, .085, 0, 0, 1.06, 20).rotation.z = Math.PI / 2;
      cyl(w, .055, .055, .22, dark, 0, 0, 0, 1.1).rotation.z = Math.PI / 2;
    });
    box(g, .22, .26, .5, dark, 0, .1, .02, 1.08);
    cyl(g, .12, .12, .26, steel, 0, .08, .12, 1.1).rotation.z = Math.PI / 2;
    plate('belly',[[-.5,.28],[-.36,-.08],[.22,-.08],[.34,.08],[.05,.16]],.3,carb);
    plate('side',[[-.86,.46],[-.5,.16],[-.36,.0],[.06,.02],[.18,.2],[-.02,.34],[-.18,.52],[-.5,.66],[-.74,.66]],.34,lime);
    plate('stripe',[[-.66,.4],[-.34,.14],[-.02,.15],[-.34,.25]],.015,dark,.215);
    plate('stripe2',[[-.66,.4],[-.34,.14],[-.02,.15],[-.34,.25]],.015,dark,-.215);
    plate('nose',[[-1.02,.5],[-.86,.42],[-.6,.55],[-.56,.76],[-.78,.74]],.24,lime);
    plate('screen',[[-.82,.74],[-.6,.75],[-.5,.98],[-.6,.99]],.17,mats.screen || (mats.screen = new THREE.MeshBasicMaterial({color:0x6fb8e8,transparent:true,opacity:.6})));
    plate('tank',[[-.5,.56],[-.34,.72],[-.08,.7],[.12,.48],[-.3,.42]],.25,lime);
    plate('seat',[[.02,.46],[.14,.52],[.42,.5],[.4,.4],[.06,.39]],.2,dark);
    plate('tail',[[.34,.42],[.5,.53],[.96,.76],[.9,.62],[.62,.44],[.42,.36]],.2,lime);
    plate('pillion',[[.52,.555],[.82,.71],[.8,.74],[.5,.6]],.13,dark);
    box(g, .13, .06, .05, glow(0xff2233), 0, .69, .97);
    [-1, 1].forEach(q => {
      box(g, .11, .05, .05, glow(0xeafcff), q * .078, .56, -1.015, 1.15).rotation.z = q * .38;
      rod([q*.1,.03,-.76],[q*.11,.72,-.56],.034,steel); rod([q*.13,.04,.08],[q*.13,.03,.76],.038,dark);
      rod([q*.13,.77,-.56],[q*.31,.74,-.47],.022,dark); rod([q*.22,.755,-.515],[q*.33,.735,-.46],.038,0x0e0e12);
      rod([q*.15,.76,-.72],[q*.34,.86,-.68],.012,dark);
      ball(g, .06, lime, q * .37, .875, -.68, 1.16).scale.set(1.3, .75, .5);
      ball(g, .035, glow(q < 0 ? 0xff2233 : 0x2266ff), q * .15, .66, .86, 1.2);
    });
    plate('fender',[[-1.02,.27],[-.88,.4],[-.66,.41],[-.52,.3],[-.68,.34],[-.86,.34]],.11,deep);
    rod([.17,.02,.1],[.2,.12,.48],.034,steel); rod([.2,.1,.44],[.23,.3,.86],.08,carb); rod([.228,.288,.835],[.236,.33,.92],.058,dark);
  } else if (i === 4) glitchBoard(g, c);
  else if (i === 5) animeBoard(g, c);
  else {
    /* overdrive di MaxSamma con le 2 versioni ridisegnate e ali opzionali */
    const ko = kickObj(opts && opts.kick !== undefined ? opts.kick : undefined);
    const wings = [];
    cyl(g, .68, .76, .11, 0x1b1430, 0, -.12, 0, 1.05, 24);
    tor(g, .7, .028, glow(ko.winged ? 0x63c8ff : ko.col), 0, -.06, 0).rotation.x = Math.PI / 2;
    [-.24, .24].forEach(x => {
      const s = makeSneaker(ko, Math.sign(x), true);
      s.position.set(x, .04, 0);
      s.scale.setScalar(.96);
      g.add(s);
      wings.push(...s.userData.wings);
    });
    if (ko.winged) {
      [-1, 1].forEach(s => wings.push(addShoeWing(g, s * .62, -.03, .12, s, 1.35, ko.trim)));
    }
    g.userData.tick = t => {
      wings.forEach((w, idx) => w.rotation.z = w.userData.baseZ + w.userData.side * Math.sin(t * 10 + idx * .4) * .25);
    };
  }
  return g;
}

/* ---------- skin dei mezzi (indice = personaggio 0..5) ---------- */
function makeRide(i) {
  const g = new THREE.Group(), black = 0x141418, dark = 0x2a2c33, chrome = 0xdfe4ec, white = 0xf6f6f6, red = 0xd8232a;
  const rod = (a, b, r, col) => {
    const A = V(...a), d = V(...b).sub(A), m = cyl(g, r, r, +d.length().toFixed(3), col, 0, 0, 0, 1.15, 8);
    m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  };
  const ws = [];
  const wheel = (x, y, z, r, t, hub) => {
    const w = new THREE.Group(); w.position.set(x, y, z); g.add(w); ws.push(w);
    tor(w, r - t, t, black, 0, 0, 0).rotation.y = Math.PI / 2;
    tor(w, (r - t) * .68, .018, hub, 0, 0, 0).rotation.y = Math.PI / 2;
    for (let k = 0; k < 4; k++) box(w, .035, (r - t) * 1.4, .03, hub, 0, 0, 0).rotation.x = k * Math.PI / 4;
    cyl(w, .06, .06, .16, hub, 0, 0, 0).rotation.z = Math.PI / 2;
  };
  if (i === 0) {
    const paint = 0x23262e, shine = 0xf4f7fb, leather = 0x3a2418;
    [-.78, .8].forEach(z => {
      const w = new THREE.Group(); w.position.set(0, .02, z); g.add(w); ws.push(w);
      tor(w, .23, .125, black, 0, 0, 0).rotation.y = Math.PI / 2;
      cyl(w, .2, .2, .17, chrome, 0, 0, 0, 1.02, 28).rotation.z = Math.PI / 2;
      [-.09, .09].forEach(x => {
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ball(w, .026, dark, x, Math.cos(a) * .13, Math.sin(a) * .13, 1); }
        ball(w, .06, shine, x, 0, 0, 1.1);
      });
    });
    const fender = (z, arc, turn) => {
      const m = add(g, geo('fb' + arc + turn, () => {
        const e = new THREE.TorusGeometry(.405, .05, 10, 28, arc);
        e.rotateZ(Math.PI / 2 - arc / 2 + turn); e.scale(1, 1, 2.8); return e;
      }), paint, 0, .02, z, 1.04);
      m.rotation.y = -Math.PI / 2;
    };
    fender(-.78, 1.7, 0); fender(.8, 2.2, .35);
    [-.17, .17].forEach(x => {
      rod([x,.02,-.78],[x,.42,-.64],.045,chrome); rod([x,.42,-.64],[x,.8,-.52],.07,shine);
      rod([x,.3,.2],[x,.02,.8],.045,black); rod([x*.6,.62,-.46],[x*.6,.1,-.34],.035,black);
    });
    ball(g, .17, chrome, 0, .64, -.66, 1.08).scale.set(1, 1, .95);
    tor(g, .13, .028, shine, 0, .64, -.8);
    cyl(g, .11, .11, .03, glow(0xfff6d0), 0, .64, -.81).rotation.x = Math.PI / 2;
    [-.25, .25].forEach(x => { ball(g, .075, chrome, x, .54, -.66, 1.1); ball(g, .045, glow(0xffa31a), x, .54, -.73, 1); });
    box(g, .3, .2, .46, black, 0, .03, -.04, 1.08);
    [-1, 1].forEach(q => {
      const c = new THREE.Group(); c.position.set(0, .13, -.04 + q * .11); c.rotation.x = q * .42; g.add(c);
      cyl(c, .085, .085, .27, dark, 0, .11, 0, 1.1);
      [0, 1, 2, 3, 4].forEach(k => cyl(c, .125, .125, .018, chrome, 0, .03 + k * .045, 0, 1.05));
      ball(c, .09, shine, 0, .26, 0, 1.1).scale.set(1.2, .6, 1);
    });
    [-.17, .17].forEach(x => {
      cyl(g, .13, .13, .07, shine, x, .19, -.04, 1.1).rotation.z = Math.PI / 2;
      cyl(g, .05, .05, .09, black, x, .19, -.04).rotation.z = Math.PI / 2;
      cyl(g, .11, .11, .06, chrome, x, .02, .17, 1.1).rotation.z = Math.PI / 2;
    });
    [-.09, .09].forEach(x => ball(g, .19, paint, x, .5, -.2, 1.06).scale.set(.85, .72, 1.65));
    box(g, .07, .035, .4, chrome, 0, .63, -.18, 1.1);
    cyl(g, .065, .065, .04, shine, 0, .66, -.28, 1.15);
    cyl(g, .045, .045, .01, black, 0, .685, -.28);
    box(g, .32, .1, .36, leather, 0, .39, .2, 1.08);
    ball(g, .17, leather, 0, .4, .37, 1.07).scale.set(1.05, .6, 1);
    box(g, .22, .08, .22, leather, 0, .48, .62, 1.1);
    box(g, .16, .07, .05, glow(0xff2233), 0, .37, 1.19);
    [-1, 1].forEach(q => {
      rod([q*.08,.76,-.52],[q*.14,.9,-.5],.03,shine); rod([q*.14,.9,-.5],[q*.3,.84,-.47],.028,shine);
      rod([q*.3,.84,-.47],[q*.46,.83,-.42],.042,black); rod([q*.34,.85,-.48],[q*.4,.99,-.52],.012,chrome);
      ball(g, .052, shine, q * .4, 1, -.52, 1.15);
    });
    rod([-.14,.9,-.5],[.14,.9,-.5],.028,shine);
    [[.19,.06],[.02,-.08]].forEach(([y, end]) => {
      rod([.2,y+.06,-.2],[.27,y,.2],.038,chrome);
      rod([.27,y,.15],[.3,end+.06,1.12],.07,shine);
      rod([.3,end+.06,1.11],[.302,end+.062,1.18],.05,black);
    });
  } else if (i === 1 || i === 3) {
    const sport = i === 3, main = sport ? 0xff6a13 : 0x8e959f;
    [-.74, .74].forEach(z => wheel(0, .02, z, .35, sport ? .065 : .08, sport ? 0xff6a13 : red));
    box(g, .24, .28, .44, dark, 0, .1, -.04, 1.08);
    [-.13, .13].forEach(x => { rod([x,.02,-.74],[x,.8,-.5],.038,dark); rod([x,.22,.2],[x,.02,.74],.04,dark); rod([x,.56,-.45],[x,.3,.3],.025,red); });
    ball(g, .2, main, 0, .48, -.16, 1.07).scale.set(.95, .75, 1.55);
    box(g, .07, .02, .42, white, 0, .63, -.16);
    box(g, .22, .09, .46, black, 0, .43, .3, 1.08);
    box(g, .18, .1, .34, sport ? 0x14286b : white, 0, .54, .68, 1.1).rotation.x = .3;
    box(g, .12, .06, .04, glow(0xff2233), 0, .59, .86);
    ball(g, .12, dark, 0, .62, -.7, 1.1); ball(g, .08, glow(0xfff6d0), 0, .62, -.8, 1);
    rod([-.38,.82,-.5],[.38,.82,-.5],.025,dark);
    [-.36, .36].forEach(x => rod([x*.85,.82,-.5],[x*1.15,.82,-.5],.04,black));
    rod([.2,.16,-.1],[.24,.16,.5],.035,chrome); rod([.24,.16,.45],[.24,.2,.95],.075,dark);
    [-1, 1].forEach(q => (sport ? [0xff6a13,white,red,0x14286b] : [white,red,0x8e959f]).forEach((c, k) => {
      box(g, .03, .085, sport ? .8 - k * .08 : .46, c, q * (.19 - k * .004), .48 - k * .085, sport ? -.28 + k * .05 : -.2, 1.08).rotation.x = .18;
    }));
    if (sport) {
      ball(g, .19, 0xff6a13, 0, .63, -.66, 1.08).scale.set(1.05, .9, .9);
      box(g, .2, .17, .02, 0x9fd8ff, 0, .82, -.66, 1.1).rotation.x = .55;
    }
  } else if (i === 2 || i === 5) {
    const ev = i === 2, paint = ev ? 0xe9edf2 : 0x1f6fe0, w = ev ? 1.16 : .98, l = ev ? 2.05 : 1.6, h = l / 2;
    box(g, w, .14, l, paint, 0, 0, 0, 1.05);
    [-1, 1].forEach(q => {
      box(g, .09, .3, l * .62, paint, q * (w / 2 - .05), .2, .1, 1.07);
      [-h * .66, h * .66].forEach(z => wheel(q * (w / 2 + .04), -.12, z, .22, .075, chrome));
      rod([q*(w/2-.08),.3,-h*.45],[q*(w/2-.14),.85,-h*.3],.028,dark);
      box(g, .2, .09, .04, glow(0xfff6d0), q * w * .3, .14, -h - .01);
      box(g, .2, .08, .04, glow(0xff2233), q * w * .3, .14, h + .01);
      box(g, .13, .09, .07, paint, q * (w / 2 + .1), .46, -h * .4, 1.1);
    });
    box(g, w - .04, .24, l * .24, paint, 0, .16, -h * .74, 1.06);
    box(g, w - .04, .3, l * .14, paint, 0, .19, h * .84, 1.06);
    rod([-w/2+.14,.85,-h*.3],[w/2-.14,.85,-h*.3],.028,dark);
    box(g, .46, .56, .12, ev ? 0xb98a5a : dark, 0, .42, h * .58, 1.07);
    if (ev) {
      box(g, .42, .24, .03, dark, 0, .46, -h * .5, 1.1);
      box(g, .37, .19, .02, glow(0x22e8ff), 0, .46, -h * .5 + .02);
      box(g, w * .8, .03, .05, glow(0x22e8ff), 0, .24, -h - .02);
      box(g, w * .7, .04, .42, 0x14286b, 0, .36, h * .8, 1.05);
      cyl(g, .05, .04, .15, red, w * .3, .42, -h * .42, 1.15);
      rod([w*.3,.48,-h*.42],[w*.33,.62,-h*.4],.008,white);
      [-1, 1].forEach(q => box(g, .02, .03, l * .6, glow(0x2bff77), q * (w / 2 + .005), .06, 0));
    } else {
      box(g, .4, .1, .02, white, 0, .14, h + .03);
      box(g, .34, .06, .03, dark, 0, .16, -h - .02);
    }
  } else {
    cyl(g, .72, .5, .09, white, 0, -.02, 0, 1.04, 40);
    [[.67,0x1f5fa8],[.56,0x2e8b57]].forEach(([r, c]) => tor(g, r, .022, c, 0, .035, 0).rotation.x = Math.PI / 2);
    ball(g, .46, 0xf0d089, 0, .02, 0, 1.04).scale.set(1, .34, 1);
    ball(g, .15, white, 0, .16, 0, 1.05).scale.set(1, .3, 1);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      rod([Math.cos(a)*.13,.2,Math.sin(a)*.13],[Math.cos(a)*.43,.08,Math.sin(a)*.43],.018,0x8a4a22);
      const b = a + Math.PI / 8;
      ball(g, .04, 0xd9a066, Math.cos(b) * .47, .07, Math.sin(b) * .47, 1.15).scale.set(.7, .5, 1.3);
    }
  }
  g.userData.tick = t => ws.forEach(o => o.rotation.x = -t * 12);
  return g;
}

Object.assign(NR, {
  LANES, CH, MAPS, SKINS, PRICE, RIDE, KICKS, KPRICE, DECK, ICON, UP, UPCOST, MIS,
  hasChar, hasSkin, hasKick, kickIdx, kickObj, kickOf, boot, rideOf, skinOf, lookOf,
  grad, mats, geos, texts, texC, inkMat, mat, glow, geo, add, box, ball, cyl, tor, obox, sign, rnd, tex, bake,
  V, HR, UA, FA, shell, hairline, surf, tube, curls, seg, jawed, camo, fabric, art,
  makeSneaker, makeShoePair, makeHero, drape, makeJetpack, applyArms, animate, makeBoard, makeRide
});
})();
