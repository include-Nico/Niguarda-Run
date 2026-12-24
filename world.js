(() => {
'use strict';
if (!window.THREE || !window.NR) return;

const NR = window.NR;
const {
  LANES, MAPS, ICON,
  grad, mats, inkMat, mat, glow, geo, add, box, ball, cyl, tor, sign, rnd, tex, bake,
  V, HR, shell, surf, tube, seg
} = NR;

const WORLD = {
  SEG_LEN: 36,
  TRACK_W: 7.8,
  TRAIN_W: 1.92,
  TRAIN_H: 3.25,
  TRAIN_LEN: 11.5,
  RAMP_LEN: 4.6,
  LOW_H: 1.15,
  HIGH_CLEAR: 1.28,
  HIGH_TOP: 2.95,
  TUNNEL_H: 6.8,
  TUNNEL_W: 7.8
};

const hex = n => '#' + n.toString(16).padStart(6, '0');

/* ---------- helper texture procedurali ripetibili ---------- */
const repCache = {};
function repeatTex(key, w, h, rx, ry, draw, toon = true) {
  const k = `${key}_${rx}_${ry}_${toon ? 1 : 0}`;
  if (repCache[k]) return repCache[k];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  repCache[k] = toon
    ? new THREE.MeshToonMaterial({map: t, gradientMap: grad})
    : new THREE.MeshBasicMaterial({map: t});
  return repCache[k];
}

function makeGroundTex(mi, repeatZ = 3) {
  const m = MAPS[mi];
  return repeatTex('grd' + mi, 512, 512, 1, repeatZ, (g, w, h) => {
    const base = hex(m.ground);
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);

    if (mi === 6) {
      /* Pavé milanese + traversine e rotaie dei tram */
      for (let r = 0; r < 16; r++) {
        const y = r * (h / 16);
        const off = (r % 2) * 16;
        for (let c = -1; c < 17; c++) {
          const v = rnd(r * 19 + c, 6);
          g.fillStyle = v < .33 ? '#7f6450' : v < .66 ? '#937762' : '#6f5645';
          g.fillRect(c * 32 + off + 2, y + 2, 28, h / 16 - 4);
        }
      }
    } else if (mi === 0) {
      /* Griglia Metro Tech-Gym con piastrelle scure e linee neon */
      g.strokeStyle = 'rgba(43,255,119,0.22)';
      g.lineWidth = 3;
      for (let i = 0; i <= 8; i++) {
        g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke();
        g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke();
      }
      for (let i = 0; i < 40; i++) {
        g.fillStyle = rnd(i, 10) > .5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
        g.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 14, 14);
      }
    } else if (mi === 1) {
      /* Pietra calda egiziana con sabbia ai bordi */
      for (let i = 0; i < 110; i++) {
        g.fillStyle = rnd(i, 3) > .5 ? 'rgba(255,232,165,0.18)' : 'rgba(84,32,18,0.18)';
        g.fillRect(rnd(i, 4) * w, rnd(i, 5) * h, 26 + rnd(i, 6) * 28, 12);
      }
      g.fillStyle = 'rgba(240,196,112,0.45)';
      g.fillRect(0, 0, 34, h); g.fillRect(w - 34, 0, 34, h);
    } else if (mi === 2) {
      /* Pista aeroporto rivettata con fasce gialle */
      for (let y = 0; y < h; y += 64) {
        g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, y, w, 3);
        g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, y + 3, w, 2);
      }
      g.fillStyle = '#ffcc33';
      for (let y = 0; y < h; y += 64) { g.fillRect(10, y, 14, 34); g.fillRect(w - 24, y, 14, 34); }
    } else if (mi === 3) {
      /* Asfalto ospedaliero pulito con strisce corsia */
      for (let i = 0; i < 160; i++) {
        g.fillStyle = rnd(i, 7) > .5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
        g.fillRect(rnd(i, 8) * w, rnd(i, 9) * h, 8, 8);
      }
      g.fillStyle = '#ff3348';
      g.fillRect(12, 0, 12, h); g.fillRect(w - 24, 0, 12, h);
    } else if (mi === 4) {
      /* Mattoni terracotta Medina + cavi dati ciano */
      for (let r = 0; r < 12; r++) {
        const y = r * (h / 12), off = (r % 2) * 24;
        for (let c = -1; c < 12; c++) {
          g.fillStyle = rnd(r * 17 + c, 44) > .45 ? '#965140' : '#783e31';
          g.fillRect(c * 48 + off + 3, y + 3, 42, h / 12 - 6);
        }
      }
      g.fillStyle = 'rgba(34,232,255,0.4)';
      g.fillRect(18, 0, 7, h); g.fillRect(w - 25, 0, 7, h);
    } else if (mi === 5) {
      /* Asfalto notturno Tokyo con riflessi neon */
      for (let i = 0; i < 90; i++) {
        g.fillStyle = rnd(i, 12) > .5 ? 'rgba(255,95,176,0.08)' : 'rgba(99,200,255,0.08)';
        g.fillRect(rnd(i, 13) * w, rnd(i, 14) * h, 10, 48);
      }
    }

    /* Separatori delle 3 corsie: -2.3, 0, 2.3 su larghezza 7.8 -> x=105, 256, 407 */
    const lanePx = [w * (0.5 - 2.3 / WORLD.TRACK_W), w * 0.5, w * (0.5 + 2.3 / WORLD.TRACK_W)];
    const hasRails = mi === 0 || mi === 4 || mi === 5 || mi === 6;

    if (hasRails) {
      lanePx.forEach(cx => {
        for (let y = 8; y < h; y += 32) {
          g.fillStyle = mi === 6 ? '#3a2c24' : '#1b1430';
          g.fillRect(cx - 42, y, 84, 11);
        }
        [-24, 24].forEach(dx => {
          g.fillStyle = '#1b1430'; g.fillRect(cx + dx - 6, 0, 12, h);
          g.fillStyle = mi === 0 ? '#2bff77' : mi === 4 ? '#22e8ff' : mi === 5 ? '#ff5fb0' : '#cfd6e2';
          g.fillRect(cx + dx - 3, 0, 6, h);
        });
      });
    } else {
      g.fillStyle = hex(m.acc);
      [w * 0.352, w * 0.648].forEach(sx => {
        for (let y = 0; y < h; y += 64) g.fillRect(sx - 5, y + 8, 10, 38);
      });
      if (mi === 1 || mi === 2 || mi === 3) {
        g.fillStyle = 'rgba(255,255,255,0.28)';
        lanePx.forEach(cx => {
          for (let y = 0; y < h; y += 128) g.fillRect(cx - 4, y + 20, 8, 44);
        });
      }
    }

    /* Bordi esterni scuri estilo cartoon */
    g.fillStyle = '#1b1430';
    g.fillRect(0, 0, 8, h); g.fillRect(w - 8, 0, 8, h);
  });
}

function makeSideTex(mi, repeatZ = 3) {
  const m = MAPS[mi];
  return repeatTex('side' + mi, 256, 256, 2, repeatZ, (g, w, h) => {
    g.fillStyle = hex(m.side);
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(27,20,48,0.28)';
    g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke();
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke();
    }
    if (mi === 6) {
      /* Marciapiede lastricato milanese */
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        g.fillStyle = rnd(i * 7 + j, 22) > .5 ? 'rgba(255,247,224,0.08)' : 'rgba(27,20,48,0.08)';
        g.fillRect(i * 64 + 4, j * 64 + 4, 56, 56);
      }
    } else if (mi === 5 || mi === 0) {
      /* Bordo luminoso tech / Tokyo */
      g.fillStyle = hex(m.acc);
      for (let y = 0; y < h; y += 64) g.fillRect(0, y + 10, 12, 36);
    } else if (mi === 1 || mi === 4) {
      g.fillStyle = 'rgba(255,210,120,0.16)';
      for (let i = 0; i < 30; i++) g.fillRect(rnd(i, 31) * w, rnd(i, 32) * h, 18, 10);
    }
  });
}

function makeFacadeMat(mi, seed) {
  const palettes = [
    ['#262e54','#343e6e','#1e2445'],
    ['#d99f5e','#e8be7d','#c88848'],
    ['#a62e26','#c43d32','#8e2720'],
    ['#dde2eb','#eef1f7','#cbd3e0'],
    ['#b8633e','#cb7850','#9e4c30'],
    ['#1d1f44','#2b215a','#161938'],
    ['#e09c62','#d8b57c','#cc6f53','#e8c996']
  ];
  const pal = palettes[mi];
  const bodyHex = pal[Math.abs(seed) % pal.length];
  const key = `fac_${mi}_${Math.abs(seed) % 4}`;
  return tex(key, 256, 512, (g, w, h) => {
    g.fillStyle = bodyHex;
    g.fillRect(0, 0, w, h);

    /* Piano terra / negozio o zoccolatura */
    g.fillStyle = mi === 6 ? '#8b5e3c' : mi === 3 ? '#b7c4d6' : 'rgba(27,20,48,0.28)';
    g.fillRect(0, h - 98, w, 98);
    g.fillStyle = '#1b1430';
    g.fillRect(0, h - 102, w, 7);

    /* Vetrina piano terra */
    const winCol = (mi === 0 || mi === 5 || mi === 4) ? hex(MAPS[mi].acc) : '#63c8ff';
    g.fillStyle = '#1b1430';
    g.fillRect(28, h - 82, w - 56, 68);
    g.fillStyle = mi === 5 ? '#ff9ad0' : mi === 6 ? '#ffe082' : winCol;
    g.fillRect(36, h - 74, w - 72, 52);

    /* Cornici orizzontali */
    const rows = 5, cols = 3;
    for (let r = 0; r < rows; r++) {
      const y = 30 + r * 72;
      if (mi === 6) {
        g.fillStyle = 'rgba(255,247,224,0.32)';
        g.fillRect(0, y + 54, w, 6);
      }
      for (let c = 0; c < cols; c++) {
        const x = 24 + c * 76;
        const lit = rnd(seed * 31 + r * 7 + c, mi) > .35;
        g.fillStyle = '#1b1430';
        g.fillRect(x - 4, y - 4, 52, 56);
        if (mi === 0) {
          g.fillStyle = lit ? '#2bff77' : '#182038';
        } else if (mi === 4) {
          g.fillStyle = lit ? '#22e8ff' : '#2a243d';
        } else if (mi === 5) {
          g.fillStyle = lit ? (rnd(r + c, seed) > .5 ? '#ff5fb0' : '#ffe875') : '#141530';
        } else if (mi === 3) {
          g.fillStyle = lit ? '#b7e7ff' : '#709ab5';
        } else {
          g.fillStyle = lit ? '#ffe6a3' : '#4a607a';
        }
        g.fillRect(x, y, 44, 48);
        /* Infissi/persiane */
        g.fillStyle = 'rgba(27,20,48,0.45)';
        g.fillRect(x + 20, y, 4, 48);
        g.fillRect(x, y + 22, 44, 4);
        if (mi === 6) {
          /* Persiane verdi milanesi ai lati */
          g.fillStyle = '#2d6346';
          g.fillRect(x - 10, y, 8, 48);
          g.fillRect(x + 46, y, 8, 48);
        }
      }
    }

    /* Righe verticali server o cornicioni tetto */
    g.fillStyle = '#1b1430';
    g.fillRect(0, 0, w, 12);
    g.fillRect(0, 0, 8, h);
    g.fillRect(w - 8, 0, 8, h);
    if (mi === 0 || mi === 4) {
      g.fillStyle = hex(MAPS[mi].acc);
      g.fillRect(10, 14, 6, h - 120);
      g.fillRect(w - 16, 14, 6, h - 120);
    }
    if (mi === 3) {
      g.fillStyle = '#ff3348';
      g.fillRect(0, 16, w, 14);
    }
  });
}

function makeBannerMat(label, bgHex, fgHex) {
  return tex('bn_' + label + bgHex + fgHex, 256, 128, (g, w, h) => {
    g.fillStyle = bgHex; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1b1430'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = fgHex; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = 60;
    do { g.font = `900 ${s}px Nunito,Arial,sans-serif`; s -= 3; } while (g.measureText(label).width > w - 30 && s > 18);
    g.fillText(label, w / 2, h / 2);
  });
}

/* ---------- cielo e orizzonte ---------- */
function makeSkyBackdrop(mi) {
  const m = MAPS[mi];
  const topCols = ['#12183a','#f07a42','#c95443','#3ca2e8','#221038','#09081f','#2c8be6'];
  const midCols = [hex(m.sky),hex(m.sky),hex(m.sky),hex(m.sky),hex(m.sky),hex(m.sky),hex(m.sky)];
  const botCols = ['#3c5a99','#ffe59e','#ffd49c','#e8f7ff','#b85a73','#3c1e6e','#ffe9c7'];

  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, topCols[mi]);
  gr.addColorStop(0.45, midCols[mi]);
  gr.addColorStop(0.62, botCols[mi]);
  gr.addColorStop(1, botCols[mi]);
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);

  /* Stelle per mappe notturne */
  if (mi === 0 || mi === 4 || mi === 5) {
    g.fillStyle = '#fff7e0';
    for (let i = 0; i < 85; i++) {
      const r = 1 + rnd(i, 91) * 2.1;
      g.beginPath(); g.arc(rnd(i, 92) * 512, rnd(i, 93) * 210, r, 0, Math.PI * 2); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  const dome = new THREE.Mesh(
    geo('skyDome', () => new THREE.SphereGeometry(195, 24, 16)),
    new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, fog: false, depthWrite: false})
  );

  /* Disco sole/luna posizionato davanti in fondo (-Z) */
  const orbCol = (mi === 0 || mi === 5) ? 0xfff3c4 : mi === 4 ? 0x22e8ff : mi === 1 ? 0xfff08a : 0xffdf7a;
  const orb = ball(dome, mi === 1 ? 15 : 10, glow(orbCol), mi === 6 ? -26 : 0, mi === 1 ? 26 : 42, -165);
  orb.material.fog = false;

  /* Nuvole cartoon piatte */
  if (mi !== 0 && mi !== 5) {
    const cloudCol = mi === 1 ? 0xffe4b8 : mi === 2 ? 0xffcaa6 : mi === 4 ? 0x8e5ea8 : 0xffffff;
    for (let i = 0; i < 9; i++) {
      const cl = new THREE.Group();
      const x = (i - 4) * 24 + (rnd(i, 41) - .5) * 10;
      const y = 34 + rnd(i, 42) * 28;
      const z = -125 - rnd(i, 43) * 35;
      cl.position.set(x, y, z);
      ball(cl, 4.5, glow(cloudCol), -4, 0, 0).scale.set(1.4, .65, .7);
      ball(cl, 6, glow(cloudCol), 0, 1.5, 0).scale.set(1.3, .75, .7);
      ball(cl, 4.2, glow(cloudCol), 4.5, -.2, 0).scale.set(1.35, .62, .7);
      cl.traverse(o => { if (o.isMesh) o.material.fog = false; });
      dome.add(cl);
    }
  }
  return dome;
}

function makeHorizon(mi) {
  const g = new THREE.Group();
  const baseZ = -132;
  const m = MAPS[mi];
  const silCol = [0x1c254f,0xc98a4a,0x752c2b,0x9fb8d1,0x33194a,0x100c2d,0x5a7399][mi];

  const makeBoxH = (w, h, x, z, col = silCol) => {
    const b = box(g, w, h, 8, glow(col), x, h / 2 - 2, z);
    b.material.fog = false;
    return b;
  };

  if (mi === 1) {
    /* Piramidi di Giza */
    [[-38,24,42],[-6,36,52],[32,20,38]].forEach(([x, h, r]) => {
      const p = cyl(g, .2, r * .68, h, glow(0xdca052), x, h / 2 - 2, baseZ - 6, 0, 4);
      p.rotation.y = Math.PI / 4;
    });
  } else if (mi === 6) {
    /* Skyline di Milano: Duomo, Torre Velasca, Bosco Verticale, Torre Unicredit */
    for (let x = -90; x <= 90; x += 14) {
      const h = 14 + rnd(x, 60) * 18;
      makeBoxH(11, h, x, baseZ - 8, 0x6f84a8);
    }
    /* Torre Unicredit + guglia */
    makeBoxH(10, 44, -22, baseZ - 4, 0x4b6a94);
    cyl(g, .2, 1.4, 24, glow(0x4b6a94), -22, 54, baseZ - 4, 0, 8);
    /* Bosco Verticale */
    makeBoxH(10, 34, 18, baseZ - 4, 0x566e85);
    makeBoxH(9, 28, 30, baseZ - 4, 0x566e85);
    for (let y = 6; y < 32; y += 5) {
      box(g, 11.5, 2.2, 9, glow(0x38e08a), 18, y, baseZ - 4);
      if (y < 26) box(g, 10.5, 2.2, 9, glow(0x38e08a), 30, y, baseZ - 4);
    }
    /* Torre Velasca */
    makeBoxH(8, 22, -46, baseZ - 5, 0x7c6a73);
    makeBoxH(13, 12, -46, baseZ - 5, 0x7c6a73).position.y = 26;
    /* Guglie del Duomo */
    makeBoxH(26, 12, 0, baseZ, 0xdfe6f2);
    for (let i = -3; i <= 3; i++) {
      cyl(g, .1, 1.6, 11 + (i === 0 ? 10 : Math.abs(i % 2) * 4), glow(0xf2f5fc), i * 3.5, 16, baseZ, 0, 6);
    }
  } else if (mi === 5) {
    /* Monte Fuji + Tokyo Tower + grattacieli neon */
    cyl(g, 10, 56, 38, glow(0x282159), -20, 17, baseZ - 16, 0, 12);
    cyl(g, 10, 22, 13, glow(0xeef4ff), -20, 30, baseZ - 16, 0, 12);
    for (let x = -84; x <= 84; x += 13) {
      const h = 16 + rnd(x, 55) * 32;
      makeBoxH(10, h, x, baseZ, silCol);
      box(g, 10.4, 1.6, 8.2, glow(rnd(x, 56) > .5 ? 0xff5fb0 : 0x22e8ff), x, h - 5, baseZ);
    }
    cyl(g, .6, 5.5, 48, glow(0xff3b52), 26, 22, baseZ - 4, 0, 4);
    box(g, 7, 3, 7, glow(0xffffff), 26, 26, baseZ - 4);
  } else {
    /* Skyline modulare per Tech, Aeroporto, Ospedale, Medina */
    for (let x = -90; x <= 90; x += 15) {
      const h = 12 + rnd(x, 100 + mi) * 30;
      makeBoxH(12, h, x, baseZ, silCol);
      if (mi === 0) box(g, 12.2, 1.5, 8.2, glow(m.acc), x, h - 4, baseZ);
      if (mi === 4 && Math.abs(x) % 30 === 0) {
        ball(g, 6.5, glow(0x522970), x, h - 2, baseZ);
        cyl(g, .2, .6, 12, glow(0x22e8ff), x, h + 7, baseZ, 0, 6);
      }
      if (mi === 2 && x === 15) {
        makeBoxH(6, 36, x, baseZ - 2, 0x5c2020);
        makeBoxH(14, 7, x, baseZ - 2, 0xc62b23).position.y = 36;
      }
      if (mi === 3 && x === 0) {
        makeBoxH(24, 34, x, baseZ, 0xd8dde6);
        box(g, 6, 16, 1, glow(0xff3348), x, 22, baseZ + 4.2);
        box(g, 16, 6, 1, glow(0xff3348), x, 22, baseZ + 4.2);
      }
    }
  }
  return g;
}

/* ---------- segmenti strada / binari ---------- */
function makeTrackSegment(mi, len = WORLD.SEG_LEN) {
  const g = new THREE.Group();
  const repZ = Math.max(1, Math.round(len / 12));
  const gMat = makeGroundTex(mi, repZ);
  const sMat = makeSideTex(mi, repZ);

  /* Piano corsie */
  const road = new THREE.Mesh(geo(`rd_${len}`, () => new THREE.PlaneGeometry(WORLD.TRACK_W, len)), gMat);
  road.rotation.x = -Math.PI / 2;
  g.add(road);

  /* Marciapiedi laterali + cordolo alto */
  const sideW = 18;
  [-1, 1].forEach(s => {
    const sw = new THREE.Mesh(geo(`sw_${sideW}_${len}`, () => new THREE.PlaneGeometry(sideW, len)), sMat);
    sw.rotation.x = -Math.PI / 2;
    sw.position.set(s * (WORLD.TRACK_W / 2 + sideW / 2), .16, 0);
    g.add(sw);

    const curbCol = mi === 2 || mi === 5 ? MAPS[mi].acc : 0xdfe4ec;
    box(g, .32, .22, len, curbCol, s * (WORLD.TRACK_W / 2 + .16), .11, 0, 1.04);
  });

  return g;
}

/* ---------- edifici e decorazioni ai lati ---------- */
function makeBuilding(mi, side, seed) {
  const src = new THREE.Group();
  const w = 7.4 + rnd(seed, 1) * 3.4;
  const d = 7.2 + rnd(seed, 2) * 3.2;
  const h = (mi === 1 || mi === 4 ? 7.5 : 10.5) + rnd(seed, 3) * 10.5;
  const fMat = makeFacadeMat(mi, seed);
  const roofCol = [0x262e54,0xc98a4a,0x7c201a,0xc4ccd9,0x8e4c30,0x1f1940,0x8c4230][mi];

  /* Corpo edificio con outline */
  box(src, w, h, d, fMat, 0, h / 2, 0, 1.022);
  /* Cornicione tetto */
  box(src, w + .35, .55, d + .35, roofCol, 0, h + .25, 0, 1.03);

  /* Dettagli sul tetto per mappa */
  if (mi === 1) {
    box(src, w * .85, .6, d * .85, 0xe8be7d, 0, h + .6, 0, 1.03);
  } else if (mi === 4) {
    ball(src, Math.min(w, d) * .28, 0x22e8ff, 0, h + .7, 0, 1.05);
  } else if (mi === 6) {
    /* Tetto a tegole milanese */
    const roof = cyl(src, .8, w * .68, 2.2, 0xa84b32, 0, h + 1.5, 0, 1.03, 4);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, d / w);
  } else if (mi === 0 || mi === 5) {
    /* Antenna/neon rooftop */
    cyl(src, .1, .2, 3.8, 0x8b93a3, 0, h + 2.2, 0, 1.1, 6);
    ball(src, .35, glow(MAPS[mi].acc), 0, h + 4.1, 0);
  }

  /* Tendone negozio lato pista */
  const awCol = [0x2bff77,0xd94b2b,0xffcc33,0xff3348,0x8a4bd6,0xff5fb0,0xff6a13][mi];
  const aw = box(src, 1.35, .32, d * .8, awCol, -side * (w / 2 + .65), 3.1, 0, 1.04);
  aw.rotation.z = side * .25;

  /* Insegna laterale / verticale (Tokyo, Milano, Tech) */
  if (rnd(seed, 4) > .35) {
    const lbl = mi === 6 ? ['BAR','PIZZA','OTTICA','ATM','FORNO'][Math.abs(seed) % 5]
      : mi === 5 ? ['東京','DRIFT','RAMEN','PATENTE'][Math.abs(seed) % 4]
      : mi === 0 ? ['GYM','404','SUDO','RAM'][Math.abs(seed) % 4]
      : MAPS[mi].sign;
    const bMat = makeBannerMat(lbl, mi === 5 ? '#ff5fb0' : '#1b1430', mi === 5 ? '#1b1430' : '#ffcc1f');
    const sg = box(src, .26, 2.6, 1.2, bMat, -side * (w / 2 + .85), 5.6, d * .15, 1.05);
    sg.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
  }

  return bake(src);
}

function makeSideProp(mi, side, seed) {
  const src = new THREE.Group();
  const px = side * (WORLD.TRACK_W / 2 + 1.05);

  if (mi === 6) {
    /* Palo catenaria tram / lampione milanese + albero */
    cyl(src, .11, .16, 6.2, 0x2f3b32, px, 3.1, 0, 1.06, 8);
    box(src, 2.1, .14, .14, 0x2f3b32, px - side * .95, 5.7, 0, 1.08);
    ball(src, .22, glow(0xfff1a8), px - side * 1.45, 5.5, 0);
    if (Math.abs(seed) % 2 === 0) {
      /* Platano milanese */
      cyl(src, .22, .3, 2.8, 0x6e472d, px + side * 1.35, 1.4, 2.4, 1.06, 8);
      ball(src, 1.35, 0x3fa34d, px + side * 1.35, 3.5, 2.4, 1.05);
      ball(src, .95, 0x52c462, px + side * 1.85, 4.1, 2.0, 1.05);
    }
  } else if (mi === 1) {
    /* Palma o obelisco egiziano */
    if (Math.abs(seed) % 2 === 0) {
      cyl(src, .18, .28, 4.4, 0x8a5a32, px, 2.2, 0, 1.06, 8);
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5;
        const leaf = box(src, 1.9, .14, .55, 0x3c9e47, px + Math.cos(a) * .9, 4.3, Math.sin(a) * .9, 1.05);
        leaf.rotation.set(0, -a, -.28);
      }
    } else {
      cyl(src, .18, .42, 4.2, 0xdca052, px, 2.1, 0, 1.05, 4);
      cyl(src, .02, .22, .9, 0xffd21f, px, 4.6, 0, 1.06, 4);
    }
  } else if (mi === 5) {
    /* Lampione neon o albero di ciliegio sakura */
    cyl(src, .1, .14, 5.2, 0x26263a, px, 2.6, 0, 1.06, 8);
    box(src, .24, 1.4, .24, glow(seed % 2 ? 0xff5fb0 : 0x22e8ff), px - side * .35, 4.4, 0);
    if (Math.abs(seed) % 2 === 0) {
      cyl(src, .2, .28, 2.5, 0x4f302c, px + side * 1.4, 1.25, 2.2, 1.06, 8);
      ball(src, 1.35, 0xff9ec7, px + side * 1.4, 3.2, 2.2, 1.05);
      ball(src, .9, 0xffc6df, px + side * 1.8, 3.7, 1.8, 1.05);
    }
  } else {
    /* Palo luce standard a tema */
    cyl(src, .1, .14, 5.0, 0x343848, px, 2.5, 0, 1.06, 8);
    box(src, 1.2, .14, .18, 0x343848, px - side * .55, 4.9, 0, 1.08);
    box(src, .45, .14, .22, glow(MAPS[mi].acc), px - side * .95, 4.78, 0);
  }
  return bake(src);
}

/* ---------- tunnel / portali ---------- */
function makeTunnel(mi, len = 24) {
  const g = new THREE.Group();
  const m = MAPS[mi];
  const W = WORLD.TUNNEL_W, H = WORLD.TUNNEL_H, wallT = 1.15;
  const wallCol = mi === 6 ? 0xb85a3a : mi === 5 ? 0x1c183c : mi === 1 ? 0xc98a4a : m.side;
  const trimCol = m.acc;

  const src = new THREE.Group();
  /* Pareti laterali e soffitto */
  [-1, 1].forEach(s => {
    box(src, wallT, H, len, wallCol, s * (W / 2 + wallT / 2), H / 2, 0, 1.02);
    /* Fascia luminosa/sicurezza interna */
    box(src, .08, .28, len - .5, glow(trimCol), s * (W / 2 - .06), 1.6, 0);
  });
  box(src, W + wallT * 2 + .4, 1.4, len, wallCol, 0, H + .7, 0, 1.02);

  /* Luci al neon sul soffitto */
  const nLights = Math.max(2, Math.floor(len / 7));
  for (let i = 0; i < nLights; i++) {
    const z = -len / 2 + (i + .5) * (len / nLights);
    box(src, 3.2, .16, .65, glow(mi === 5 ? 0xff5fb0 : 0xfff7d6), 0, H - .08, z);
  }

  /* Cornice frontale verso il giocatore (+Z) */
  box(src, W + wallT * 2 + .8, .48, .55, trimCol, 0, H + .06, len / 2 + .18, 1.04);
  [-1, 1].forEach(s => box(src, .45, H, .55, trimCol, s * (W / 2 + .2), H / 2, len / 2 + .18, 1.04));

  g.add(bake(src));
  /* Cartello luminoso frontale (+Z) */
  sign(g, m.sign, Math.min(6.4, W - 1.2), 1.35, '#1b1430', hex(trimCol), 0, H + .72, len / 2 + .78);
  return g;
}

/* ---------- treni e tram a tema ---------- */
function makeTrain(mi, opts = {}) {
  const L = opts.len || WORLD.TRAIN_LEN;
  const W = WORLD.TRAIN_W, H = WORLD.TRAIN_H;
  const m = MAPS[mi];
  const g = new THREE.Group();
  const staticG = new THREE.Group();
  const lights = [];

  const bodyCol = mi === 6 ? 0xff7a18 : m.train;
  const topCol = mi === 6 ? 0xfff2cf : mi === 3 ? 0xff3348 : mi === 5 ? 0xff5fb0 : m.acc;
  const winCol = (mi === 0 || mi === 4 || mi === 5) ? m.acc : 0x8fd6ff;

  /* Carrello inferiore e ruote */
  box(staticG, W * .88, .48, L * .95, 0x1e1d26, 0, .24, 0, 1.03);
  [-L * .35, 0, L * .35].forEach(z => {
    [-W * .42, W * .42].forEach(x => {
      cyl(staticG, .34, .34, .18, 0x2f313e, x, .34, z, 1.08, 12).rotation.z = Math.PI / 2;
    });
  });

  /* Scocca principale piatta sul tetto per correrci sopra facilmente */
  box(staticG, W, H - .5, L, bodyCol, 0, .48 + (H - .5) / 2, 0, 1.028);
  box(staticG, W + .06, .34, L + .04, topCol, 0, H - .17, 0, 1.022);
  box(staticG, W + .06, .18, L + .04, 0x1b1430, 0, 1.38, 0);

  /* Finestrini laterali */
  const nWin = Math.max(3, Math.floor(L / 2.2));
  for (let i = 0; i < nWin; i++) {
    const z = -L / 2 + (i + .5) * (L / nWin);
    [-1, 1].forEach(s => {
      box(staticG, .06, .92, 1.4, 0x1b1430, s * (W / 2 + .01), 2.15, z);
      box(staticG, .08, .76, 1.24, glow(winCol), s * (W / 2 + .02), 2.15, z);
    });
  }

  /* Parabrezza e frontale verso +Z (che il giocatore vede arrivando) */
  box(staticG, W - .28, 1.05, .08, 0x1b1430, 0, 2.2, L / 2 + .02);
  box(staticG, W - .42, .88, .1, glow(winCol), 0, 2.2, L / 2 + .04);

  /* Paraurti giallo-nero o fascia di sicurezza frontale */
  box(staticG, W + .06, .28, .22, mi === 6 ? 0xffcc1f : 0x1b1430, 0, .58, L / 2 + .08, 1.05);

  /* Fari anteriori luminosi */
  [-.55, .55].forEach(x => {
    const hl = ball(staticG, .18, glow(0xfff5c0), x, 1.02, L / 2 + .08, 1.15);
    hl.scale.set(1, 1, .5);
  });

  if (mi === 6) {
    /* Tram 4 Niguarda: pantografo sul tetto + faro centrale */
    ball(staticG, .2, glow(0xfff5b0), 0, 2.82, L / 2 + .08, 1.15).scale.set(1, 1, .5);
    box(staticG, .12, .25, .12, 0x343848, 0, H + .12, -L * .18, 1.08);
    box(staticG, 1.15, .06, .08, 0x1b1430, 0, H + .28, -L * .18);
  } else if (mi === 3) {
    /* Ambulanza/Tram medico: barra lampeggiante blu/rossa animabile */
    box(g, .9, .24, .32, 0x1b1430, 0, H + .12, L / 2 - 1.1, 1.08);
    const lRed = box(g, .36, .18, .28, glow(0xff2233), -.24, H + .14, L / 2 - 1.1);
    const lBlu = box(g, .36, .18, .28, glow(0x2277ff), .24, H + .14, L / 2 - 1.1);
    lights.push(lRed, lBlu);
    /* Croci rosse sulle fiancate */
    [-1, 1].forEach(s => {
      box(staticG, .06, .72, .22, 0xff2233, s * (W / 2 + .04), 1.05, 0);
      box(staticG, .06, .22, .72, 0xff2233, s * (W / 2 + .04), 1.05, 0);
    });
  } else if (mi === 5) {
    /* Muso affusolato treno Tokyo */
    const nose = box(staticG, W * .94, 1.15, .95, bodyCol, 0, 1.25, L / 2 + .35, 1.04);
    nose.rotation.x = .28;
  }

  g.add(bake(staticG));

  /* Tabella linea frontale (+Z) */
  const dest = mi === 6 ? '4 · NIGUARDA' : mi === 3 ? 'EMERGENZA' : mi === 5 ? 'DRIFT LINE' : m.sign;
  sign(g, dest, 1.55, .36, '#1b1430', mi === 6 ? '#ffd21f' : '#ffffff', 0, 2.86, L / 2 + .12);

  g.userData.lights = lights;
  g.userData.moving = !!opts.moving;
  g.userData.tick = t => {
    if (lights.length === 2) {
      const a = Math.sin(t * 14) > 0;
      lights[0].material = glow(a ? 0xff2233 : 0x551118);
      lights[1].material = glow(a ? 0x112255 : 0x3399ff);
    }
  };
  return g;
}

/* ---------- rampa per salire sui treni ---------- */
function makeRamp(mi) {
  const g = new THREE.Group();
  const W = WORLD.TRAIN_W - .06, H = WORLD.TRAIN_H, L = WORLD.RAMP_LEN;
  const sideCol = mi === 6 ? 0xff6a13 : MAPS[mi].acc;

  /* Cuneo solido: basso a +L/2 (verso il giocatore), alto a -L/2 (contro il treno) */
  const wedgeGeo = geo(`ramp_${W}_${H}_${L}`, () => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(L, 0);
    sh.lineTo(L, H);
    sh.closePath();
    const e = new THREE.ExtrudeGeometry(sh, {depth: W, bevelEnabled: false});
    e.translate(0, 0, -W / 2);
    e.rotateY(Math.PI / 2);
    e.translate(0, 0, L / 2);
    return e;
  });
  add(g, wedgeGeo, 0x383c4f, 0, 0, 0, 1.03);

  /* Superficie con frecce chevron gialle che salgono verso -Z */
  const slopeLen = Math.hypot(L, H);
  const ang = Math.atan2(H, L);
  const chevMat = tex('rampChev_' + mi, 256, 512, (ctx, cw, ch) => {
    ctx.fillStyle = '#2c2f42';
    ctx.fillRect(0, 0, cw, ch);
    const arrowCol = mi === 6 ? '#ffd21f' : hex(MAPS[mi].acc);
    ctx.fillStyle = arrowCol;
    for (let y = 30; y < ch; y += 110) {
      ctx.beginPath();
      ctx.moveTo(cw * .5, y);
      ctx.lineTo(cw * .86, y + 60);
      ctx.lineTo(cw * .68, y + 60);
      ctx.lineTo(cw * .5, y + 30);
      ctx.lineTo(cw * .32, y + 60);
      ctx.lineTo(cw * .14, y + 60);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#1b1430';
    ctx.fillRect(0, 0, 14, ch);
    ctx.fillRect(cw - 14, 0, 14, ch);
  });

  const deck = new THREE.Mesh(geo(`rdck_${W}_${slopeLen.toFixed(2)}`, () => new THREE.PlaneGeometry(W, slopeLen)), chevMat);
  deck.position.set(0, H / 2 + .035, 0);
  deck.rotation.x = -Math.PI / 2 + ang;
  g.add(deck);

  /* Sponde laterali inclinate */
  [-1, 1].forEach(s => {
    const rail = box(g, .1, .26, slopeLen, sideCol, s * (W / 2 + .04), H / 2 + .1, 0, 1.06);
    rail.rotation.x = -ang;
  });

  return bake(g);
}

/* ---------- ostacoli bassi (SALTA) ---------- */
function makeLowBarrier(mi) {
  const src = new THREE.Group();
  const kind = MAPS[mi].low;

  if (kind === 'barbell') {
    /* Bilanciere gigante con dischi verdi neon */
    [-.86, .86].forEach(x => {
      box(src, .14, .95, .28, 0x262938, x, .475, 0, 1.08);
      cyl(src, .46, .46, .16, 0x1e202b, x * .86, .76, 0, 1.07, 16).rotation.z = Math.PI / 2;
      tor(src, .34, .035, 0x2bff77, x * .86 + (x < 0 ? -.09 : .09), .76, 0).rotation.y = Math.PI / 2;
    });
    cyl(src, .055, .055, 2.05, 0xc8ced8, 0, .76, 0, 1.1, 10).rotation.z = Math.PI / 2;
  } else if (kind === 'net') {
    /* Rete da tennis bassa */
    [-.92, .92].forEach(x => cyl(src, .07, .08, 1.15, 0x222228, x, .575, 0, 1.08, 10));
    box(src, 1.84, .14, .09, 0xfff27a, 0, 1.05, 0, 1.06);
    for (let y = .22; y < .98; y += .18) box(src, 1.8, .03, .03, 0xffffff, 0, y, 0);
    for (let x = -.72; x <= .72; x += .24) box(src, .03, .88, .03, 0xffffff, x, .58, 0);
  } else if (kind === 'cart') {
    /* Carrello bagagli aeroporto */
    box(src, 1.82, .14, .82, 0xc8ced8, 0, .24, 0, 1.06);
    [-.75, .75].forEach(x => [-.3, .3].forEach(z => cyl(src, .12, .12, .1, 0x1b1430, x, .12, z, 1.1, 10).rotation.z = Math.PI / 2));
    box(src, .82, .68, .62, 0xd9352c, -.42, .65, 0, 1.06);
    box(src, .76, .74, .6, 0xffcc33, .44, .68, 0, 1.06);
    box(src, .24, .08, .12, 0x1b1430, -.42, 1.02, 0);
    box(src, .24, .08, .12, 0x1b1430, .44, 1.08, 0);
  } else if (kind === 'stretcher') {
    /* Barella ospedaliera */
    [-.72, .72].forEach(x => {
      cyl(src, .05, .05, .76, 0xc8ced8, x, .42, -.2, 1.1, 8);
      cyl(src, .05, .05, .76, 0xc8ced8, x, .42, .2, 1.1, 8);
      cyl(src, .12, .12, .08, 0x1b1430, x, .12, 0, 1.1, 10).rotation.z = Math.PI / 2;
    });
    box(src, 1.82, .22, .74, 0xffffff, 0, .86, 0, 1.06);
    box(src, .35, .14, .58, 0xff3348, -.55, 1.02, 0, 1.08);
    box(src, .55, .06, .18, 0xff3348, .2, .99, 0);
    box(src, .18, .06, .55, 0xff3348, .2, .99, 0);
  } else if (kind === 'stall') {
    /* Bancarella spezie Medina */
    box(src, 1.86, .68, .72, 0x6a4326, 0, .34, 0, 1.05);
    [[-.56,0xff6a13],[0,0xffcc1f],[.56,0x8a4bd6]].forEach(([x, col]) => {
      ball(src, .3, col, x, .84, 0, 1.07).scale.set(.95, .72, .95);
    });
  } else if (kind === 'cones') {
    /* Coni scuola guida con barra */
    [-.68, 0, .68].forEach(x => {
      box(src, .42, .08, .42, 0x1b1430, x, .04, 0, 1.05);
      cyl(src, .06, .18, .88, 0xff6a13, x, .5, 0, 1.07, 10);
      cyl(src, .1, .13, .16, 0xffffff, x, .52, 0, 0, 10);
    });
    box(src, 1.72, .12, .1, 0xff5fb0, 0, .88, 0, 1.08);
  } else {
    /* Transenna / ostacolo lavori milanese (Niguarda) */
    [-.78, .78].forEach(x => {
      box(src, .12, 1.08, .52, 0x343848, x, .54, 0, 1.06);
      ball(src, .09, glow(0xffaa1f), x, 1.14, 0, 1.2);
    });
    const strMat = tex('hurdleStrip', 256, 64, (ctx, cw, ch) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#ff6a13';
      for (let x = -40; x < cw + 40; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 24, 0); ctx.lineTo(x + 8, ch); ctx.lineTo(x - 16, ch); ctx.closePath(); ctx.fill();
      }
    });
    box(src, 1.84, .34, .14, strMat, 0, .9, 0, 1.06);
    box(src, 1.84, .2, .12, 0xff6a13, 0, .44, 0, 1.06);
  }
  return bake(src);
}

/* ---------- ostacoli alti (SCIVOLA) ---------- */
function makeHighBarrier(mi) {
  const g = new THREE.Group();
  const src = new THREE.Group();
  const m = MAPS[mi];
  const barCol = mi === 6 ? 0xff6a13 : m.acc;
  const H0 = WORLD.HIGH_CLEAR;
  const H1 = WORLD.HIGH_TOP;
  const midY = (H0 + H1) / 2;

  /* Pali laterali */
  [-.98, .98].forEach(x => {
    box(src, .16, H1 + .05, .16, 0x2b2e3d, x, (H1 + .05) / 2, 0, 1.07);
    box(src, .34, .12, .34, 0x1b1430, x, .06, 0, 1.06);
  });

  /* Cartello/barra alta sospesa */
  box(src, 2.02, H1 - H0, .28, barCol, 0, midY, 0, 1.04);
  box(src, 1.98, .16, .34, 0x1b1430, 0, H0 + .06, 0);

  g.add(bake(src));

  /* Frecce "scivola sotto" verso il giocatore (+Z) */
  const sMat = tex('slideSign_' + mi, 256, 192, (ctx, cw, ch) => {
    ctx.fillStyle = '#1b1430'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = hex(barCol); ctx.lineWidth = 10; ctx.strokeRect(8, 8, cw - 16, ch - 16);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '900 38px Nunito,Arial,sans-serif';
    ctx.fillText('SCIVOLA', cw / 2, 56);
    ctx.fillStyle = hex(barCol);
    [-64, 0, 64].forEach(dx => {
      const cx = cw / 2 + dx;
      ctx.beginPath();
      ctx.moveTo(cx - 22, 92); ctx.lineTo(cx + 22, 92); ctx.lineTo(cx, 152);
      ctx.closePath(); ctx.fill();
    });
  });
  const plate = new THREE.Mesh(geo('hiPlate', () => new THREE.PlaneGeometry(1.8, 1.25)), sMat);
  plate.position.set(0, midY + .06, .16);
  g.add(plate);

  return g;
}

/* ---------- monete e power-up ---------- */
function makeCoin() {
  const g = new THREE.Group();
  const face = tex('coinFace', 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ffcc1f'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d98a00'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(64, 64, 48, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1b1430'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 66px Nunito,Arial,sans-serif'; ctx.fillText('€', 64, 68);
  });
  const disc = cyl(g, .36, .36, .1, 0xffaa00, 0, 0, 0, 1.12, 16);
  disc.rotation.x = Math.PI / 2;
  [-1, 1].forEach(s => {
    const f = new THREE.Mesh(geo('cFace', () => new THREE.CircleGeometry(.34, 16)), face);
    f.position.z = s * .056;
    if (s < 0) f.rotation.y = Math.PI;
    g.add(f);
  });
  return g;
}

function makePickup(type) {
  const info = ICON[type] || ICON.magnet;
  const col = info[0], label = info[1];
  const g = new THREE.Group();

  /* Anello esterno rotante */
  const ring = tor(g, .56, .06, glow(col), 0, 0, 0);
  g.userData.ring = ring;

  if (type === 'magnet') {
    const u = new THREE.Group();
    tor(u, .26, .085, 0xff3348, 0, .02, 0).rotation.z = Math.PI;
    /* Nascondi arco inferiore? Meglio forma a U pulita */
    u.clear();
    [-.2, .2].forEach(x => {
      box(u, .14, .34, .14, 0xff3348, x, .06, 0, 1.1);
      box(u, .15, .14, .15, 0xe8edf2, x, .26, 0, 1.1);
    });
    box(u, .54, .14, .14, 0xff3348, 0, -.12, 0, 1.1);
    g.add(u);
  } else if (type === 'jet') {
    [-.16, .16].forEach(x => {
      cyl(g, .1, .1, .38, 0xff6a13, x, .02, 0, 1.1, 12);
      cyl(g, .02, .1, .16, 0xc8ced8, x, .29, 0, 1.1, 12);
      cyl(g, .08, .01, .18, glow(0x63c8ff), x, -.26, 0, 0, 10);
    });
  } else if (type === 'boots') {
    box(g, .42, .12, .24, 0xffffff, -.02, -.16, 0, 1.1);
    box(g, .24, .28, .22, 0x38e08a, .08, .04, 0, 1.1);
    box(g, .2, .12, .2, 0x38e08a, -.1, -.04, 0, 1.1);
    box(g, .24, .06, .06, glow(0xffd21f), .08, .12, .12);
  } else {
    /* Badge circolare x2 o Zaino +1 */
    cyl(g, .34, .34, .14, col, 0, 0, 0, 1.12, 16).rotation.x = Math.PI / 2;
    sign(g, label, .56, .34, null, '#ffffff', 0, 0, .09);
    sign(g, label, .56, .34, null, '#ffffff', 0, 0, -.09).rotation.y = Math.PI;
  }

  g.userData.type = type;
  g.userData.tick = t => {
    ring.rotation.x = t * 2.4;
    ring.rotation.y = t * 1.9;
  };
  return g;
}

/* ---------- inseguitore: Il Controllore ---------- */
function makeChaser() {
  const root = new THREE.Group();
  const ht = 1.03;
  const hips = new THREE.Group();
  hips.position.y = .92 * ht;
  hips.scale.setScalar(ht);
  root.add(hips);

  const navy = 0x1a305e, dark = 0x141826, skin = 0xe3b18d, vest = 0xe6f02e, red = 0xd62b2b, gold = 0xffd21f;

  /* Gambe */
  const legs = [-1, 1].map(s => {
    const h = new THREE.Group(); h.position.set(s * .17, 0, 0); hips.add(h);
    seg(h, .145, .12, .42, navy);
    const k = new THREE.Group(); k.position.y = -.42; h.add(k);
    seg(k, .115, .085, .4, navy);
    const f = new THREE.Group(); f.position.y = -.42; k.add(f);
    ball(f, .13, dark, 0, 0, -.06, 1.1).scale.set(1, .72, 1.6);
    box(f, .24, .05, .4, 0x262936, 0, -.075, -.06, 1.06);
    return {h, k};
  });
  ball(hips, .22, navy, 0, .03, 0, 1.06).scale.set(1.3, .78, 1);

  /* Busto con divisa e giubbotto rifrangente */
  const torso = new THREE.Group(); hips.add(torso);
  cyl(torso, .29, .24, .64, navy, 0, .33, 0, 1.06, 20).scale.set(1.08, 1, .76);
  /* Gilet giallo ATM */
  cyl(torso, .305, .255, .42, vest, 0, .32, 0, 1.05, 20).scale.set(1.08, 1, .76);
  cyl(torso, .312, .29, .06, 0xe8edf2, 0, .2, 0, 0, 20).scale.set(1.08, 1, .76);
  /* Camicia + cravatta */
  box(torso, .16, .24, .05, 0xffffff, 0, .52, -.21);
  box(torso, .06, .22, .06, red, 0, .48, -.22);
  /* Distintivo sul petto e scritta retro */
  ball(torso, .048, gold, -.14, .46, -.23, 1.15);
  sign(torso, 'ATM', .36, .16, null, '#1b1430', 0, .42, .235);
  /* Collo */
  cyl(torso, .11, .125, .14, skin, 0, .69, 0, 1.07);

  /* Braccia */
  const arms = [-1, 1].map(s => {
    const u = new THREE.Group(); u.position.set(s * .35, .52, 0); torso.add(u);
    seg(u, .105, .082, .33, navy);
    const e = new THREE.Group(); e.position.y = -.33; u.add(e);
    seg(e, .082, .065, .28, navy);
    const hand = new THREE.Group(); hand.position.y = -.31; e.add(hand);
    ball(hand, .08, skin, 0, 0, 0, 1.1);
    return {u, e, hand, s};
  });

  /* Lettore biglietti in mano destra */
  const scanner = new THREE.Group();
  scanner.position.set(0, -.04, -.08);
  box(scanner, .1, .2, .05, 0x222533, 0, 0, 0, 1.15);
  box(scanner, .07, .09, .06, glow(0x38e08a), 0, .03, -.01);
  arms[1].hand.add(scanner);

  /* Testa con baffoni e berretto da controllore */
  const head = new THREE.Group(); head.position.y = 1.0; torso.add(head);
  const skull = new THREE.Group(); skull.scale.set(1.03, 1.02, .98); head.add(skull);
  ball(skull, HR, skin, 0, 0, 0, 1.05);
  [-1, 1].forEach(s => {
    const ear = ball(skull, .075, skin, s * HR * .98, -.02, .02, 1.1);
    ear.scale.set(.55, 1.05, .8);
    /* Occhi severi */
    const p = surf(s * .12, .03, .01);
    ball(skull, .065, 0xffffff, p.x, p.y, p.z).scale.set(1, .86, .45);
    ball(skull, .035, 0x1a1412, p.x, p.y, p.z - .025).scale.set(1, 1, .45);
    tube(skull, 'cbrow' + s, [surf(s * .04, .12, .03), surf(s * .12, .155, .032), surf(s * .21, .18, .02)], .028, 0x2e2018);
  });
  ball(skull, .068, skin, 0, -.06, -HR + .01, 1.08);
  /* Baffi folti */
  [-1, 1].forEach(s => {
    const mu = ball(skull, .065, 0x3b2a1e, s * .075, -.14, -HR + .035, 1.12);
    mu.scale.set(1.35, .62, .65);
    mu.rotation.z = -s * .26;
  });

  /* Cappello con visiera e stemma oro */
  shell(skull, 'chcap', HR * 1.04, (x, y) => y > .22, navy, 1.03);
  cyl(skull, HR * 1.08, HR * 1.05, .14, navy, 0, .28, 0, 1.05, 24);
  const visor = box(skull, .44, .035, .28, dark, 0, .21, -.36, 1.08);
  visor.rotation.x = .2;
  ball(skull, .055, gold, 0, .3, -HR - .03, 1.15).scale.set(1, 1, .4);

  return {root, hips, torso, head, legs, arms, ht};
}

function animateChaser(ch, t, mode = 'run') {
  const s = Math.sin(t * 13.5), co = Math.cos(t * 13.5);
  if (mode === 'run') {
    ch.hips.position.y = (.86 + Math.abs(co) * .09) * ch.ht;
    ch.torso.rotation.x = -.28;
    ch.head.rotation.x = .18;
    ch.legs.forEach((l, i) => {
      const q = i ? -1 : 1;
      l.h.rotation.x = s * q * .9 + .12;
      l.k.rotation.x = -.22 - Math.max(0, co * q) * 1.4;
    });
    ch.arms[0].u.rotation.x = -s * .85;
    ch.arms[0].e.rotation.x = .95;
    /* Braccio destro proteso in avanti col lettore */
    ch.arms[1].u.rotation.x = .95 + Math.sin(t * 6) * .12;
    ch.arms[1].e.rotation.x = .35;
  } else if (mode === 'catch') {
    ch.hips.position.y = .92 * ch.ht;
    ch.torso.rotation.x = -.15;
    ch.head.rotation.x = .08;
    ch.legs.forEach(l => { l.h.rotation.x = 0; l.k.rotation.x = 0; });
    ch.arms[0].u.rotation.x = 1.15;
    ch.arms[0].e.rotation.x = .2;
    ch.arms[1].u.rotation.x = 1.25;
    ch.arms[1].e.rotation.x = .2;
  } else {
    ch.hips.position.y = (.9 + Math.sin(t * 2.5) * .01) * ch.ht;
    ch.torso.rotation.x = 0;
    ch.head.rotation.x = 0;
    ch.legs.forEach(l => { l.h.rotation.x = 0; l.k.rotation.x = 0; });
    ch.arms.forEach(a => { a.u.rotation.x = 0; a.e.rotation.x = .2; });
  }
}

/* ---------- particelle ambientali e pacchetto tema ---------- */
function makeAmbientParticle(mi) {
  const col = [0x2bff77,0xffd27a,0xffffff,0xeef6ff,0x22e8ff,0xff9ec7,0xfff3c4][mi];
  const g = mi === 5
    ? geo('pet', () => new THREE.CircleGeometry(.14, 5))
    : mi === 0 || mi === 4
    ? geo('dcube', () => new THREE.BoxGeometry(.16, .16, .16))
    : geo('mote', () => new THREE.SphereGeometry(.11, 6, 6));
  const m = new THREE.Mesh(g, glow(col));
  m.material = mats['amb' + mi] || (mats['amb' + mi] = new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .8, side: THREE.DoubleSide}));
  return m;
}

function makeWorldTheme(mi) {
  return {
    map: MAPS[mi],
    fogColor: MAPS[mi].sky,
    fogNear: mi === 5 || mi === 0 ? 48 : 56,
    fogFar: mi === 5 || mi === 0 ? 132 : 148,
    ambientCol: mi === 5 ? 0xb4b8ff : mi === 0 ? 0xaee6c8 : mi === 4 ? 0xd9a8ff : 0xffffff,
    ambientInt: mi === 5 ? .65 : mi === 0 ? .7 : .78,
    sunCol: mi === 1 ? 0xffdf9e : mi === 2 ? 0xffc699 : mi === 5 ? 0xff9ad6 : 0xfff8e6,
    sunInt: mi === 5 ? .7 : .95
  };
}

Object.assign(NR, {
  WORLD,
  repeatTex, makeGroundTex, makeSideTex, makeFacadeMat, makeBannerMat,
  makeSkyBackdrop, makeHorizon, makeTrackSegment,
  makeBuilding, makeSideProp, makeTunnel,
  makeTrain, makeRamp, makeLowBarrier, makeHighBarrier,
  makeCoin, makePickup, makeChaser, animateChaser,
  makeAmbientParticle, makeWorldTheme
});
})();
