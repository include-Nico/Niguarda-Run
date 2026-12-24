(() => {
'use strict';
const $ = id => document.getElementById(id);

if (!window.THREE || !window.NR || !window.NR.WORLD) {
  const err = $('err');
  if (err) err.textContent = 'Errore nel caricamento di Three.js o dei moduli del gioco.';
  return;
}

const NR = window.NR;
const {
  LANES, CH, MAPS, SKINS, PRICE, RIDE, KICKS, KPRICE, ICON, UP, UPCOST, MIS, WORLD,
  hasChar, hasSkin, hasKick, kickIdx, kickObj, rideOf, skinOf, lookOf,
  mat, glow, add, ball, cyl,
  makeHero, makeJetpack, animate, makeBoard, makeRide, makeShoePair,
  makeSkyBackdrop, makeHorizon, makeTrackSegment,
  makeBuilding, makeSideProp, makeTunnel,
  makeTrain, makeRamp, makeLowBarrier, makeHighBarrier,
  makeCoin, makePickup, makeChaser, animateChaser,
  makeAmbientParticle, makeWorldTheme
} = NR;

/* ---------- riferimenti DOM ---------- */
const el = {
  game: $('game'), err: $('err'),
  menu: $('menu'), info: $('info'), play: $('play'),
  openLocker: $('openLocker'), openShop: $('openShop'),
  openMissions: $('openMissions'), openSettings: $('openSettings'),
  tour: $('tour'), mute: $('mute'), mapB: $('mapB'), gift: $('gift'),
  intro: $('intro'), icast: $('icast'),
  first: $('first'), cast: $('cast'), fabout: $('fabout'), fskins: $('fskins'), fok: $('fok'),
  store: $('store'), storeX: $('storeX'), storeT: $('storeT'), wallet: $('wallet'), list: $('list'),
  hud: $('hud'), fx: $('fx'), score: $('score'), coins: $('coins'), status: $('status'),
  pauseBtn: $('pauseBtn'), boardBtn: $('boardBtn'), boardIco: $('boardIco'),
  boardLbl: $('boardLbl'), boardN: $('boardN'),
  superBtn: $('super'), superLbl: $('superLbl'),
  hint: $('hint'), hold: $('hold'), toast: $('toast'), say: $('say'),
  chance: $('chance'), left: $('left'), pay: $('pay'), nopay: $('nopay'),
  pv: $('pv'), pvT: $('pvT'), pvX: $('pvX'), pvBuy: $('pvBuy'),
  pause: $('pause'), pmis: $('pmis'), resume: $('resume'), quit: $('quit'),
  over: $('over'), result: $('result'), again: $('again'), back: $('back')
};

/* ---------- salvataggio e migrazione vecchie scarpe ---------- */
const SAVE_KEY = 'niguarda_run_save_v1';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function makeMission(exclude = []) {
  const keys = Object.keys(MIS).filter(k => !exclude.includes(k));
  const pool = keys.length ? keys : Object.keys(MIS);
  const k = pool[Math.floor(Math.random() * pool.length)];
  const base = MIS[k][1];
  const scale = [1, 1.35, 1.75][Math.floor(Math.random() * 3)];
  const goal = Math.max(2, Math.round(base * scale));
  const rew = Math.round((k === 'coins' ? 60 : k === 'super' ? 75 : 55) * scale);
  return {k, goal, p: 0, rew};
}

function defaultSave() {
  return {
    coins: 120,
    boards: 3,
    best: 0,
    starter: null,
    char: 0,
    map: 6,
    tour: false,
    mute: false,
    sfx: true,
    music: true,
    vib: true,
    own: {},
    skin: {},
    chars: {},
    ride: {},
    useRide: {},
    kick: 0,
    up: {magnet: 0, x2: 0, boots: 0, jet: 0, charge: 0},
    bestBy: {},
    top: [],
    mis: [makeMission(), makeMission(['coins']), makeMission(['coins', 'jump'])],
    giftDay: '',
    giftStreak: 0,
    introSeen: false,
    hintSeen: false
  };
}

function normalizeSave(raw) {
  const base = defaultSave();
  const s = Object.assign(base, raw && typeof raw === 'object' ? raw : {});
  s.coins = Math.max(0, Math.floor(Number(s.coins) || 0));
  s.boards = Math.max(0, Math.floor(Number(s.boards) || 0));
  s.best = Math.max(0, Math.floor(Number(s.best) || 0));
  s.own = s.own && typeof s.own === 'object' ? s.own : {};
  s.skin = s.skin && typeof s.skin === 'object' ? s.skin : {};
  s.chars = s.chars && typeof s.chars === 'object' ? s.chars : {};
  s.ride = s.ride && typeof s.ride === 'object' ? s.ride : {};
  s.useRide = s.useRide && typeof s.useRide === 'object' ? s.useRide : {};
  s.bestBy = s.bestBy && typeof s.bestBy === 'object' ? s.bestBy : {};
  s.top = Array.isArray(s.top) ? s.top.slice(0, 5) : [];
  s.up = Object.assign({magnet: 0, x2: 0, boots: 0, jet: 0, charge: 0}, s.up || {});
  UP.forEach(([k]) => { s.up[k] = clamp(Math.floor(Number(s.up[k]) || 0), 0, UPCOST.length); });

  /* Migrazione automatica delle vecchie scarpe di MaxSamma (ora 2 versioni: 0 e 1) */
  let migratedOldKick = false;
  Object.keys(s.own).forEach(k => {
    const m = /^sh(\d+)$/.exec(k);
    if (m && Number(m[1]) >= 2) {
      migratedOldKick = true;
      delete s.own[k];
    }
  });
  if (migratedOldKick) s.own.sh1 = 1;
  const oldKick = Number(s.kick) || 0;
  if (oldKick >= 2) s.kick = s.own.sh1 ? 1 : 0;
  else s.kick = clamp(oldKick, 0, KICKS.length - 1);
  if (s.kick === 1 && !s.own.sh1) s.kick = 0;

  s.map = clamp(Math.floor(Number(s.map) || 0), 0, MAPS.length - 1);
  s.char = clamp(Math.floor(Number(s.char) || 0), 0, CH.length - 1);
  if (!Array.isArray(s.mis) || s.mis.length < 3) {
    s.mis = [];
    while (s.mis.length < 3) s.mis.push(makeMission(s.mis.map(x => x.k)));
  }
  s.mis = s.mis.slice(0, 3).map(m => {
    if (!m || !MIS[m.k]) return makeMission();
    return {k: m.k, goal: Math.max(1, Number(m.goal) || MIS[m.k][1]), p: Math.max(0, Number(m.p) || 0), rew: Math.max(10, Number(m.rew) || 60)};
  });
  return s;
}

function loadSave() {
  try {
    const txt = localStorage.getItem(SAVE_KEY);
    return normalizeSave(txt ? JSON.parse(txt) : null);
  } catch (e) {
    return defaultSave();
  }
}

let save = NR.save = loadSave();
NR.preview = null;

function persist() {
  NR.save = save;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
}

function ensureValidChar() {
  if (save.starter === null || save.starter === undefined) return;
  if (!hasChar(save.char)) {
    const ok = CH.findIndex((_, i) => hasChar(i));
    save.char = ok >= 0 ? ok : save.starter;
  }
}

function vibrate(ms) {
  if (save.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {}
}

function usingRide(ci) {
  return !!(RIDE[ci] && rideOf(ci) && save.useRide[ci]);
}

function makeHeroWith(i, skinIdx, kickOverride) {
  const prevP = NR.preview;
  NR.preview = skinIdx;
  const look = lookOf(i);
  NR.preview = prevP;
  if (i === 6 && kickOverride !== undefined) {
    const ko = kickObj(kickOverride);
    Object.assign(look, {
      shoe: ko.col,
      kickStyle: kickOverride,
      kickTrim: ko.trim,
      kickAccent: ko.accent,
      wings: !!ko.winged
    });
  }
  return makeHero(look);
}

/* offset veicoli/tavole rispetto al terreno (coerenti con le geometrie in models.js) */
const BOARD_POSE = [
  {by: .34, hy: 0, mode: 'moto'},
  {by: .25, hy: .29, mode: 'ride'},
  {by: .88, hy: .26, mode: 'moto'},
  {by: .34, hy: 0, mode: 'moto'},
  {by: .26, hy: .34, mode: 'ride'},
  {by: .32, hy: .39, mode: 'ride'},
  {by: .18, hy: .12, mode: 'run'}
];
const RIDE_POSE = [
  {by: .34, hy: -.02, mode: 'moto'},
  {by: .34, hy: 0, mode: 'moto'},
  {by: .34, hy: 0, mode: 'moto'},
  {by: .34, hy: 0, mode: 'moto'},
  {by: .25, hy: .38, mode: 'ride'},
  {by: .34, hy: -.02, mode: 'moto'}
];

/* ---------- sintetizzatore audio Web Audio ---------- */
let audioCtx = null, musicTimer = null, musicStep = 0;
function unlockAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
}
function tone(freq, dur, type = 'triangle', vol = .08, endFreq = null, delay = 0) {
  if (!audioCtx || save.mute || !save.sfx) return;
  const now = audioCtx.currentTime + delay;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) o.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(now); o.stop(now + dur + 0.02);
}
const sfx = {
  click: () => tone(520, .06, 'sine', .05, 680),
  buy: () => { tone(587, .09, 'triangle', .08, 587); tone(880, .18, 'triangle', .09, 1046, .08); },
  nope: () => tone(190, .16, 'sawtooth', .06, 120),
  swipe: () => tone(310, .07, 'sine', .05, 520),
  jump: () => tone(240, .16, 'triangle', .07, 560),
  slide: () => tone(290, .18, 'sawtooth', .04, 110),
  coin: combo => tone(780 + Math.min(combo, 12) * 45, .09, 'sine', .06, 1160 + Math.min(combo, 12) * 45),
  pickup: () => { tone(523, .1, 'triangle', .08); tone(659, .1, 'triangle', .08, null, .07); tone(988, .18, 'triangle', .09, null, .14); },
  board: () => { tone(220, .12, 'square', .05, 440); tone(440, .18, 'triangle', .07, 660, .07); },
  super: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, .2, 'sawtooth', .065, f * 1.03, i * .06)); },
  miss: () => tone(620, .1, 'triangle', .06, 930),
  bump: () => tone(140, .18, 'sawtooth', .09, 65),
  crash: () => { tone(120, .35, 'sawtooth', .12, 36); tone(85, .3, 'square', .07, 30, .04); },
  gift: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .16, 'triangle', .08, null, i * .07)); }
};

function startMusic() {
  stopMusic();
  if (!audioCtx || save.mute || !save.music || state !== 'play') return;
  const m = MAPS[activeMap];
  const beatMs = Math.round(60000 / m.bpm / 2);
  const scale = [1, 1.189, 1.335, 1.498, 1.782, 2];
  musicTimer = setInterval(() => {
    if (!audioCtx || save.mute || !save.music || state !== 'play') return;
    const now = audioCtx.currentTime;
    const slow = activeSuper && activeSuper.id === 0;
    const root = m.root * (slow ? .75 : 1);
    const step = musicStep++ % 8;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = step % 2 === 0 ? 'triangle' : 'square';
    o.frequency.setValueAtTime(step % 4 === 0 ? root : root * scale[(step + activeMap) % scale.length] * (step % 2 ? 2 : 1), now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(step % 2 === 0 ? .035 : .016, now + .01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + beatMs / 1000 * .85);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(now); o.stop(now + beatMs / 1000);
  }, beatMs);
}
function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

/* ---------- setup Three.js principale ---------- */
let renderer, scene, camera, ambLight, sunLight, hemiLight;
let skyDome = null, horizon = null, worldGroup, propsGroup, entGroup, playerWrap, chaserObj;
let activeMap = save.map;

function initRenderer() {
  renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  el.game.insertBefore(renderer.domElement, el.game.firstChild);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.25, 260);
  camera.position.set(0, 4.4, 8.2);
  camera.lookAt(0, 1.5, -10);

  ambLight = new THREE.AmbientLight(0xffffff, .75);
  hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b3556, .35);
  sunLight = new THREE.DirectionalLight(0xfff8e6, .95);
  sunLight.position.set(8, 18, 14);
  scene.add(ambLight, hemiLight, sunLight);

  worldGroup = new THREE.Group();
  propsGroup = new THREE.Group();
  entGroup = new THREE.Group();
  playerWrap = new THREE.Group();
  scene.add(worldGroup, propsGroup, entGroup, playerWrap);

  chaserObj = makeChaser();
  chaserObj.root.visible = false;
  scene.add(chaserObj.root);

  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

/* ---------- snapshot 3D reali (offscreen WebGLRenderTarget) ---------- */
const snapCache = new Map();
const snapScene = new THREE.Scene();
const snapCam = new THREE.PerspectiveCamera(32, 1, .1, 50);
const snapWrap = new THREE.Group();
let snapRT = null;

{
  snapScene.add(new THREE.AmbientLight(0xffffff, .82));
  const k = new THREE.DirectionalLight(0xfff9ec, .95);
  k.position.set(5, 8, 9);
  const f = new THREE.DirectionalLight(0xbcd8ff, .38);
  f.position.set(-6, 3, -4);
  snapScene.add(k, f, snapWrap);
}

function renderSnapshot(obj, opts = {}) {
  const size = opts.size || 256;
  if (!snapRT) {
    snapRT = new THREE.WebGLRenderTarget(size, size, {
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat
    });
  }
  while (snapWrap.children.length) snapWrap.remove(snapWrap.children[0]);
  snapWrap.add(obj);
  obj.rotation.set(opts.rx || 0, opts.ry !== undefined ? opts.ry : Math.PI, opts.rz || 0);
  obj.position.set(0, 0, 0);
  obj.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(obj);
  const center = new THREE.Vector3(), bSize = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(bSize);
  obj.position.sub(center);
  obj.updateMatrixWorld(true);

  const maxDim = Math.max(bSize.x, bSize.y, bSize.z, .45);
  const fov = snapCam.fov * Math.PI / 180;
  const dist = (maxDim / 2) / Math.tan(fov / 2) * (opts.pad || 1.24);
  const elev = opts.elev !== undefined ? opts.elev : .12;
  snapCam.position.set(0, dist * elev, dist);
  snapCam.lookAt(0, opts.lookY || 0, 0);

  const prevRT = renderer.getRenderTarget();
  const prevCol = renderer.getClearColor(new THREE.Color());
  const prevA = renderer.getClearAlpha();

  renderer.setRenderTarget(snapRT);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(snapScene, snapCam);

  const px = new Uint8Array(size * size * 4);
  renderer.readRenderTargetPixels(snapRT, 0, 0, size, size, px);
  renderer.setRenderTarget(prevRT);
  renderer.setClearColor(prevCol, prevA);
  snapWrap.remove(obj);

  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const id = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const sOff = (size - 1 - y) * size * 4;
    id.data.set(px.subarray(sOff, sOff + size * 4), y * size * 4);
  }
  ctx.putImageData(id, 0, 0);
  return c.toDataURL('image/png');
}

function getCharSnap(i, skinIdx, kickOverride) {
  const k = i === 6 ? (kickOverride !== undefined ? kickOverride : kickIdx()) : 0;
  const key = `ch_${i}_${skinIdx}_${k}`;
  if (snapCache.has(key)) return snapCache.get(key);
  const h = makeHeroWith(i, skinIdx, k);
  animate(h, .2, 'idle', 1);
  const url = renderSnapshot(h.root, {ry: Math.PI + .24, elev: .08, pad: 1.18});
  snapCache.set(key, url);
  return url;
}

function getBoardSnap(i, kickOverride) {
  const k = i === 6 ? (kickOverride !== undefined ? kickOverride : kickIdx()) : 0;
  const key = `bd_${i}_${k}`;
  if (snapCache.has(key)) return snapCache.get(key);
  const obj = makeBoard(i, i === 6 ? {kick: k} : undefined);
  const url = renderSnapshot(obj, {ry: Math.PI + .72, elev: .36, pad: 1.28});
  snapCache.set(key, url);
  return url;
}

function getRideSnap(i) {
  const key = `rd_${i}`;
  if (snapCache.has(key)) return snapCache.get(key);
  const obj = makeRide(i);
  const url = renderSnapshot(obj, {ry: Math.PI + .72, elev: .36, pad: 1.28});
  snapCache.set(key, url);
  return url;
}

function getKickSnap(k) {
  const key = `kk_${k}`;
  if (snapCache.has(key)) return snapCache.get(key);
  const obj = makeShoePair(k);
  const url = renderSnapshot(obj, {ry: Math.PI + .48, elev: .3, pad: 1.26});
  snapCache.set(key, url);
  return url;
}

function getActiveVehicleSnap(ci) {
  return usingRide(ci) ? getRideSnap(ci) : getBoardSnap(ci);
}

/* ---------- scene anteprima 3D ruotabile (#pv) ---------- */
const pvScene = new THREE.Scene();
const pvCam = new THREE.PerspectiveCamera(36, 1, .1, 60);
const pvPivot = new THREE.Group();
let pvCurrent = null, pvYaw = Math.PI + .35, pvPitch = .16, pvDist = 4.6, pvBackMode = 'store', pvBuyFn = null;
let pvDrag = {active: false, x: 0, y: 0};

{
  pvScene.add(new THREE.AmbientLight(0xffffff, .8));
  const dl = new THREE.DirectionalLight(0xfff6e0, .95);
  dl.position.set(6, 10, 8);
  const fl = new THREE.DirectionalLight(0x88ccff, .4);
  fl.position.set(-6, 3, -5);
  pvScene.add(dl, fl);
  /* Pedana studio */
  const pad = cyl(pvScene, 1.5, 1.75, .22, 0x2f2358, 0, -.12, 0, 1.04, 32);
  pad.position.y = -1.25;
  pvScene.add(pvPivot);
}

function openPreview(opts) {
  /* opts: {title, build, btnText, btnDisabled, bg, dist, onBuy, back} */
  state = 'preview';
  pvBackMode = opts.back || 'store';
  pvBuyFn = opts.onBuy || null;
  pvYaw = opts.ry !== undefined ? opts.ry : Math.PI + .38;
  pvPitch = opts.pitch !== undefined ? opts.pitch : .15;
  pvDist = opts.dist || 4.8;
  pvScene.background = new THREE.Color(opts.bg || 0x2b1e54);

  while (pvPivot.children.length) pvPivot.remove(pvPivot.children[0]);
  pvCurrent = opts.build();
  const root = pvCurrent.root || pvCurrent;
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const center = new THREE.Vector3(), sz = new THREE.Vector3();
  box.getCenter(center); box.getSize(sz);
  root.position.sub(center);
  pvPivot.add(root);
  pvDist = Math.max(2.9, Math.max(sz.x, sz.y, sz.z) * 2.15);

  el.pvT.textContent = opts.title;
  el.pvBuy.textContent = opts.btnText || 'Chiudi';
  el.pvBuy.disabled = !!opts.btnDisabled;
  el.store.hidden = true;
  el.menu.hidden = true;
  el.pv.hidden = false;
}

el.pvX.addEventListener('click', () => {
  sfx.click();
  el.pv.hidden = true;
  pvCurrent = null;
  if (pvBackMode === 'store') {
    state = 'store';
    el.store.hidden = false;
    renderStore();
  } else {
    showMenu();
  }
});

el.pvBuy.addEventListener('click', () => {
  if (pvBuyFn) pvBuyFn();
});

el.pv.addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return;
  pvDrag.active = true;
  pvDrag.x = e.clientX;
  pvDrag.y = e.clientY;
});
window.addEventListener('pointermove', e => {
  if (!pvDrag.active || state !== 'preview') return;
  pvYaw += (e.clientX - pvDrag.x) * .012;
  pvPitch = clamp(pvPitch + (e.clientY - pvDrag.y) * .008, -.28, .78);
  pvDrag.x = e.clientX;
  pvDrag.y = e.clientY;
});
window.addEventListener('pointerup', () => { pvDrag.active = false; });

/* ---------- stato giocatore, mondo ed entità ---------- */
let state = 'boot'; // boot | intro | first | menu | store | preview | play | pause | chance | over
let playerHero = null, playerBoard = null, playerJet = null;
let menuVehicle = null;
let runTime = 0, menuTime = 0;

let segments = [], props = [], entities = [], ambientP = [];
let spawnDist = 0, nextPatternAt = 16, segCursor = 0, segCount = 0;
let buildSeed = 1, lastTunnelAt = -10;
let nextMapAt = 450;

const p = {
  lane: 1, prevLane: 1, x: 0, y: 0, vy: 0,
  onGround: true, slideT: 0, jumpBuf: 0,
  boardT: 0, invT: 0, magnetT: 0, x2T: 0, bootsT: 0, jetT: 0,
  shield: 0, superCharge: 0,
  dist: 0, score: 0, runCoins: 0, speed: 15,
  coinCombo: 0, coinComboT: 0,
  chaserDist: 9, chaserWarnT: 0, stumbleT: 0,
  revives: 0, usedBoard: false,
  gest: null, nextGest: 3.5, sayT: 0, nextSay: 9,
  toastT: 0, laneSwapT: 1, hitBallT: 0,
  curMis: {coins: 0, jump: 0, slide: 0, super: 0, miss: 0}
};
let activeSuper = null; // {id, t, dur}
let chanceTimer = 5, lastChanceTick = 0;
let particles3D = [];

/* ---------- costruzione mappa e streaming infinito ---------- */
function clearGroup(g) { while (g.children.length) g.remove(g.children[0]); }

function applyMapTheme(mi) {
  activeMap = mi;
  const th = makeWorldTheme(mi);
  scene.background = new THREE.Color(th.fogColor);
  scene.fog = new THREE.Fog(th.fogColor, th.fogNear, th.fogFar);
  ambLight.color.setHex(th.ambientCol);
  ambLight.intensity = th.ambientInt;
  sunLight.color.setHex(th.sunCol);
  sunLight.intensity = th.sunInt;

  if (skyDome) scene.remove(skyDome);
  skyDome = makeSkyBackdrop(mi);
  scene.add(skyDome);

  if (horizon) scene.remove(horizon);
  horizon = makeHorizon(mi);
  scene.add(horizon);

  clearGroup(worldGroup);
  clearGroup(propsGroup);
  segments = [];
  props = [];
  segCursor = 24;
  segCount = 0;
  for (let i = 0; i < 6; i++) addNextSegment();
  rebuildAmbientParticles(mi);
}

function addNextSegment() {
  const L = WORLD.SEG_LEN;
  const segZ = segCursor - L / 2;
  const seg = makeTrackSegment(activeMap, L);
  seg.position.z = segZ;
  worldGroup.add(seg);
  segments.push({obj: seg, len: L});

  /* Edifici e prop ai lati */
  [-1, 1].forEach(side => {
    for (let k = 0; k < 2; k++) {
      const bz = segZ - L / 4 + k * (L / 2);
      const b = makeBuilding(activeMap, side, buildSeed++);
      b.position.set(side * (WORLD.TRACK_W / 2 + 6.9 + (k % 2) * .6), .16, bz);
      propsGroup.add(b);
      props.push(b);

      const pr = makeSideProp(activeMap, side, buildSeed);
      pr.position.set(0, .16, bz + (k ? -4 : 4));
      propsGroup.add(pr);
      props.push(pr);
    }
  });

  /* Tunnel periodico durante la corsa */
  if (state === 'play' && segCount > 2 && segCount - lastTunnelAt >= 7 && Math.random() < .42) {
    lastTunnelAt = segCount;
    const t = makeTunnel(activeMap, 22);
    t.position.z = segZ;
    propsGroup.add(t);
    props.push(t);
  }

  segCursor -= L;
  segCount++;
}

function rebuildAmbientParticles(mi) {
  ambientP.forEach(a => scene.remove(a.m));
  ambientP = [];
  const count = mi === 5 || mi === 0 ? 22 : 14;
  for (let i = 0; i < count; i++) {
    const m = makeAmbientParticle(mi);
    m.position.set((Math.random() - .5) * 20, 1 + Math.random() * 8, -Math.random() * 85);
    scene.add(m);
    ambientP.push({m, vy: .3 + Math.random() * .9, vx: (Math.random() - .5) * .6, sp: 1 + Math.random() * .6});
  }
}

function clearEntities() {
  clearGroup(entGroup);
  entities = [];
  particles3D.forEach(x => scene.remove(x.m));
  particles3D = [];
}

function buildPlayerRig(ci) {
  clearGroup(playerWrap);
  menuVehicle = null;
  playerBoard = null;
  playerJet = null;
  playerHero = makeHeroWith(ci, skinOf(ci), ci === 6 ? kickIdx() : undefined);
  playerWrap.add(playerHero.root);
  playerJet = makeJetpack(playerHero.back);
  playerJet.g.visible = false;
  playerHero.torso.add(playerJet.g);
  animate(playerHero, 0, 'idle', 1);
}

function equipRunBoard() {
  if (playerBoard) { playerWrap.remove(playerBoard.obj); playerBoard = null; }
  const ci = save.char;
  const isRide = usingRide(ci);
  const obj = isRide ? makeRide(ci) : makeBoard(ci, ci === 6 ? {kick: kickIdx()} : undefined);
  const pose = isRide ? RIDE_POSE[ci] : BOARD_POSE[ci];
  obj.position.y = pose.by;
  playerWrap.add(obj);
  playerBoard = {obj, pose, isRide};
}

function removeRunBoard() {
  if (playerBoard) { playerWrap.remove(playerBoard.obj); playerBoard = null; }
  if (playerHero) playerHero.root.position.y = 0;
}

/* ---------- spawning ostacoli, rampe, treni, monete e power-up ---------- */
function addEnt(kind, lane, z, obj, extra = {}) {
  obj.position.set(LANES[lane], extra.y || 0, z);
  entGroup.add(obj);
  const e = Object.assign({kind, lane, x: LANES[lane], z, obj, dead: false, passed: false}, extra);
  entities.push(e);
  return e;
}

function spawnCoinLine(lane, zStart, count, step = 2.6, y = .95, arc = false) {
  for (let i = 0; i < count; i++) {
    const cy = arc ? y + Math.sin(i / Math.max(1, count - 1) * Math.PI) * 1.65 : y;
    const c = makeCoin();
    addEnt('coin', lane, zStart - i * step, c, {y: cy});
  }
}

function spawnPickupAt(lane, z, y = 1.25) {
  const pool = ['magnet', 'x2', 'boots', 'jet', 'board'];
  const type = pool[Math.floor(Math.random() * pool.length)];
  const pk = makePickup(type);
  addEnt('pickup', lane, z, pk, {type, y});
}

function spawnPattern(zBase) {
  const diff = clamp(p.dist / 900, 0, 1);
  const roll = Math.random();
  const pickLane = () => Math.floor(Math.random() * 3);
  const shuffle = [0, 1, 2].sort(() => Math.random() - .5);

  if (roll < .22) {
    /* Ostacoli bassi + salto monete ad arco */
    const blocked = Math.random() < .45 + diff * .3 ? 2 : 1;
    for (let i = 0; i < blocked; i++) {
      addEnt('low', shuffle[i], zBase, makeLowBarrier(activeMap));
    }
    spawnCoinLine(shuffle[0], zBase + 3.2, 5, 2.1, 1.0, true);
    if (Math.random() < .25) spawnPickupAt(shuffle[2], zBase - 4, 1.15);
    return 18;
  }
  if (roll < .4) {
    /* Ostacoli alti (scivola sotto) */
    const blocked = Math.random() < .4 + diff * .3 ? 2 : 1;
    for (let i = 0; i < blocked; i++) {
      addEnt('high', shuffle[i], zBase, makeHighBarrier(activeMap));
    }
    spawnCoinLine(shuffle[0], zBase + 3.4, 5, 2.0, .65, false);
    if (Math.random() < .35) spawnCoinLine(shuffle[2], zBase + 2.0, 4, 2.4, .95, false);
    return 18;
  }
  if (roll < .64) {
    /* Tram / treno fermo con rampa davanti per salire sul tetto */
    const rLane = shuffle[0];
    const tLen = WORLD.TRAIN_LEN;
    addEnt('ramp', rLane, zBase + WORLD.RAMP_LEN / 2, makeRamp(activeMap));
    addEnt('train', rLane, zBase - tLen / 2, makeTrain(activeMap, {len: tLen, moving: false}), {len: tLen, moving: false});
    spawnCoinLine(rLane, zBase - 1.2, 5, 2.1, WORLD.TRAIN_H + .95, false);

    /* Un secondo treno in un'altra corsia (lascia sempre almeno 1 corsia libera!) */
    if (Math.random() < .55 + diff * .25) {
      addEnt('train', shuffle[1], zBase - tLen / 2 - 2, makeTrain(activeMap, {len: tLen, moving: false}), {len: tLen, moving: false});
    }
    if (Math.random() < .35) spawnPickupAt(rLane, zBase - tLen + 1.5, WORLD.TRAIN_H + 1.2);
    return 24 + tLen * .6;
  }
  if (roll < .82) {
    /* Treno in movimento in arrivo + fuga laterale */
    const mLane = pickLane();
    const len = WORLD.TRAIN_LEN;
    addEnt('train', mLane, zBase - 14, makeTrain(activeMap, {len, moving: true}), {len, moving: true, spd: 9 + diff * 6});
    const other = (mLane + 1 + Math.floor(Math.random() * 2)) % 3;
    addEnt('low', other, zBase, makeLowBarrier(activeMap));
    spawnCoinLine((mLane + (other === (mLane + 1) % 3 ? 2 : 1)) % 3, zBase + 1, 6, 2.3, .95, false);
    if (Math.random() < .28) spawnPickupAt(other, zBase - 5, 1.3);
    return 28;
  }
  /* Mix veloce con rampa + alto/basso + bonus */
  const l0 = shuffle[0], l1 = shuffle[1], l2 = shuffle[2];
  addEnt('low', l0, zBase, makeLowBarrier(activeMap));
  addEnt('high', l1, zBase - 2, makeHighBarrier(activeMap));
  addEnt('ramp', l2, zBase + WORLD.RAMP_LEN / 2, makeRamp(activeMap));
  addEnt('train', l2, zBase - WORLD.TRAIN_LEN / 2, makeTrain(activeMap, {len: WORLD.TRAIN_LEN}), {len: WORLD.TRAIN_LEN, moving: false});
  spawnCoinLine(l2, zBase - 1, 5, 2.2, WORLD.TRAIN_H + .95, false);
  if (Math.random() < .42) spawnPickupAt(l0, zBase - 7, 1.25);
  return 27;
}

function burst(x, y, z, color, count = 8) {
  const g = NR.geo('burstPt', () => new THREE.BoxGeometry(.22, .22, .22));
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(g, glow(color));
    m.position.set(x, y, z);
    scene.add(m);
    particles3D.push({
      m,
      vx: (Math.random() - .5) * 9,
      vy: 2 + Math.random() * 6,
      vz: (Math.random() - .5) * 6 + 3,
      life: .55 + Math.random() * .25
    });
  }
}

function clearObstaclesNear(radiusZ = 18) {
  entities.forEach(e => {
    if (!e.dead && (e.kind === 'low' || e.kind === 'high' || e.kind === 'train') && Math.abs(e.z) < radiusZ) {
      e.dead = true;
      e.obj.visible = false;
      burst(e.x, 1.4, e.z, MAPS[activeMap].acc, 7);
    }
  });
}

/* ---------- HUD, toast, fumetti e missioni ---------- */
function toast(msg, dur = 1.6) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  p.toastT = dur;
}
function say(msg, dur = 2.4) {
  el.say.textContent = msg;
  el.say.hidden = false;
  p.sayT = dur;
}
function addMis(k, n = 1) {
  p.curMis[k] = (p.curMis[k] || 0) + n;
  save.mis.forEach(m => {
    if (m.k === k && m.p < m.goal) {
      m.p = Math.min(m.goal, m.p + n);
      if (m.p >= m.goal) {
        save.coins += m.rew;
        toast(`Missione! +${m.rew} 🪙`, 2.0);
        sfx.pickup();
        persist();
      }
    }
  });
}

function updateBoardHud() {
  const ci = save.char;
  const r = usingRide(ci) ? RIDE[ci] : null;
  el.boardIco.textContent = r ? r.ico : (ci === 0 || ci === 3 ? '🏍️' : ci === 2 ? '🚀' : ci === 6 ? '👟' : '🛹');
  el.boardLbl.textContent = r ? 'MEZZO' : (ci === 6 ? 'SCARPE' : 'TAVOLA');
  el.boardN.textContent = save.boards;
  el.boardBtn.disabled = save.boards <= 0 || !!playerBoard || p.jetT > 0;
}

function updateHud() {
  el.score.textContent = Math.floor(p.score).toLocaleString('it-IT');
  el.coins.textContent = `🪙 ${p.runCoins}`;
  updateBoardHud();

  const pct = Math.round(clamp(p.superCharge, 0, 100));
  el.superBtn.style.setProperty('--p', pct);
  el.superBtn.classList.toggle('ready', pct >= 100 && !activeSuper);
  el.superLbl.textContent = activeSuper ? 'ATTIVA!' : pct >= 100 ? 'PRONTO!' : `${pct}%`;

  const bars = [];
  const pushBar = (lbl, t, max, col) => {
    bars.push(`<div>${lbl}<div class="bar"><i style="width:${clamp(t / max * 100, 0, 100)}%;background:${col}"></i></div></div>`);
  };
  if (activeSuper) pushBar(`⚡ ${CH[save.char].sup.split(':')[0]}`, activeSuper.t, activeSuper.dur, '#ffcc1f');
  if (p.boardT > 0) pushBar(usingRide(save.char) ? 'MEZZO' : 'TAVOLA', p.boardT, 18, '#63c8ff');
  if (p.jetT > 0) pushBar('🚀 JETPACK', p.jetT, 7 + save.up.jet * 1.5, '#63c8ff');
  if (p.magnetT > 0) pushBar('🧲 CALAMITA', p.magnetT, 8 + save.up.magnet * 2, '#ff3348');
  if (p.x2T > 0) pushBar('✨ PUNTI x2', p.x2T, 10 + save.up.x2 * 2, '#8a4bd6');
  if (p.bootsT > 0) pushBar('👟 SUPER-SALTO', p.bootsT, 9 + save.up.boots * 2, '#38e08a');
  if (p.shield > 0) pushBar('🛡️ SCUDO ATTIVO', 1, 1, '#7dff1f');
  el.status.innerHTML = bars.join('');

  el.fx.className = activeSuper ? `f${activeSuper.id}` : '';
}

/* ---------- azioni di gioco ---------- */
function changeLane(dir) {
  if (state !== 'play') return;
  const next = clamp(p.lane + dir, 0, 2);
  if (next === p.lane) return;
  p.prevLane = p.lane;
  p.lane = next;
  p.laneSwapT = 0;
  sfx.swipe();
}
function doJump() {
  if (state !== 'play' || p.jetT > 0 || (activeSuper && activeSuper.id === 2)) return;
  if (p.onGround) {
    p.vy = p.bootsT > 0 ? 18.8 : 13.8;
    p.onGround = false;
    p.slideT = 0;
    addMis('jump', 1);
    sfx.jump();
  } else {
    p.jumpBuf = .18;
  }
}
function doSlide() {
  if (state !== 'play' || p.jetT > 0 || (activeSuper && activeSuper.id === 2)) return;
  if (!p.onGround) p.vy = -26;
  p.slideT = .72;
  addMis('slide', 1);
  sfx.slide();
}
function activateBoard() {
  if (state !== 'play' || playerBoard || save.boards <= 0 || p.jetT > 0) return;
  save.boards--;
  p.usedBoard = true;
  p.boardT = 18;
  p.invT = Math.max(p.invT, .6);
  equipRunBoard();
  burst(p.x, .8, 0, CH[save.char].bc, 12);
  toast(usingRide(save.char) ? `${RIDE[save.char].n}!` : `${CH[save.char].board}!`, 1.4);
  sfx.board();
  persist();
  updateBoardHud();
}
function activateSuper() {
  if (state !== 'play' || activeSuper || p.superCharge < 100) return;
  const ci = save.char;
  const c = CH[ci];
  p.superCharge = 0;
  activeSuper = {id: ci, t: c.dur, dur: c.dur};
  if (ci === 3) p.shield = 1;
  if (ci === 0 && playerHero) playerHero.lit = true;
  addMis('super', 1);
  toast(c.sup, 1.9);
  say(c.say, 2.3);
  sfx.super();
  vibrate(45);
  burst(p.x, 1.4, 0, c.bc, 16);
}

function takeHit(isSide) {
  if (p.invT > 0 || p.jetT > 0) return;
  if (activeSuper && [1, 2, 4, 5, 6].includes(activeSuper.id)) return;

  if (isSide && p.chaserWarnT <= 0) {
    /* Sfiorata laterale: ti riporta nella corsia prima e avvicina il controllore */
    p.lane = p.prevLane;
    p.x = LANES[p.lane];
    p.chaserDist = 3.1;
    p.chaserWarnT = 7;
    p.stumbleT = .45;
    addMis('miss', 1);
    toast('Attento! Il controllore!', 1.1);
    sfx.bump();
    vibrate(30);
    return;
  }

  if (p.shield > 0) {
    p.shield = 0;
    p.invT = 1.6;
    clearObstaclesNear(15);
    toast('Scudo salvavita!', 1.4);
    sfx.pickup();
    vibrate(40);
    return;
  }

  if (playerBoard) {
    removeRunBoard();
    p.boardT = 0;
    p.invT = 1.8;
    clearObstaclesNear(18);
    toast('Mezzo distrutto! Salvo!', 1.5);
    sfx.crash();
    vibrate(60);
    return;
  }

  /* Schianto! Controllore ti prende o Second Chance */
  sfx.crash();
  vibrate(100);
  p.chaserDist = 1.6;
  const cost = 200 * Math.pow(2, p.revives);
  if (save.coins >= cost && p.revives < 2) {
    state = 'chance';
    chanceTimer = 5;
    lastChanceTick = performance.now();
    el.pay.textContent = `Continua (${cost} 🪙)`;
    el.left.textContent = '5';
    el.hud.hidden = true;
    el.chance.hidden = false;
    stopMusic();
  } else {
    finishRun();
  }
}

el.pay.addEventListener('click', () => {
  const cost = 200 * Math.pow(2, p.revives);
  if (save.coins < cost) return;
  save.coins -= cost;
  p.revives++;
  p.invT = 2.6;
  p.chaserDist = 9.5;
  p.chaserWarnT = 0;
  clearObstaclesNear(24);
  el.chance.hidden = true;
  el.hud.hidden = false;
  state = 'play';
  toast('Si riparte!', 1.3);
  sfx.super();
  persist();
  startMusic();
});
el.nopay.addEventListener('click', () => {
  el.chance.hidden = true;
  finishRun();
});

function finishRun() {
  state = 'over';
  stopMusic();
  el.hud.hidden = true;
  el.chance.hidden = true;
  el.over.hidden = false;
  el.fx.className = '';

  const sc = Math.floor(p.score);
  save.coins += p.runCoins;
  const isBest = sc > save.best;
  if (isBest) save.best = sc;
  if (sc > (save.bestBy[save.char] || 0)) save.bestBy[save.char] = sc;

  save.top.push({n: CH[save.char].n, c: save.char, s: sc, m: MAPS[activeMap].n, d: todayKey()});
  save.top.sort((a, b) => b.s - a.s);
  save.top = save.top.slice(0, 5);

  /* Rimpiazza le missioni completate */
  save.mis = save.mis.map(m => m.p >= m.goal ? makeMission(save.mis.filter(x => x.p < x.goal).map(x => x.k)) : m);
  persist();

  el.result.innerHTML = `
    <div style="font-size:28px;color:var(--sun)" class="disp">${sc.toLocaleString('it-IT')} punti${isBest ? ' · NUOVO RECORD!' : ''}</div>
    <div style="margin-top:6px">Monete raccolte: <b>+${p.runCoins} 🪙</b></div>
    <div>Distanza: <b>${Math.floor(p.dist)} m</b> · Personaggio: <b>${CH[save.char].n}</b></div>
    <div style="margin-top:4px;font-size:13px;color:var(--mint)">Portafoglio totale: ${save.coins.toLocaleString('it-IT')} 🪙</div>
  `;
  chaserObj.root.visible = true;
  chaserObj.root.position.set(p.x, 0, 1.8);
}

/* ---------- avvio partita / menu / pausa ---------- */
function startRun() {
  unlockAudio();
  ensureValidChar();
  const ci = save.char;
  applyMapTheme(save.tour ? CH[ci].map : save.map);
  clearEntities();
  buildPlayerRig(ci);

  Object.assign(p, {
    lane: 1, prevLane: 1, x: 0, y: 0, vy: 0, onGround: true,
    slideT: 0, jumpBuf: 0, boardT: 0, invT: .6,
    magnetT: 0, x2T: 0, bootsT: 0, jetT: 0, shield: 0,
    superCharge: 0, dist: 0, score: 0, runCoins: 0,
    speed: CH[ci].fast ? 18.5 : 15.2,
    coinCombo: 0, coinComboT: 0,
    chaserDist: 9.5, chaserWarnT: 2.2, stumbleT: 0,
    revives: 0, usedBoard: false, laneSwapT: 1, hitBallT: 0,
    gest: null, nextSay: 8 + Math.random() * 6,
    curMis: {coins: 0, jump: 0, slide: 0, super: 0, miss: 0}
  });
  activeSuper = null;
  spawnDist = 0;
  nextPatternAt = 16;
  nextMapAt = 450;
  playerWrap.position.set(0, 0, 0);
  playerWrap.rotation.set(0, 0, 0);
  chaserObj.root.visible = true;
  chaserObj.root.position.set(0, 0, 3.8);

  el.menu.hidden = true;
  el.store.hidden = true;
  el.over.hidden = true;
  el.pause.hidden = true;
  el.chance.hidden = true;
  el.pv.hidden = true;
  el.hud.hidden = false;
  el.say.hidden = true;
  el.toast.hidden = true;
  el.hint.hidden = !!save.hintSeen;
  if (!save.hintSeen) {
    setTimeout(() => { el.hint.hidden = true; save.hintSeen = true; persist(); }, 4600);
  }

  state = 'play';
  toast(MAPS[activeMap].n, 1.5);
  updateHud();
  startMusic();
}

function showMenu() {
  stopMusic();
  ensureValidChar();
  state = 'menu';
  activeSuper = null;
  removeRunBoard();
  clearEntities();
  el.fx.className = '';
  el.hud.hidden = true;
  el.store.hidden = true;
  el.over.hidden = true;
  el.pause.hidden = true;
  el.chance.hidden = true;
  el.pv.hidden = true;
  el.first.hidden = true;
  el.intro.hidden = true;
  el.menu.hidden = false;

  const ci = save.char;
  applyMapTheme(save.tour ? CH[ci].map : save.map);
  buildPlayerRig(ci);
  playerWrap.position.set(0, 0, 0);
  playerWrap.rotation.set(0, Math.PI + .18, 0);
  chaserObj.root.visible = false;

  /* Mostra il mezzo equipaggiato accanto al personaggio nel menu */
  const isR = usingRide(ci);
  const mv = isR ? makeRide(ci) : makeBoard(ci, ci === 6 ? {kick: kickIdx()} : undefined);
  mv.position.set(1.75, .28, -.2);
  mv.rotation.y = Math.PI - .42;
  mv.scale.setScalar(.86);
  playerWrap.add(mv);
  menuVehicle = mv;

  const c = CH[ci];
  const sk = SKINS[ci][skinOf(ci)];
  const shoeTxt = ci === 6 ? ` · 👟 ${kickObj().n}` : '';
  const rideTxt = isR ? ` · ${RIDE[ci].n}` : ` · ${c.board}`;
  el.info.innerHTML = `
    <h2>${c.n} <span style="font-size:15px;color:var(--sun)">· ${sk.n}</span></h2>
    <p><b>Super:</b> ${c.sup} — ${c.desc}</p>
    <p><b>Mezzo:</b> ${rideTxt.slice(3)}${shoeTxt} · <b>Record:</b> ${save.best.toLocaleString('it-IT')} · <b>Monete:</b> ${save.coins.toLocaleString('it-IT')} 🪙</p>
  `;
  el.tour.setAttribute('aria-pressed', save.tour ? 'true' : 'false');
  el.tour.textContent = `World Tour: ${save.tour ? 'sì' : 'no'}`;
  el.mute.textContent = `Audio: ${save.mute ? 'no' : 'sì'}`;
  el.mapB.textContent = `Mappa: ${MAPS[save.map].n.split(' ')[0]}`;
  el.gift.textContent = save.giftDay === todayKey() ? '🎁 Preso oggi' : '🎁 Premio del giorno';
  el.gift.disabled = save.giftDay === todayKey();
}

function togglePause() {
  if (state === 'play') {
    state = 'pause';
    stopMusic();
    el.pause.hidden = false;
    el.pmis.innerHTML = save.mis.map(m =>
      `<div style="font-size:13px">${MIS[m.k][0].replace('{n}', m.goal)}: <b>${m.p}/${m.goal}</b></div>`
    ).join('');
  } else if (state === 'pause') {
    state = 'play';
    el.pause.hidden = true;
    startMusic();
  }
}

/* ---------- intro e primo avvio ---------- */
function startIntro() {
  state = 'intro';
  el.err.hidden = true;
  el.intro.hidden = false;
  el.icast.innerHTML = CH.map((c, i) =>
    `<img src="${getCharSnap(i, 0, 0)}" alt="${c.n}" style="animation-delay:${i * .08}s">`
  ).join('');
  const finish = () => {
    if (state !== 'intro') return;
    el.intro.classList.add('out2');
    save.introSeen = true;
    persist();
    setTimeout(() => {
      el.intro.hidden = true;
      el.intro.classList.remove('out2');
      if (save.starter === null || save.starter === undefined) openFirstPicker();
      else showMenu();
    }, 360);
  };
  el.intro.onclick = () => { unlockAudio(); sfx.click(); finish(); };
  setTimeout(finish, 3300);
}

let firstSel = 6, firstSkin = 0;
function openFirstPicker() {
  state = 'first';
  el.menu.hidden = true;
  el.first.hidden = false;
  firstSel = 6;
  firstSkin = 0;
  applyMapTheme(CH[firstSel].map);
  renderFirst();
}
function renderFirst() {
  el.cast.innerHTML = CH.map((c, i) =>
    `<button data-fi="${i}" aria-pressed="${i === firstSel}"><img src="${getCharSnap(i, i === firstSel ? firstSkin : 0, 0)}" alt="${c.n}">${c.n}</button>`
  ).join('');
  const c = CH[firstSel];
  el.fabout.innerHTML = `<p><b style="color:var(--sun)">${c.n}</b> — ${c.sup}: ${c.desc}</p><p>Mezzo: ${c.board}</p>`;
  el.fskins.innerHTML = SKINS[firstSel].map((sk, j) => {
    const col = sk.o.top && typeof sk.o.top === 'number' ? '#' + sk.o.top.toString(16).padStart(6, '0') : '#38e08a';
    return `<button data-fs="${j}" aria-pressed="${j === firstSkin}"><i style="background:${col}"></i>${sk.n}${j ? ' (shop)' : ''}</button>`;
  }).join('');
  el.fok.textContent = `Scegli ${c.n} e inizia!`;

  clearGroup(playerWrap);
  playerHero = makeHeroWith(firstSel, firstSkin, 0);
  playerWrap.add(playerHero.root);
  playerWrap.position.set(0, 0, 0);
  playerWrap.rotation.set(0, Math.PI, 0);

  el.cast.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      sfx.click();
      firstSel = Number(b.dataset.fi);
      firstSkin = 0;
      applyMapTheme(CH[firstSel].map);
      renderFirst();
    };
  });
  el.fskins.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      sfx.click();
      firstSkin = Number(b.dataset.fs);
      renderFirst();
    };
  });
}
el.fok.addEventListener('click', () => {
  unlockAudio();
  sfx.buy();
  save.starter = firstSel;
  save.chars[firstSel] = 1;
  save.char = firstSel;
  save.skin[firstSel] = 0;
  save.map = CH[firstSel].map;
  persist();
  showMenu();
});

/* ---------- Armadietto, Negozio, Missioni e Impostazioni ---------- */
let storeMode = 'locker'; // locker | shop | missions | settings
let storeTab = 'chars';   // chars | skins | rides | up

function openStore(mode, tab) {
  unlockAudio();
  sfx.click();
  state = 'store';
  storeMode = mode;
  if (tab) storeTab = tab;
  el.menu.hidden = true;
  el.pv.hidden = true;
  el.store.hidden = false;
  el.list.scrollTop = 0;
  renderStore();
}

function closeStore() {
  sfx.click();
  el.store.hidden = true;
  showMenu();
}
el.storeX.addEventListener('click', closeStore);
el.openLocker.addEventListener('click', () => openStore('locker', 'chars'));
el.openShop.addEventListener('click', () => openStore('shop', 'chars'));
el.openMissions.addEventListener('click', () => openStore('missions'));
el.openSettings.addEventListener('click', () => openStore('settings'));

function tabBarHtml() {
  const tabs = [['chars', 'Personaggi'], ['skins', 'Vestiti'], ['rides', 'Mezzi'], ['up', 'Upgrade']];
  return `<div class="tabs">${tabs.map(([id, lbl]) =>
    `<button data-tab="${id}" aria-selected="${storeTab === id}">${lbl}</button>`
  ).join('')}</div>`;
}

function stageHtml(ci) {
  const c = CH[ci];
  const isR = usingRide(ci);
  const bg = '#' + c.bc.toString(16).padStart(6, '0');
  const tag = isR ? RIDE[ci].n : ci === 6 ? kickObj().n : c.board;
  return `
    <div class="stage" style="--c:${bg}">
      <div class="stage-head">
        <strong>${c.n} · ${SKINS[ci][skinOf(ci)].n}</strong>
        <span class="stage-tag">${tag}</span>
      </div>
      <div class="stage-floor">
        <img src="${getCharSnap(ci, skinOf(ci))}" alt="${c.n}">
        <img class="stage-ride" src="${getActiveVehicleSnap(ci)}" alt="${tag}">
      </div>
    </div>`;
}

function renderStore() {
  const keepScroll = el.list.scrollTop;
  el.wallet.textContent = `🪙 ${save.coins.toLocaleString('it-IT')}`;
  if (storeMode === 'missions') {
    el.storeT.textContent = 'Missioni & Record';
    renderMissionsView();
  } else if (storeMode === 'settings') {
    el.storeT.textContent = 'Impostazioni';
    renderSettingsView();
  } else {
    el.storeT.textContent = storeMode === 'locker' ? 'Armadietto' : 'Negozio';
    renderCatalogView();
  }
  el.list.scrollTop = keepScroll;
}

function cardBtn(opts) {
  const bg = opts.bg || '#63c8ff';
  const imgCls = [opts.ride ? 'ride-img' : '', opts.lock ? 'lock' : ''].filter(Boolean).join(' ');
  const media = opts.ico
    ? `<div class="ico-box" style="--c:${bg}">${opts.ico}</div>`
    : `<img class="${imgCls}" style="--c:${bg}" src="${opts.img}" alt="${opts.name}">`;
  return `<button data-act="${opts.act}" aria-pressed="${opts.pressed ? 'true' : 'false'}" ${opts.disabled ? 'disabled' : ''}>
    ${media}
    <span class="card-name">${opts.name}</span>
    <small>${opts.foot}</small>
  </button>`;
}

function renderCatalogView() {
  const ci = save.char;
  const actions = {};
  let html = tabBarHtml();
  if (storeMode === 'locker') html += stageHtml(ci);

  const register = (key, fn) => { actions[key] = fn; return key; };

  if (storeTab === 'chars') {
    html += `<h3>${storeMode === 'locker' ? 'I tuoi personaggi' : 'Tutti i personaggi'}</h3><div class="grid">`;
    CH.forEach((c, i) => {
      const own = hasChar(i), active = i === ci;
      const bg = '#' + c.bc.toString(16).padStart(6, '0');
      const act = register('ch' + i, () => {
        if (own && !active) {
          save.char = i;
          if (!save.tour) save.map = CH[i].map;
          sfx.click(); persist(); renderStore();
        } else if (own && active) {
          openPreview({
            title: c.n, bg: 0x241a45, btnText: 'Equipaggiato', btnDisabled: true,
            build: () => { const h = makeHeroWith(i, skinOf(i)); animate(h, 0, 'idle', 1); return h; }
          });
        } else {
          openPreview({
            title: `${c.n} · ${PRICE[i]} 🪙`, bg: 0x241a45,
            btnText: save.coins >= PRICE[i] ? `Compra (${PRICE[i]} 🪙)` : `Servono ${PRICE[i]} 🪙`,
            btnDisabled: save.coins < PRICE[i],
            build: () => { const h = makeHeroWith(i, 0); animate(h, 0, 'idle', 1); return h; },
            onBuy: () => {
              if (save.coins < PRICE[i]) return;
              save.coins -= PRICE[i];
              save.chars[i] = 1;
              save.char = i;
              sfx.buy(); persist();
              el.pv.hidden = true; state = 'store'; el.store.hidden = false; renderStore();
            }
          });
        }
      });
      html += cardBtn({
        act, bg, img: getCharSnap(i, own ? skinOf(i) : 0),
        name: c.n, lock: !own, pressed: active,
        foot: active ? 'In uso' : own ? 'Seleziona' : `🪙 ${PRICE[i]}`
      });
    });
    html += `</div>`;
  } else if (storeTab === 'skins') {
    const listChars = storeMode === 'locker' ? [ci] : CH.map((_, i) => i);
    listChars.forEach(i => {
      const c = CH[i];
      const bg = '#' + c.bc.toString(16).padStart(6, '0');
      html += `<h3>Vestiti · ${c.n}</h3><div class="grid">`;
      SKINS[i].forEach((sk, j) => {
        const own = hasSkin(i, j) && hasChar(i);
        const rawOwn = hasSkin(i, j);
        const active = i === ci && skinOf(i) === j;
        const act = register(`sk_${i}_${j}`, () => {
          if (!hasChar(i)) {
            toast(`Sblocca prima ${c.n}!`, 1.4); sfx.nope(); return;
          }
          if (rawOwn) {
            save.char = i; save.skin[i] = j;
            sfx.click(); persist(); renderStore();
          } else {
            openPreview({
              title: `${c.n} · ${sk.n}`, bg: 0x241a45,
              btnText: save.coins >= sk.p ? `Compra (${sk.p} 🪙)` : `Servono ${sk.p} 🪙`,
              btnDisabled: save.coins < sk.p,
              build: () => { const h = makeHeroWith(i, j); animate(h, 0, 'idle', 1); return h; },
              onBuy: () => {
                if (save.coins < sk.p) return;
                save.coins -= sk.p;
                save.own[`${i}-${j}`] = 1;
                save.char = i; save.skin[i] = j;
                sfx.buy(); persist();
                el.pv.hidden = true; state = 'store'; el.store.hidden = false; renderStore();
              }
            });
          }
        });
        html += cardBtn({
          act, bg, img: getCharSnap(i, j),
          name: sk.n, lock: !rawOwn, pressed: active,
          foot: active ? 'Indossato' : !hasChar(i) ? `🔒 ${c.n}` : rawOwn ? 'Indossa' : `🪙 ${sk.p}`
        });
      });
      html += `</div>`;
    });

    /* Scarpe di MaxSamma (2 versioni ridisegnate: Sprint Niguarda & Alate Turbo) */
    if (storeMode === 'shop' || ci === 6) {
      html += `<h3>Scarpe · MaxSamma</h3><div class="grid">`;
      KICKS.forEach((ko, k) => {
        const own = hasKick(k);
        const active = kickIdx() === k;
        const act = register('kk_' + k, () => {
          if (own) {
            save.kick = k;
            sfx.click(); persist(); renderStore();
          } else {
            openPreview({
              title: `${ko.n} · Ali 3D`, bg: 0x1e2650,
              btnText: save.coins >= KPRICE ? `Compra (${KPRICE} 🪙)` : `Servono ${KPRICE} 🪙`,
              btnDisabled: save.coins < KPRICE,
              build: () => makeShoePair(k),
              onBuy: () => {
                if (save.coins < KPRICE) return;
                save.coins -= KPRICE;
                save.own['sh' + k] = 1;
                save.kick = k;
                sfx.buy(); persist();
                el.pv.hidden = true; state = 'store'; el.store.hidden = false; renderStore();
              }
            });
          }
        });
        html += cardBtn({
          act, bg: ko.winged ? '#3949a8' : '#2a4a7a',
          img: getKickSnap(k), ride: true,
          name: ko.n + (ko.winged ? ' 🪽' : ''), lock: !own, pressed: active,
          foot: active ? 'Ai piedi' : own ? 'Indossa' : `🪙 ${KPRICE}`
        });
      });
      html += `</div>`;
    }
  } else if (storeTab === 'rides') {
    const listChars = storeMode === 'locker' ? [ci] : CH.map((_, i) => i);
    html += `<h3>${storeMode === 'locker' ? 'Mezzi di ' + CH[ci].n : 'Mezzi standard e skin extra'}</h3>`;
    html += `<div class="grid">`;

    listChars.forEach(i => {
      const c = CH[i];
      const bg = '#' + c.bc.toString(16).padStart(6, '0');
      const ownChar = hasChar(i);
      const rideActive = usingRide(i);

      /* Mezzo standard (snapshot 3D reale!) */
      const stdAct = register('std_' + i, () => {
        if (!ownChar) { toast(`Sblocca prima ${c.n}!`, 1.4); sfx.nope(); return; }
        save.char = i;
        save.useRide[i] = 0;
        sfx.click(); persist(); renderStore();
      });
      html += cardBtn({
        act: stdAct, bg, img: getBoardSnap(i), ride: true,
        name: storeMode === 'shop' ? `${c.board} (${c.n})` : c.board,
        lock: !ownChar, pressed: ownChar && !rideActive && (storeMode === 'locker' || i === ci),
        foot: !ownChar ? `🔒 ${c.n}` : !rideActive ? 'Equipaggiato' : 'Usa standard'
      });

      /* Skin mezzo extra (RIDE[0..5]) con snapshot 3D reale */
      if (RIDE[i]) {
        const rd = RIDE[i];
        const ownRide = !!rideOf(i);
        const rAct = register('rd_' + i, () => {
          if (ownRide) {
            if (!ownChar) { toast(`Sblocca prima ${c.n}!`, 1.4); sfx.nope(); return; }
            save.char = i;
            save.useRide[i] = 1;
            sfx.click(); persist(); renderStore();
          } else {
            openPreview({
              title: `${rd.n} (${c.n})`, bg: 0x22204a,
              btnText: save.coins >= rd.p ? `Compra (${rd.p} 🪙)` : `Servono ${rd.p} 🪙`,
              btnDisabled: save.coins < rd.p,
              build: () => makeRide(i),
              onBuy: () => {
                if (save.coins < rd.p) return;
                save.coins -= rd.p;
                save.ride[i] = 1;
                if (hasChar(i)) { save.char = i; save.useRide[i] = 1; }
                sfx.buy(); persist();
                el.pv.hidden = true; state = 'store'; el.store.hidden = false; renderStore();
              }
            });
          }
        });
        html += cardBtn({
          act: rAct, bg, img: getRideSnap(i), ride: true,
          name: storeMode === 'shop' ? `${rd.n} (${c.n})` : rd.n,
          lock: !ownRide, pressed: ownRide && rideActive && (storeMode === 'locker' || i === ci),
          foot: ownRide ? (rideActive ? 'Equipaggiato' : 'Usa skin') : `🪙 ${rd.p}`
        });
      }
    });
    html += `</div>`;

    /* Scarpe di MaxSamma anche in Mezzi per accesso immediato */
    if (storeMode === 'shop' || ci === 6) {
      html += `<h3>Scarpe turbo · MaxSamma</h3><div class="grid">`;
      KICKS.forEach((ko, k) => {
        const own = hasKick(k);
        const active = kickIdx() === k;
        const act = register('mk_' + k, () => {
          if (own) {
            save.kick = k;
            sfx.click(); persist(); renderStore();
          } else {
            openPreview({
              title: `${ko.n} · Ali 3D`, bg: 0x1e2650,
              btnText: save.coins >= KPRICE ? `Compra (${KPRICE} 🪙)` : `Servono ${KPRICE} 🪙`,
              btnDisabled: save.coins < KPRICE,
              build: () => makeShoePair(k),
              onBuy: () => {
                if (save.coins < KPRICE) return;
                save.coins -= KPRICE;
                save.own['sh' + k] = 1;
                save.kick = k;
                sfx.buy(); persist();
                el.pv.hidden = true; state = 'store'; el.store.hidden = false; renderStore();
              }
            });
          }
        });
        html += cardBtn({
          act, bg: ko.winged ? '#3949a8' : '#2a4a7a',
          img: getKickSnap(k), ride: true,
          name: ko.n + (ko.winged ? ' 🪽' : ''), lock: !own, pressed: active,
          foot: active ? 'In uso' : own ? 'Equipaggia' : `🪙 ${KPRICE}`
        });
      });
      html += `</div>`;
    }
  } else if (storeTab === 'up') {
    html += `<h3>Scorta Tavole</h3><div class="grid">`;
    [[1, 50, '🛹 +1 Tavola'], [3, 120, '🛹 +3 Tavole']].forEach(([n, price, lbl]) => {
      const act = register('bd_' + n, () => {
        if (save.coins < price) { sfx.nope(); toast('Monete insufficienti!', 1.2); return; }
        save.coins -= price;
        save.boards += n;
        sfx.buy(); persist(); renderStore();
      });
      html += cardBtn({
        act, bg: '#63c8ff', ico: '🛹',
        name: `${lbl} (hai ${save.boards})`,
        foot: `🪙 ${price}`, disabled: save.coins < price
      });
    });
    html += `</div>`;

    html += `<h3>Potenziamenti</h3><div class="grid">`;
    UP.forEach(([key, name, ico]) => {
      const lv = save.up[key] || 0;
      const isMax = lv >= UPCOST.length;
      const price = isMax ? 0 : UPCOST[lv];
      const act = register('up_' + key, () => {
        if (isMax) return;
        if (save.coins < price) { sfx.nope(); toast('Monete insufficienti!', 1.2); return; }
        save.coins -= price;
        save.up[key] = lv + 1;
        sfx.buy(); persist(); renderStore();
      });
      html += cardBtn({
        act, bg: isMax ? '#38e08a' : '#ffcc1f', ico,
        name: `${name} · Lv ${lv}/${UPCOST.length}`,
        foot: isMax ? 'MAX' : `🪙 ${price}`,
        pressed: isMax, disabled: !isMax && save.coins < price
      });
    });
    html += `</div>`;
  }

  el.list.innerHTML = html;
  el.list.querySelectorAll('.tabs button').forEach(b => {
    b.onclick = () => {
      sfx.click();
      storeTab = b.dataset.tab;
      el.list.scrollTop = 0;
      renderStore();
    };
  });
  el.list.querySelectorAll('[data-act]').forEach(b => {
    b.onclick = () => { const fn = actions[b.dataset.act]; if (fn) fn(); };
  });
}

function renderMissionsView() {
  const misHtml = save.mis.map(m => {
    const pct = clamp(m.p / m.goal * 100, 0, 100);
    return `<div class="mis-item">
      <div class="mis-top"><span>${MIS[m.k][0].replace('{n}', m.goal)}</span><b>${m.p}/${m.goal} · +${m.rew} 🪙</b></div>
      <div class="mis-bar"><i style="width:${pct}%"></i></div>
    </div>`;
  }).join('');

  const topHtml = save.top.length
    ? save.top.map((r, i) => `<div class="rank-row">
        <span class="rank-pos">${i + 1}</span>
        <span class="rank-name">${r.n} <small style="opacity:.7">· ${r.m}</small></span>
        <span class="rank-score">${Number(r.s).toLocaleString('it-IT')}</span>
      </div>`).join('')
    : `<p class="empty">Ancora nessuna corsa completata. Premi CORRI!</p>`;

  const recHtml = CH.map((c, i) =>
    `<div class="rec-chip"><span>${c.n}</span><b>${(save.bestBy[i] || 0).toLocaleString('it-IT')}</b></div>`
  ).join('');

  el.list.innerHTML = `
    <h3>Missioni attive</h3>
    <div class="panel-card">${misHtml}</div>
    <h3>Classifica Top 5</h3>
    <div class="panel-card">${topHtml}</div>
    <h3>Record per personaggio</h3>
    <div class="panel-card"><div class="rec-grid">${recHtml}</div></div>
  `;
}

function renderSettingsView() {
  el.list.innerHTML = `
    <h3>Audio & Feedback</h3>
    <div class="panel-card">
      <div class="set-grid">
        <button data-set="sfx" aria-pressed="${!save.mute && save.sfx}">SFX: ${!save.mute && save.sfx ? 'sì' : 'no'}</button>
        <button data-set="music" aria-pressed="${!save.mute && save.music}">Musica: ${!save.mute && save.music ? 'sì' : 'no'}</button>
        <button data-set="vib" aria-pressed="${save.vib}">Vibra: ${save.vib ? 'sì' : 'no'}</button>
      </div>
    </div>
    <h3>Mappa & Corsa</h3>
    <div class="panel-card">
      <div class="set-row">
        <button data-set="tour" aria-pressed="${save.tour}">World Tour automatico: ${save.tour ? 'ATTIVO' : 'DISATTIVO'}</button>
        <button data-set="map">Mappa attuale: ${MAPS[save.map].n} (tocca per cambiare)</button>
        <button data-set="intro">Rivedi sigla iniziale</button>
        <button data-set="hint">Mostra di nuovo i consigli in corsa</button>
      </div>
    </div>
    <h3>Esporta / Importa salvataggio</h3>
    <div class="panel-card">
      <textarea id="code" rows="4" placeholder="Incolla qui un codice salvataggio oppure premi Esporta..."></textarea>
      <div class="save-actions">
        <button data-s="out">Esporta codice</button>
        <button data-s="in">Importa codice</button>
      </div>
      <p id="msg"></p>
    </div>
    <h3>Zona pericolo</h3>
    <div class="panel-card">
      <div class="set-row">
        <button id="wipeBtn" style="background:#ff949b">Azzera progressi locali</button>
      </div>
    </div>
  `;

  el.list.querySelectorAll('[data-set]').forEach(b => {
    b.onclick = () => {
      const k = b.dataset.set;
      if (k === 'sfx') { save.sfx = !save.sfx; if (save.sfx) save.mute = false; }
      else if (k === 'music') { save.music = !save.music; if (save.music) save.mute = false; }
      else if (k === 'vib') save.vib = !save.vib;
      else if (k === 'tour') save.tour = !save.tour;
      else if (k === 'map') { save.map = (save.map + 1) % MAPS.length; applyMapTheme(save.map); }
      else if (k === 'intro') { el.store.hidden = true; startIntro(); return; }
      else if (k === 'hint') { save.hintSeen = false; toast('Consigli riattivati!', 1.2); }
      sfx.click(); persist(); renderStore();
    };
  });

  const codeEl = $('code'), msgEl = $('msg');
  el.list.querySelector('[data-s=out]').onclick = () => {
    try {
      const enc = btoa(unescape(encodeURIComponent(JSON.stringify(save))));
      codeEl.value = enc;
      codeEl.select();
      if (navigator.clipboard) navigator.clipboard.writeText(enc).catch(() => {});
      msgEl.style.color = 'var(--mint)';
      msgEl.textContent = 'Codice esportato e selezionato!';
      sfx.click();
    } catch (e) {
      msgEl.style.color = '#ff8a8a';
      msgEl.textContent = 'Errore durante l\'esportazione.';
    }
  };
  el.list.querySelector('[data-s=in]').onclick = () => {
    const raw = (codeEl.value || '').trim();
    if (!raw) { msgEl.style.color = '#ff8a8a'; msgEl.textContent = 'Incolla prima un codice valido.'; return; }
    try {
      const decoded = JSON.parse(decodeURIComponent(escape(atob(raw))));
      save = NR.save = normalizeSave(decoded);
      persist();
      snapCache.clear();
      msgEl.style.color = 'var(--mint)';
      msgEl.textContent = 'Salvataggio importato correttamente!';
      sfx.buy();
      el.wallet.textContent = `🪙 ${save.coins.toLocaleString('it-IT')}`;
    } catch (e) {
      msgEl.style.color = '#ff8a8a';
      msgEl.textContent = 'Codice non valido o danneggiato.';
      sfx.nope();
    }
  };

  let armed = false;
  const wipe = $('wipeBtn');
  wipe.onclick = () => {
    if (!armed) {
      armed = true;
      wipe.textContent = 'Tocca ancora per confermare il reset!';
      sfx.nope();
      return;
    }
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    save = NR.save = defaultSave();
    snapCache.clear();
    persist();
    el.store.hidden = true;
    openFirstPicker();
  };
}

/* ---------- bottoni menu, HUD, pausa, game over ---------- */
el.play.addEventListener('click', startRun);
el.again.addEventListener('click', startRun);
el.back.addEventListener('click', showMenu);
el.pauseBtn.addEventListener('click', () => { sfx.click(); togglePause(); });
el.resume.addEventListener('click', () => { sfx.click(); togglePause(); });
el.quit.addEventListener('click', () => { sfx.click(); showMenu(); });
el.boardBtn.addEventListener('click', e => { e.stopPropagation(); activateBoard(); });
el.superBtn.addEventListener('click', e => { e.stopPropagation(); activateSuper(); });

el.tour.addEventListener('click', () => {
  unlockAudio(); sfx.click();
  save.tour = !save.tour;
  persist();
  showMenu();
});
el.mute.addEventListener('click', () => {
  unlockAudio();
  save.mute = !save.mute;
  if (!save.mute) { save.sfx = true; sfx.click(); }
  persist();
  el.mute.textContent = `Audio: ${save.mute ? 'no' : 'sì'}`;
});
el.mapB.addEventListener('click', () => {
  unlockAudio(); sfx.click();
  save.map = (save.map + 1) % MAPS.length;
  save.tour = false;
  persist();
  showMenu();
});
el.gift.addEventListener('click', () => {
  unlockAudio();
  const td = todayKey();
  if (save.giftDay === td) return;
  const y = new Date(Date.now() - 86400000);
  const yk = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
  save.giftStreak = save.giftDay === yk ? (save.giftStreak % 7) + 1 : 1;
  save.giftDay = td;
  const rewards = [80, 120, 160, 200, 250, 320, 500];
  const rw = rewards[save.giftStreak - 1];
  save.coins += rw;
  const bonusBoard = save.giftStreak === 3 || save.giftStreak === 7 ? 1 : 0;
  save.boards += bonusBoard;
  persist();
  sfx.gift();
  showMenu();
  let gm = $('giftMsg');
  if (!gm) {
    gm = document.createElement('div');
    gm.id = 'giftMsg';
    el.menu.appendChild(gm);
  }
  gm.textContent = `Giorno ${save.giftStreak}: +${rw} 🪙${bonusBoard ? ' +1 tavola!' : ''}`;
});

/* ---------- input touch / mouse / tastiera ---------- */
let touch = {active: false, x: 0, y: 0, swiped: false, holdStart: 0, lastTap: 0};

el.game.addEventListener('pointerdown', e => {
  if (state !== 'play' || e.target.closest('button')) return;
  unlockAudio();
  touch.active = true;
  touch.x = e.clientX;
  touch.y = e.clientY;
  touch.swiped = false;
  touch.holdStart = performance.now();
  el.hold.style.left = `${e.clientX}px`;
  el.hold.style.top = `${e.clientY}px`;
  el.hold.style.setProperty('--h', '0');

  const now = performance.now();
  if (now - touch.lastTap < 270) {
    activateBoard();
    touch.lastTap = 0;
  } else {
    touch.lastTap = now;
  }
});

window.addEventListener('pointermove', e => {
  if (!touch.active || touch.swiped || state !== 'play') return;
  const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
  if (Math.hypot(dx, dy) > 28) {
    touch.swiped = true;
    el.hold.hidden = true;
    if (Math.abs(dx) > Math.abs(dy)) changeLane(dx > 0 ? 1 : -1);
    else if (dy < 0) doJump();
    else doSlide();
  }
});

window.addEventListener('pointerup', () => {
  touch.active = false;
  el.hold.hidden = true;
});

window.addEventListener('keydown', e => {
  if (state === 'pause' && (e.key === 'p' || e.key === 'P' || e.key === 'Escape')) {
    togglePause(); return;
  }
  if (state !== 'play') return;
  unlockAudio();
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') changeLane(-1);
  else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') changeLane(1);
  else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') doJump();
  else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') doSlide();
  else if (e.key === ' ') { e.preventDefault(); activateBoard(); }
  else if (e.key === 'e' || e.key === 'E' || e.key === 'Shift') activateSuper();
  else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') togglePause();
});

/* ---------- loop principale ---------- */
let prevTs = performance.now();

function updateGameplay(dt) {
  /* Hold per attivare la Super */
  if (touch.active && !touch.swiped && p.superCharge >= 100 && !activeSuper) {
    const held = (performance.now() - touch.holdStart) / 520;
    if (held > .16) {
      el.hold.hidden = false;
      el.hold.style.setProperty('--h', String(clamp(held * 100, 0, 100)));
    }
    if (held >= 1) {
      el.hold.hidden = true;
      touch.active = false;
      activateSuper();
    }
  } else {
    el.hold.hidden = true;
  }

  /* Gestione tempo e super */
  const slowFactor = activeSuper && activeSuper.id === 0 ? .5 : 1;
  const simDt = dt * slowFactor;
  runTime += dt;

  if (activeSuper) {
    activeSuper.t -= dt;
    if (activeSuper.t <= 0) {
      if (activeSuper.id === 0 && playerHero) playerHero.lit = false;
      activeSuper = null;
      p.invT = Math.max(p.invT, 1.0);
    }
  }

  /* Velocità progressiva */
  const baseTarget = Math.min(34, (CH[save.char].fast ? 18.5 : 15.2) + p.dist * .0095);
  let speedMul = 1;
  if (activeSuper && activeSuper.id === 3) speedMul = 1.25;
  if (activeSuper && activeSuper.id === 5) speedMul = 1.3;
  if (activeSuper && activeSuper.id === 6) speedMul = 1.48;
  if (p.jetT > 0) speedMul = Math.max(speedMul, 1.35);
  p.speed += (baseTarget * speedMul - p.speed) * Math.min(1, dt * 4);
  const dz = p.speed * simDt;

  p.dist += dz;
  const mult = (p.x2T > 0 ? 2 : 1) * (activeSuper ? (activeSuper.id === 6 ? 3 : activeSuper.id <= 1 ? 2 : 1.5) : 1);
  p.score += dz * mult;

  /* Carica super passiva */
  if (!activeSuper && p.superCharge < 100) {
    const chMul = 1 + (save.up.charge || 0) * .22;
    p.superCharge = Math.min(100, p.superCharge + dt * 3.1 * chMul);
  }

  /* Timer power-up */
  if (p.boardT > 0) { p.boardT -= dt; if (p.boardT <= 0) removeRunBoard(); }
  if (p.invT > 0) p.invT -= dt;
  if (p.magnetT > 0) p.magnetT -= dt;
  if (p.x2T > 0) p.x2T -= dt;
  if (p.bootsT > 0) p.bootsT -= dt;
  if (p.jetT > 0) p.jetT -= dt;
  if (p.coinComboT > 0) { p.coinComboT -= dt; if (p.coinComboT <= 0) p.coinCombo = 0; }
  if (p.chaserWarnT > 0) p.chaserWarnT -= dt;
  if (p.stumbleT > 0) p.stumbleT -= dt;
  p.laneSwapT += dt;

  /* Toast & fumetti personaggio */
  if (p.toastT > 0) { p.toastT -= dt; if (p.toastT <= 0) el.toast.hidden = true; }
  if (p.sayT > 0) { p.sayT -= dt; if (p.sayT <= 0) el.say.hidden = true; }
  p.nextSay -= dt;
  if (p.nextSay <= 0 && !activeSuper && CH[save.char].q && CH[save.char].q.length) {
    const qs = CH[save.char].q;
    say(qs[Math.floor(Math.random() * qs.length)], 2.2);
    p.nextSay = 14 + Math.random() * 10;
  }

  /* Hass: palline infuocate automatiche distruggono gli ostacoli davanti */
  if (activeSuper && activeSuper.id === 1) {
    p.hitBallT -= dt;
    if (p.hitBallT <= 0) {
      p.hitBallT = .28;
      entities.forEach(e => {
        if (!e.dead && (e.kind === 'low' || e.kind === 'high' || e.kind === 'train') && e.z < -4 && e.z > -24) {
          e.dead = true; e.obj.visible = false;
          p.runCoins += 2;
          burst(e.x, 1.5, e.z, 0xd8ff2b, 6);
        }
      });
    }
  }

  /* Morgante: Drift Fantasma autopilota schiva gli ostacoli davanti */
  if (activeSuper && activeSuper.id === 5) {
    const blocked = [false, false, false];
    entities.forEach(e => {
      if (!e.dead && (e.kind === 'low' || e.kind === 'high' || e.kind === 'train') && e.z < 1 && e.z > -14) {
        blocked[e.lane] = true;
      }
    });
    if (blocked[p.lane]) {
      const free = [0, 1, 2].find(l => !blocked[l]);
      if (free !== undefined) changeLane(free - p.lane);
    }
  }

  /* Cambio mappa World Tour ogni 450m */
  if (save.tour && p.dist >= nextMapAt) {
    nextMapAt += 450;
    const nextMi = (activeMap + 1) % MAPS.length;
    applyMapTheme(nextMi);
    toast(`✈️ ${MAPS[nextMi].n}`, 2.0);
    startMusic();
  }

  /* Streaming strada & edifici */
  segments.forEach(s => { s.obj.position.z += dz; });
  props.forEach(o => { o.position.z += dz; });
  segCursor += dz;
  if (segments.length && segments[0].obj.position.z > WORLD.SEG_LEN + 22) {
    const old = segments.shift();
    worldGroup.remove(old.obj);
    addNextSegment();
  }
  while (props.length && props[0].position.z > 42) {
    propsGroup.remove(props.shift());
  }

  /* Spawn pattern ostacoli */
  spawnDist += dz;
  if (spawnDist >= nextPatternAt) {
    spawnDist = 0;
    nextPatternAt = spawnPattern(-118);
  }

  /* Calcolo altezza suolo (rampe e tetto treni) */
  p.x += (LANES[p.lane] - p.x) * Math.min(1, dt * 15);
  let groundY = 0;
  const flyMode = p.jetT > 0 || (activeSuper && activeSuper.id === 2);

  /* Aggiornamento entità e collisioni */
  const pH = p.slideT > 0 ? .85 : 1.75;
  const magnetAll = p.magnetT > 0 || (activeSuper && activeSuper.id === 2);

  for (let i = entities.length - 1; i >= 0; i--) {
    const e = entities[i];
    if (e.dead) {
      entGroup.remove(e.obj);
      entities.splice(i, 1);
      continue;
    }
    const moveSpd = e.moving ? (p.speed + e.spd) * simDt : dz;
    e.z += moveSpd;
    e.obj.position.z = e.z;
    if (e.obj.userData.tick) e.obj.userData.tick(runTime);

    if (e.kind === 'coin') {
      e.obj.rotation.y = runTime * 3.5 + e.z * .2;
      if (magnetAll && e.z < 2 && e.z > -26) {
        e.x += (p.x - e.x) * Math.min(1, dt * 12);
        e.obj.position.x = e.x;
        e.y += (p.y + 1.0 - e.y) * Math.min(1, dt * 12);
        e.obj.position.y = e.y;
      }
      if (Math.abs(e.x - p.x) < 1.25 && Math.abs(e.z) < 1.15 && Math.abs(e.y - (p.y + 1.0)) < 1.65) {
        e.dead = true;
        e.obj.visible = false;
        p.runCoins++;
        p.score += 10 * mult;
        p.coinCombo++;
        p.coinComboT = .9;
        p.superCharge = Math.min(100, p.superCharge + 1.6);
        addMis('coins', 1);
        sfx.coin(p.coinCombo);
      }
    } else if (e.kind === 'pickup') {
      e.obj.rotation.y = runTime * 2;
      if (Math.abs(e.x - p.x) < 1.2 && Math.abs(e.z) < 1.2 && Math.abs(e.y - (p.y + 1.0)) < 1.8) {
        e.dead = true; e.obj.visible = false;
        sfx.pickup();
        burst(e.x, e.y, e.z, ICON[e.type][0], 10);
        if (e.type === 'magnet') { p.magnetT = 8 + save.up.magnet * 2; toast('Calamita!', 1.1); }
        else if (e.type === 'x2') { p.x2T = 10 + save.up.x2 * 2; toast('Punti x2!', 1.1); }
        else if (e.type === 'boots') { p.bootsT = 9 + save.up.boots * 2; toast('Super-salto!', 1.1); }
        else if (e.type === 'jet') { p.jetT = 7 + save.up.jet * 1.5; toast('Jetpack!', 1.2); spawnCoinLine(1, -24, 14, 3.2, 5.2, false); }
        else if (e.type === 'board') { save.boards++; toast('+1 Tavola!', 1.1); persist(); }
      }
    } else if (e.kind === 'ramp') {
      const half = WORLD.RAMP_LEN / 2;
      if (!flyMode && Math.abs(e.x - p.x) < 1.08 && e.z + half >= -.35 && e.z - half <= .35) {
        const u = clamp((e.z + half) / WORLD.RAMP_LEN, 0, 1);
        groundY = Math.max(groundY, u * WORLD.TRAIN_H);
      }
    } else if (e.kind === 'low') {
      if (!flyMode && Math.abs(e.x - p.x) < .96 && Math.abs(e.z) < .52 && p.y < WORLD.LOW_H - .22) {
        if (activeSuper && (activeSuper.id === 4 || activeSuper.id === 6)) {
          e.dead = true; e.obj.visible = false; p.runCoins += 2;
          burst(e.x, 1.0, e.z, CH[save.char].bc, 7);
        } else {
          e.dead = true; e.obj.visible = false;
          takeHit(false);
        }
      }
    } else if (e.kind === 'high') {
      if (!flyMode && Math.abs(e.x - p.x) < .98 && Math.abs(e.z) < .52 && (p.y + pH) > WORLD.HIGH_CLEAR + .14 && p.y < WORLD.HIGH_TOP - .12) {
        if (activeSuper && (activeSuper.id === 4 || activeSuper.id === 6)) {
          e.dead = true; e.obj.visible = false; p.runCoins += 2;
          burst(e.x, 1.8, e.z, CH[save.char].bc, 7);
        } else {
          e.dead = true; e.obj.visible = false;
          takeHit(false);
        }
      }
    } else if (e.kind === 'train') {
      const half = (e.len || WORLD.TRAIN_LEN) / 2;
      if (!flyMode && Math.abs(e.x - p.x) < 1.06 && e.z + half >= -.35 && e.z - half <= .35) {
        if (p.y >= WORLD.TRAIN_H - .65) {
          groundY = Math.max(groundY, WORLD.TRAIN_H);
        } else if (activeSuper && (activeSuper.id === 4 || activeSuper.id === 6)) {
          e.dead = true; e.obj.visible = false; p.runCoins += 4;
          burst(e.x, 1.8, e.z, CH[save.char].bc, 12);
        } else {
          const isSide = p.laneSwapT < .28 || (e.z < half - 1.1 && Math.abs(e.x - p.x) > .55);
          takeHit(isSide);
          if (!isSide) { e.dead = true; e.obj.visible = false; }
        }
      }
      /* Bonus sfiorata quando cambi corsia davanti a un treno vicino */
      if (!e.passed && e.z > half && e.z < half + 3) {
        e.passed = true;
        if (Math.abs(e.x - p.x) > 1.3 && Math.abs(e.x - p.x) < 2.8 && p.laneSwapT < .65) {
          p.score += 25 * mult;
          p.superCharge = Math.min(100, p.superCharge + 4);
          addMis('miss', 1);
          toast('Sfiorata! +25', .9);
          sfx.miss();
        }
      }
    }

    if (e.z > 22) {
      entGroup.remove(e.obj);
      entities.splice(i, 1);
    }
  }

  /* Fisica verticale */
  if (flyMode) {
    const targetY = 5.0 + Math.sin(runTime * 4) * .16;
    p.y += (targetY - p.y) * Math.min(1, dt * 6);
    p.vy = 0;
    p.onGround = false;
  } else {
    p.vy -= 34 * dt;
    p.y += p.vy * dt;
    if (p.y <= groundY) {
      p.y = groundY;
      p.vy = 0;
      p.onGround = true;
      if (p.jumpBuf > 0) {
        p.jumpBuf = 0;
        doJump();
      }
    } else {
      p.onGround = false;
    }
  }
  if (p.slideT > 0) p.slideT -= dt;
  if (p.jumpBuf > 0) p.jumpBuf -= dt;

  /* Posizione e animazione personaggio + mezzo + jetpack */
  playerWrap.position.set(p.x, p.y, 0);
  playerWrap.rotation.z = -(LANES[p.lane] - p.x) * .14;
  playerWrap.rotation.y = activeSuper && activeSuper.id === 5 ? Math.sin(runTime * 8) * .22 : 0;
  playerWrap.visible = p.invT > 0 && Math.floor(runTime * 18) % 2 === 0 && !activeSuper ? false : true;

  let mode = 'run';
  if (p.jetT > 0) mode = 'jet';
  else if (activeSuper && activeSuper.id === 2) mode = 'fly';
  else if (playerBoard) mode = playerBoard.pose.mode;
  else if (p.slideT > 0) mode = 'slide';
  else if (!p.onGround) mode = 'jump';

  playerHero.root.position.y = playerBoard ? playerBoard.pose.hy : 0;
  if (playerBoard && playerBoard.obj.userData.tick) playerBoard.obj.userData.tick(runTime);
  if (playerJet) {
    playerJet.g.visible = p.jetT > 0;
    if (p.jetT > 0) playerJet.fl.forEach((f, i) => f.scale.set(1, .8 + Math.sin(runTime * 42 + i * 2) * .28, 1));
  }
  animate(playerHero, runTime, mode, dt, null);

  /* Controllore all'inseguimento */
  const targetChaserZ = p.chaserWarnT > 0 ? 2.85 : 7.8;
  p.chaserDist += (targetChaserZ - p.chaserDist) * Math.min(1, dt * 3);
  chaserObj.root.visible = p.chaserDist < 8.5 && !flyMode;
  chaserObj.root.position.set(p.x, Math.min(p.y, groundY), p.chaserDist);
  animateChaser(chaserObj, runTime, 'run');

  /* Particelle ambientali e 3D burst */
  ambientP.forEach(a => {
    a.m.position.z += dz * .65 * a.sp;
    a.m.position.y += Math.sin(runTime * 2 + a.m.position.x) * a.vy * dt;
    a.m.position.x += a.vx * dt;
    if (a.m.position.z > 10) {
      a.m.position.z = -90 - Math.random() * 20;
      a.m.position.x = (Math.random() - .5) * 20;
      a.m.position.y = 1 + Math.random() * 8;
    }
  });
  for (let i = particles3D.length - 1; i >= 0; i--) {
    const pt = particles3D[i];
    pt.life -= dt;
    pt.vy -= 18 * dt;
    pt.m.position.x += pt.vx * dt;
    pt.m.position.y += pt.vy * dt;
    pt.m.position.z += pt.vz * dt;
    pt.m.scale.setScalar(Math.max(.01, pt.life * 1.4));
    if (pt.life <= 0) { scene.remove(pt.m); particles3D.splice(i, 1); }
  }

  /* Camera dinamica */
  const camY = 4.4 + p.y * .58;
  const camZ = 8.4 + (activeSuper && activeSuper.id === 6 ? .8 : 0);
  const shake = p.stumbleT > 0 ? (Math.random() - .5) * .35 : 0;
  camera.position.set(p.x * .62 + shake, camY + shake * .5, camZ);
  camera.lookAt(p.x * .4, p.y * .65 + 1.5, -14);

  updateHud();
}

function tick(ts) {
  requestAnimationFrame(tick);
  const dt = Math.min(.05, Math.max(.001, (ts - prevTs) / 1000));
  prevTs = ts;

  if (state === 'preview') {
    const cx = Math.sin(pvYaw) * Math.cos(pvPitch) * pvDist;
    const cy = Math.sin(pvPitch) * pvDist + .2;
    const cz = Math.cos(pvYaw) * Math.cos(pvPitch) * pvDist;
    pvCam.aspect = window.innerWidth / window.innerHeight;
    pvCam.updateProjectionMatrix();
    pvCam.position.set(cx, cy, cz);
    pvCam.lookAt(0, 0, 0);
    if (!pvDrag.active) pvYaw += dt * .45;
    if (pvCurrent) {
      if (pvCurrent.root) animate(pvCurrent, ts / 1000, 'idle', dt, null);
      else if (pvCurrent.userData && pvCurrent.userData.tick) pvCurrent.userData.tick(ts / 1000);
    }
    renderer.render(pvScene, pvCam);
    return;
  }

  if (state === 'play') {
    updateGameplay(dt);
  } else if (state === 'chance') {
    const now = performance.now();
    chanceTimer -= (now - lastChanceTick) / 1000;
    lastChanceTick = now;
    el.left.textContent = String(Math.max(0, Math.ceil(chanceTimer)));
    if (chanceTimer <= 0) { el.chance.hidden = true; finishRun(); }
    if (playerHero) animate(playerHero, ts / 1000, 'dead', dt, null);
  } else if (state === 'over') {
    if (playerHero) animate(playerHero, ts / 1000, 'dead', dt, null);
    animateChaser(chaserObj, ts / 1000, 'catch');
  } else if (state === 'menu' || state === 'first' || state === 'store') {
    menuTime += dt;
    if (playerHero) {
      p.nextGest -= dt;
      if (p.nextGest <= 0 && !p.gest) {
        const gi = state === 'first' ? firstSel : save.char;
        p.gest = {id: gi === 5 ? 2 : gi, p: 0};
        p.nextGest = 5.5 + Math.random() * 4;
      }
      if (p.gest) {
        p.gest.p += dt * .55;
        if (p.gest.p >= 1) p.gest = null;
      }
      animate(playerHero, menuTime, 'idle', dt, p.gest);
    }
    if (menuVehicle && menuVehicle.userData && menuVehicle.userData.tick) menuVehicle.userData.tick(menuTime);
    if (state === 'first') {
      camera.position.set(0, 1.8, 5.2);
      camera.lookAt(0, .95, 0);
    } else {
      camera.position.set(Math.sin(menuTime * .35) * .6, 2.35, 6.2);
      camera.lookAt(.5, 1.05, 0);
    }
  }

  renderer.render(scene, camera);
}

/* ---------- boot ---------- */
try {
  initRenderer();
  applyMapTheme(save.map);
  el.err.hidden = true;
  if (!save.introSeen) startIntro();
  else if (save.starter === null || save.starter === undefined) openFirstPicker();
  else showMenu();
  requestAnimationFrame(tick);
} catch (err) {
  console.error(err);
  el.err.hidden = false;
  el.err.textContent = 'Errore avvio gioco: ' + (err && err.message ? err.message : err);
}
})();
