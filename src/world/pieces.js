// All 19 non-hero papercraft piece families for Synergy · La place des échanges (DESIGN_SPEC.md §3).
// Every print is a layered paper collage (3–5 Synergy inks, bold countable motifs, lit lip + warm drop shadow).

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, layeredCard, platform, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { INK, WORLD } from '../data/palette.js';

const H_UNIT = WORLD.heroHeight; // 3.6

/** Scalloped roof shingle rows in layered paper (3–4 rows, lit lips, Synergy ink). */
function paintShingles(P, region, baseColor, rows = 3) {
  const { x0, x1, y0, y1 } = region;
  const w = x1 - x0, h = y1 - y0, rh = h / rows;
  const cols = Math.max(4, Math.round(w / (rh * 0.9)));
  const sw = w / cols;
  for (let row = 0; row < rows; row++) {
    const yb = y0 + row * rh;
    const tone = row % 2 === 0 ? baseColor : P2.shade(baseColor, -0.11);
    const off = (row % 2) * sw * 0.5;
    P.layer((g) => {
      g.beginPath();
      g.moveTo(x0 - sw, y1 + 0.5);
      g.lineTo(x1 + sw, y1 + 0.5);
      g.lineTo(x1 + sw, yb + rh * 0.28);
      for (let c = cols + 1; c >= -1; c--) {
        const cx = x0 + c * sw + off;
        g.quadraticCurveTo(cx - sw * 0.5, yb - rh * 0.22, cx - sw, yb + rh * 0.28);
      }
      g.closePath();
      g.fill();
    }, tone, { rim: 0.55, lip: 0.75, depth: 0.85, shadowColor: P2.rgba(INK.lie, 0.36) });
  }
}

/** Framed recessed window with subtle warm amber panes. */
function paintWindow(P, cx, cy, w, h, { frame = INK.lie, pane = P2.mix(INK.miel, INK.ivoire, 0.45), glow = true, panes = 2 } = {}) {
  const fr = Math.min(w, h) * 0.14;
  P.layer((g) => {
    g.fillRect(cx - w / 2 - fr, cy - fr, w + 2 * fr, h + 2 * fr);
  }, frame, { lip: 0.75, depth: 0.75, shadowColor: P2.rgba(INK.lie, 0.38) });
  P.draw((g) => {
    g.fillStyle = pane;
    g.fillRect(cx - w / 2, cy, w, h);
    g.fillStyle = frame;
    if (panes >= 2) g.fillRect(cx - fr * 0.28, cy, fr * 0.56, h);
    g.fillRect(cx - w / 2, cy + h * 0.48, w, fr * 0.52);
  });
  if (glow) {
    P.glow((gc) => {
      gc.fillRect(cx - w / 2 + 0.02, cy + 0.02, w - 0.04, h - 0.04);
    });
  }
}

/** Helper to draw a simple almond leaf shape in 2D shape units. */
function drawAlmond(g, x, y, len, ang, ratio = 0.38) {
  const ca = Math.cos(ang), sa = Math.sin(ang), w = len * ratio;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + ca * len * 0.5 - sa * w, y + sa * len * 0.5 + ca * w, x + ca * len, y + sa * len);
  g.quadraticCurveTo(x + ca * len * 0.5 + sa * w, y + sa * len * 0.5 - ca * w, x, y);
  g.fill();
}

// ================================================================================================================
// 01 · PANNEAU D'AFFICHAGE (Focal Landmark — north edge (0, -7), facing +z)
// ================================================================================================================
export function buildNoticeboard({ paper, tasks, seed = WORLD.seed + 1 }) {
  const group = new THREE.Group();
  group.name = 'panneau-affichage';

  const base = {
    paper,
    thickness: 0.08,
    edgeWidth: 0.055,
    pxPerUnit: 56,
    effects: 1,
  };

  // Paint timber with 2 wood knots & horizontal grain (Lie / Chanvre / Ivoire)
  const paintTimber = (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(INK.chanvre, 0.08), P2.shade(INK.chanvre, -0.18), 0.35);
    P.felt(0.8);
    P.marks('hatch', { color: INK.lie, alpha: 0.22, size: 0.06, angle: 0.04 });
    // Two distinct wood knots
    P.layer((g) => {
      for (let i = 0; i < 2; i++) {
        const kx = box.x0 + box.w * (0.28 + i * 0.44 + (r() - 0.5) * 0.08);
        const ky = box.y0 + box.h * (0.3 + i * 0.38);
        g.beginPath();
        g.ellipse(kx, ky, box.w * 0.14, box.h * 0.045, 0.1, 0, Math.PI * 2);
        g.fill();
      }
    }, P2.shade(INK.lie, 0.1), { lip: 0.55, depth: 0.55 });
    P.innerShade(INK.lie, { alpha: 0.28, blurPx: 8 });
  };

  // 1. Two prismFold timber posts at local x = ±3.7 (footprint 0.52 × 0.52, height 5.32)
  const postFP = [[-0.26, -0.26], [0.26, -0.26], [0.26, 0.26], [-0.26, 0.26]];
  const postL = prismFold(postFP, {
    h: 5.32, roof: 'flat', paper, seed: seed + 1, center: true,
    paints: { wall: paintTimber, roof: paintTimber },
    print: { pxPerUnit: 44, effects: 1 },
  });
  postL.position.set(-3.7, 0, 0);
  const postR = prismFold(postFP, {
    h: 5.32, roof: 'flat', paper, seed: seed + 5, center: true,
    paints: { wall: paintTimber, roof: paintTimber },
    print: { pxPerUnit: 44, effects: 1 },
  });
  postR.position.set(3.7, 0, 0);

  // 2. Main timber-framed cork board panel: y = 1.15..4.85 (h = 3.7), width = 7.4 (usable 7.2 × 3.7)
  const boardW = 7.4, boardH = 3.7, boardY0 = 1.15;
  const paintCork = (P) => {
    const { box } = P;
    // Outer Chanvre/Lie timber frame
    P.gradient(P2.shade(INK.chanvre, 0.04), P2.shade(INK.chanvre, -0.18), 0.3);
    P.felt(0.85);
    const pad = 0.28;
    // Inner cork face
    P.layer([
      [box.x0 + pad, box.y0 + pad],
      [box.x1 - pad, box.y0 + pad],
      [box.x1 - pad, box.y1 - pad],
      [box.x0 + pad, box.y1 - pad],
    ], P2.mix(INK.chanvre, INK.sable, 0.42), { lip: 0.7, depth: 0.85, shadowColor: P2.rgba(INK.lie, 0.4) });
    P.marks('dot', {
      color: INK.lie, alpha: 0.26, size: 0.035, density: 1.1,
      region: { x0: box.x0 + pad, x1: box.x1 - pad, y0: box.y0 + pad, y1: box.y1 - pad },
    });
    // Subtle Synergy header strip painted on top timber beam
    P.layer([
      [box.x0 + pad, box.y1 - pad],
      [box.x1 - pad, box.y1 - pad],
      [box.x1 - pad, box.y1 - 0.04],
      [box.x0 + pad, box.y1 - 0.04],
    ], INK.acier, { lip: 0.55, depth: 0.5 });
    P.innerShade(INK.lie, { alpha: 0.26, blurPx: 8 });
  };
  const boardPanel = makeCard(P2.shape.rect(boardW, boardH), {
    ...base, seed: seed + 11, paint: paintCork, folds: [],
  });
  boardPanel.name = 'panneau-cork';
  boardPanel.position.set(0, boardY0, 0.06);

  // 3. Thirteen distinct miniature cut-paper cards mounted on the cork face at exact §4 positions & tilts
  const usableW = 6.72, usableH = 3.06;
  const miniCards = new THREE.Group();
  miniCards.name = 'panneau-13-billets';
  const taskList = Array.isArray(tasks) && tasks.length ? tasks : Array.from({ length: 13 }, (_, i) => ({
    number: String(i + 1).padStart(2, '0'),
    pin: { x: 12 + (i % 5) * 19, y: 18 + Math.floor(i / 5) * 32, angle: (i % 2 ? 2 : -2) },
    phaseTab: { color: INK.acier },
    stamp: { border: INK.sauge },
  }));

  taskList.forEach((task, idx) => {
    const mw = usableW * 0.155;
    const mh = usableH * 0.245;
    const tabCol = task.phaseTab?.color || INK.acier;
    const stampCol = task.stamp?.border || INK.sauge;
    const isPin = idx % 2 === 0;
    const mCard = makeCard(P2.shape.rect(mw, mh), {
      paper,
      thickness: 0.032,
      edgeWidth: 0.022,
      pxPerUnit: 72,
      seed: seed + 30 + idx,
      back: 'kraft',
      folds: [],
      contact: { amount: 0, height: 0 },
      paint: (P) => {
        const { box } = P;
        P.fill(INK.ivoire);
        P.felt(0.35);
        // Phase tab strip at top
        P.layer([
          [box.x0, box.y1 - box.h * 0.22],
          [box.x1, box.y1 - box.h * 0.22],
          [box.x1, box.y1],
          [box.x0, box.y1],
        ], tabCol, { lip: 0.5, depth: 0.45 });
        // Printed miniature text lines + status stamp dot
        P.draw((g) => {
          g.fillStyle = P2.rgba(INK.encre, 0.65);
          g.fillRect(box.x0 + box.w * 0.14, box.y0 + box.h * 0.55, box.w * 0.68, box.h * 0.075);
          g.fillStyle = P2.rgba(INK.encre, 0.4);
          g.fillRect(box.x0 + box.w * 0.14, box.y0 + box.h * 0.40, box.w * 0.52, box.h * 0.055);
          // Status stamp mark
          g.fillStyle = stampCol;
          g.fillRect(box.x0 + box.w * 0.14, box.y0 + box.h * 0.14, box.w * 0.34, box.h * 0.12);
          // Pin or washi tape at top center
          if (isPin) {
            g.fillStyle = INK.tuile;
            g.beginPath();
            g.arc(0, box.y1 - box.h * 0.11, box.w * 0.085, 0, Math.PI * 2);
            g.fill();
          } else {
            g.fillStyle = P2.rgba(INK.sable, 0.85);
            g.fillRect(-box.w * 0.18, box.y1 - box.h * 0.16, box.w * 0.36, box.h * 0.13);
          }
        });
      },
    });
    const lx = ((task.pin.x / 100) - 0.5) * usableW;
    const ly = boardY0 + 0.30 + (1 - task.pin.y / 100) * usableH - mh * 0.5;
    mCard.position.set(lx, ly, 0.13 + (idx % 3) * 0.006);
    mCard.rotation.z = -(task.pin.angle * Math.PI) / 180;
    miniCards.add(mCard);
  });

  // 4. Pitched Acier shingle roof (boxFold resting on top beam y = 4.92, peak at y = 6.66)
  const roofNode = boxFold({
    w: 7.7,
    d: 1.4,
    wallH: 0.24,
    roofH: 1.50,
    overhang: 0.35,
    paper,
    seed: seed + 70,
    thickness: 0.08,
    paints: {
      front: (P) => {
        P.fill(INK.lie);
        P.felt(0.6);
        P.marks('rivet', { color: INK.ivoire, alpha: 0.45, size: 0.08 });
      },
      gable: (P) => {
        P.gradient(P2.shade(INK.acier, 0.05), P2.shade(INK.acier, -0.2), 0.3);
        P.felt(0.75);
      },
      roof: (P) => {
        P.gradient(P2.shade(INK.acier, 0.12), P2.shade(INK.acier, -0.14), 0);
        P.felt(0.8);
        paintShingles(P, P.box, INK.acier, 3);
        // Pale Ivory/Brume ridge cap
        P.layer((g) => g.fillRect(P.box.x0 - 0.5, P.box.y1 - P.box.h * 0.12, P.box.w + 1, P.box.h * 0.14), INK.brume, { lip: 0.8, depth: 0.7 });
      },
    },
    print: { pxPerUnit: 52, effects: 1 },
  });
  roofNode.position.set(0, 5.20, 0.65);

  // 5. Hanging warm Miel lantern on the right eave (x = +4.12, y = 4.42, outside cork)
  const lanternGroup = new THREE.Group();
  lanternGroup.name = 'panneau-lanterne';
  lanternGroup.position.set(4.12, 4.42, 0.42);

  // Bracket arm
  const bracket = makeCard(P2.shape.rect(0.55, 0.12), {
    paper, thickness: 0.05, edgeWidth: 0.02, pxPerUnit: 52, seed: seed + 88, folds: [],
    paint: (P) => { P.fill(INK.encre); P.felt(0.4); },
  });
  bracket.position.set(-0.22, 0.68, 0);

  // Prismatic lantern body (4-sided prism with glowing Miel panes)
  const lanternFP = P2.shape.ngon(4, 0.30);
  const lanternBody = prismFold(lanternFP, {
    h: 0.66,
    roof: 'pyramid',
    roofH: 0.28,
    paper,
    seed: seed + 90,
    center: true,
    paints: {
      wall: (P) => {
        const { box } = P;
        P.fill(INK.encre);
        P.felt(0.5);
        P.layer([
          [box.x0 + 0.07, box.y0 + 0.08],
          [box.x1 - 0.07, box.y0 + 0.08],
          [box.x1 - 0.07, box.y1 - 0.08],
          [box.x0 + 0.07, box.y1 - 0.08],
        ], INK.miel, { lip: 0.5, depth: 0.5 });
        P.glow((gc) => {
          gc.fillRect(box.x0 + 0.08, box.y0 + 0.09, box.w - 0.16, box.h - 0.18);
        });
      },
      roof: (P) => {
        P.gradient(P2.shade(INK.acier, 0.08), P2.shade(INK.acier, -0.2), 0.2);
        P.felt(0.6);
      },
    },
    print: { pxPerUnit: 64, effects: 1 },
  });
  lanternGroup.add(bracket, lanternBody);

  // Soft warm PointLight inside the lantern (subtle, never washes text)
  const lanternLight = new THREE.PointLight(INK.miel, 0.35, 9, 1.4);
  lanternLight.position.set(4.12, 4.45, 0.8);
  group.add(lanternLight);

  // Collect glow setters for smooth 0.15 -> 0.65 proximity brightening
  const glowSetters = [];
  lanternBody.traverse((o) => { if (o.userData.setGlow) glowSetters.push(o.userData.setGlow); });
  const setLanternGlow = (v) => {
    for (const fn of glowSetters) fn(v);
    lanternLight.intensity = 0.2 + v * 2.4;
  };
  setLanternGlow(0.15);

  // 6. Generous invisible click target covering the entire noticeboard
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 7.0, 2.2),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.name = 'panneau-hit';
  hitMesh.position.set(0.2, 3.4, 0.2);
  hitMesh.userData.interactiveBoard = true;

  group.add(postL, postR, boardPanel, miniCards, roofNode, lanternGroup, hitMesh);

  // Coordinate folding: legs & board rise together, roof closes last (no paper passes through roof)
  group.userData.follow = (p) => {
    postL.userData.follow?.(p);
    postR.userData.follow?.(p);
    roofNode.userData.follow?.(p);
    lanternBody.userData.follow?.(p);
  };
  group.userData.follow(1);

  return { group, hitMesh, setLanternGlow };
}

// ================================================================================================================
// 03 · STUDIO DE RÉPÉTITION (North-west (-13, -12), boxFold + prismFold chimney)
// ================================================================================================================
export function buildRehearsalStudio({ paper, seed = WORLD.seed + 30 }) {
  const g = new THREE.Group();
  g.name = 'studio-repetition';
  const w = 8.0, d = 6.0, wallH = 5.4, roofH = 3.5;

  const paintFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(INK.ivoire, 0.04), P2.mix(INK.ivoire, INK.sable, 0.35), 0.4);
    P.felt(0.85);
    // Darker Lie plinth
    P.layer([[box.x0 - 0.5, box.y0 - 0.5], [box.x1 + 0.5, box.y0 - 0.5], [box.x1 + 0.5, box.y0 + wallH * 0.14], [box.x0 - 0.5, box.y0 + wallH * 0.14]], P2.mix(INK.lie, INK.chanvre, 0.35), { lip: 0.7, depth: 0.75 });
    // 4 acoustic relief rectangles on the upper facade
    P.layer((gg) => {
      for (let i = 0; i < 4; i++) {
        const ax = box.x0 + box.w * (0.14 + i * 0.2);
        gg.fillRect(ax, box.y0 + wallH * 0.74, box.w * 0.13, wallH * 0.14);
      }
    }, P2.mix(INK.ardoise, INK.brume, 0.4), { lip: 0.7, depth: 0.7 });
    // 2 recessed studio windows
    paintWindow(P, -w * 0.24, wallH * 0.38, 1.45, 1.35, { frame: INK.lie, pane: P2.mix(INK.miel, INK.ivoire, 0.42) });
    paintWindow(P,  w * 0.24, wallH * 0.38, 1.45, 1.35, { frame: INK.lie, pane: P2.mix(INK.miel, INK.ivoire, 0.42) });
    // Acier studio door in center
    P.layer([[-0.72, 0], [0.72, 0], [0.72, wallH * 0.48], [-0.72, wallH * 0.48]], INK.acier, { rim: 0.7, lip: 0.7, depth: 0.8 });
    // 3-stripe Tuile/Ivoire awning above door
    const awY = wallH * 0.54, awW = 2.6, awH = 0.65;
    P.layer((gg) => {
      for (let i = 0; i < 3; i++) {
        gg.fillStyle = i % 2 === 0 ? INK.tuile : INK.ivoire;
        gg.fillRect(-awW / 2 + i * (awW / 3), awY, awW / 3, awH);
      }
    }, INK.tuile, { lip: 0.8, depth: 0.9 });
    P.innerShade(INK.lie, { alpha: 0.28, blurPx: 10 });
  };

  const paintGable = (P) => {
    const { box } = P;
    P.gradient(P2.mix(INK.ivoire, INK.sable, 0.15), P2.mix(INK.ivoire, INK.sable, 0.4), 0.3);
    P.felt(0.85);
    P.marks('brick', { color: INK.lie, alpha: 0.14, size: 0.08 });
    paintWindow(P, box.x0 + box.w * 0.5, wallH * 0.45, 1.2, 1.2, { frame: INK.lie });
    P.innerShade(INK.lie, { alpha: 0.28, blurPx: 10 });
  };

  const paintRoof = (P) => {
    P.gradient(P2.shade(INK.tuile, 0.08), P2.shade(INK.tuile, -0.14), 0);
    P.felt(0.8);
    paintShingles(P, P.box, INK.tuile, 4);
    P.layer((gg) => gg.fillRect(P.box.x0 - 0.5, P.box.y1 - P.box.h * 0.09, P.box.w + 1, P.box.h * 0.1), INK.lie, { lip: 0.6 });
  };

  const house = boxFold({
    w, d, wallH, roofH, overhang: 0.35, paper, seed,
    paints: { front: paintFront, gable: paintGable, roof: paintRoof },
    print: { pxPerUnit: 42, effects: 1 },
  });

  // Folded prism chimney on the studio ridge (with flashing + smoke emitter anchor)
  const chimFP = [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]];
  const chimney = prismFold(chimFP, {
    h: 2.1, roof: 'flat', paper, seed: seed + 19, center: true,
    paints: {
      wall: (P) => {
        P.gradient(P2.shade(INK.tuile, -0.05), INK.lie, 0.2);
        P.felt(0.75);
        P.marks('brick', { color: INK.ivoire, alpha: 0.28, size: 0.14 });
        // Folded Acier flashing at base
        P.layer([[P.box.x0, 0], [P.box.x1, 0], [P.box.x1, 0.35], [P.box.x0, 0.35]], INK.acier, { lip: 0.6, depth: 0.6 });
      },
      roof: (P) => { P.fill(INK.encre); P.felt(0.5); },
    },
    print: { pxPerUnit: 40, effects: 1 },
  });
  chimney.position.set(-2.2, -0.4, -0.2);
  house.userData.ridge.add(chimney);

  const smokeAnchor = new THREE.Object3D();
  smokeAnchor.position.set(0, 2.25, 0);
  chimney.add(smokeAnchor);

  g.add(house);
  g.userData.follow = (p) => { house.userData.follow?.(p); chimney.userData.follow?.(p); };
  g.userData.follow(1);
  return { group: g, smokeAnchor, height: wallH + roofH };
}

// ================================================================================================================
// 04 · ATELIER D'IMPRESSION (East (18, 3), boxFold with toothed roof edge & poster motifs)
// ================================================================================================================
export function buildPrintWorkshop({ paper, seed = WORLD.seed + 40 }) {
  const w = 6.8, d = 5.2, wallH = 4.8, roofH = 2.9;
  const node = boxFold({
    w, d, wallH, roofH, overhang: 0.3, paper, seed,
    paints: {
      front: (P) => {
        const { box } = P;
        P.gradient(P2.mix(INK.brume, INK.ivoire, 0.45), P2.mix(INK.brume, INK.ardoise, 0.25), 0.35);
        P.felt(0.85);
        // 2 nested graphic poster shapes on wall
        P.layer([[-2.3, 1.3], [-0.7, 1.3], [-0.7, 3.6], [-2.3, 3.6]], INK.ivoire, { rim: 0.6, lip: 0.7, depth: 0.7 });
        P.layer([[-2.0, 1.7], [-1.0, 1.7], [-1.0, 3.1], [-2.0, 3.1]], INK.tuile, { lip: 0.6, depth: 0.6 });
        // Transom atelier windows
        paintWindow(P, 1.5, 2.1, 2.1, 1.7, { frame: INK.encre, pane: P2.mix(INK.miel, INK.ivoire, 0.5) });
        // Ink roller signboard
        P.layer([[-1.2, 4.0], [1.2, 4.0], [1.2, 4.48], [-1.2, 4.48]], INK.encre, { lip: 0.65, depth: 0.7 });
        P.draw((g) => {
          g.fillStyle = INK.tuile;
          g.fillRect(-0.85, 4.14, 1.7, 0.2);
        });
        P.innerShade(INK.lie, { alpha: 0.26, blurPx: 10 });
      },
      gable: (P) => {
        P.gradient(P2.mix(INK.brume, INK.ivoire, 0.35), INK.ardoise, 0.4);
        P.felt(0.8);
        P.marks('panel', { color: INK.encre, alpha: 0.16, size: 0.1 });
        P.innerShade(INK.lie, { alpha: 0.25, blurPx: 8 });
      },
      roof: (P) => {
        P.gradient(P2.shade(INK.ardoise, 0.08), P2.shade(INK.ardoise, -0.18), 0);
        P.felt(0.8);
        paintShingles(P, P.box, INK.ardoise, 3);
        // 3 toothed roof-edge scallops in Encre
        P.layer((g) => {
          for (let i = 0; i < 3; i++) {
            const x = P.box.x0 + P.box.w * (0.2 + i * 0.3);
            g.beginPath();
            g.moveTo(x - 0.45, P.box.y0);
            g.lineTo(x, P.box.y0 + 0.45);
            g.lineTo(x + 0.45, P.box.y0);
            g.closePath();
            g.fill();
          }
        }, INK.encre, { lip: 0.5, depth: 0.6 });
      },
    },
    print: { pxPerUnit: 40, effects: 1 },
  });
  return { group: node, height: wallH + roofH };
}

// ================================================================================================================
// 05 · KIOSQUE À VINYLES (West (-17, -4), 6-sided prismFold + pyramid roof)
// ================================================================================================================
export function buildVinylKiosk({ paper, seed = WORLD.seed + 50 }) {
  const fp = P2.shape.ngon(6, 2.75);
  const node = prismFold(fp, {
    h: 3.9,
    roof: 'pyramid',
    roofH: 2.4,
    paper,
    seed,
    center: true,
    paints: {
      wall: (P) => {
        const { box } = P;
        const cx = (box.x0 + box.x1) / 2;
        P.gradient(P2.shade(INK.ivoire, 0.04), P2.mix(INK.ivoire, INK.sable, 0.3), 0.3);
        P.felt(0.8);
        // Acier counter base
        P.layer([[box.x0, 0], [box.x1, 0], [box.x1, box.h * 0.42], [box.x0, box.h * 0.42]], INK.acier, { lip: 0.75, depth: 0.75 });
        // 3 half-vinyl records + 2 Miel label discs + divider strip
        P.layer((g) => {
          for (const fx of [0.24, 0.50, 0.76]) {
            g.beginPath();
            g.arc(box.x0 + box.w * fx, box.h * 0.42, box.w * 0.16, 0, Math.PI);
            g.fill();
          }
        }, INK.encre, { lip: 0.65, depth: 0.7 });
        P.layer((g) => {
          for (const fx of [0.24, 0.76]) {
            g.beginPath();
            g.arc(box.x0 + box.w * fx, box.h * 0.46, box.w * 0.06, 0, Math.PI * 2);
            g.fill();
          }
        }, INK.miel, { lip: 0.5, depth: 0.5 });
        P.layer([[box.x0 + box.w * 0.12, box.h * 0.76], [box.x1 - box.w * 0.12, box.h * 0.76], [box.x1 - box.w * 0.12, box.h * 0.87], [box.x0 + box.w * 0.12, box.h * 0.87]], INK.lie, { lip: 0.55, depth: 0.6 });
        P.draw((g) => {
          g.fillStyle = INK.miel;
          g.beginPath(); g.arc(cx, box.h * 0.815, box.h * 0.032, 0, Math.PI * 2); g.fill();
        });
        P.innerShade(INK.lie, { alpha: 0.26, blurPx: 8 });
      },
      roof: (P) => {
        P.gradient(P2.shade(INK.acier, 0.14), P2.shade(INK.acier, -0.14), 0.2);
        P.felt(0.75);
        P.marks('stripe', { color: INK.lie, alpha: 0.25, size: 0.16 });
      },
    },
    print: { pxPerUnit: 44, effects: 1 },
  });
  return { group: node, height: 6.3 };
}

// ================================================================================================================
// 06 · CAFÉ-PAVILLON (North-east (13, -12), octagonal prismFold + 8-facet roof)
// ================================================================================================================
export function buildCafePavilion({ paper, seed = WORLD.seed + 60 }) {
  const fp = P2.shape.ngon(8, 3.5);
  const node = prismFold(fp, {
    h: 4.9,
    roof: 'pyramid',
    roofH: 3.0,
    paper,
    seed,
    center: true,
    paints: {
      wall: (P) => {
        const { box } = P;
        const cx = (box.x0 + box.x1) / 2;
        P.gradient(P2.mix(INK.ivoire, INK.sable, 0.12), P2.mix(INK.ivoire, INK.sable, 0.34), 0.3);
        P.felt(0.8);
        // Sauge wainscot
        P.layer([[box.x0, 0], [box.x1, 0], [box.x1, box.h * 0.3], [box.x0, box.h * 0.3]], INK.sauge, { lip: 0.7, depth: 0.7 });
        // 2 bright panes per bay
        paintWindow(P, cx, box.h * 0.38, box.w * 0.56, box.h * 0.34, { frame: INK.pin, pane: P2.mix(INK.ivoire, INK.miel, 0.35), panes: 2 });
        // Hemmed Tuile café blind at top
        P.layer([[box.x0 + 0.08, box.h * 0.75], [box.x1 - 0.08, box.h * 0.75], [box.x1 - 0.08, box.h * 0.92], [box.x0 + 0.08, box.h * 0.92]], INK.tuile, { rim: 0.5, lip: 0.7, depth: 0.75 });
        // Cup silhouette badge
        P.draw((g) => {
          g.fillStyle = INK.ivoire;
          g.beginPath(); g.arc(cx, box.h * 0.16, box.w * 0.11, 0, Math.PI); g.fill();
        });
        P.innerShade(INK.lie, { alpha: 0.26, blurPx: 8 });
      },
      roof: (P) => {
        P.gradient(P2.shade(INK.pin, 0.1), P2.shade(INK.pin, -0.14), 0.15);
        P.felt(0.8);
        P.marks('scallop', { color: INK.sauge, alpha: 0.42, size: 0.16 });
      },
    },
    print: { pxPerUnit: 40, effects: 1 },
  });
  return { group: node, height: 7.9 };
}

// ================================================================================================================
// 07 · TOIT D'ARRIÈRE-COUR (Second-row closed boxFold, 6 seeded variants)
// ================================================================================================================
export function buildCourtyardRoof({ paper, seed = WORLD.seed + 70, variant = 0 }) {
  const r = P2.rng(seed + variant * 17);
  const w = 4.6 + (r() - 0.5) * 1.0;
  const d = 3.4 + (r() - 0.5) * 0.6;
  const wallH = 3.2 + (r() - 0.5) * 0.7;
  const roofH = 2.4 + (r() - 0.5) * 0.5;
  const roofPalette = [INK.ardoise, P2.mix(INK.ardoise, INK.acier, 0.45), P2.mix(INK.tuile, INK.chanvre, 0.35), INK.acier, P2.mix(INK.lie, INK.ardoise, 0.45), P2.mix(INK.pin, INK.ardoise, 0.45)];
  const roofCol = roofPalette[variant % roofPalette.length];

  const node = boxFold({
    w, d, wallH, roofH, overhang: 0.25, paper, seed: seed + variant * 11,
    paints: {
      front: (P) => {
        P.gradient(P2.mix(INK.brume, INK.ivoire, 0.5), P2.mix(INK.sable, INK.brume, 0.35), 0.4);
        P.felt(0.75);
        // 2 offset dormers/windows, 1 gently lit
        paintWindow(P, -w * 0.22, wallH * 0.44, 0.9, 1.0, { frame: INK.lie, pane: P2.mix(INK.miel, INK.ivoire, 0.45), glow: true });
        paintWindow(P,  w * 0.20, wallH * 0.36, 0.85, 0.95, { frame: INK.lie, pane: INK.brume, glow: false });
        P.innerShade(INK.lie, { alpha: 0.25, blurPx: 8 });
      },
      gable: (P) => {
        P.gradient(P2.mix(INK.brume, INK.ivoire, 0.4), P2.mix(INK.ardoise, INK.brume, 0.5), 0.3);
        P.felt(0.7);
      },
      roof: (P) => {
        P.gradient(P2.shade(roofCol, 0.1), P2.shade(roofCol, -0.14), 0);
        P.felt(0.75);
        paintShingles(P, P.box, roofCol, 3);
      },
    },
    print: { pxPerUnit: 30, effects: 1 },
  });
  return { group: node, height: wallH + roofH };
}

// ================================================================================================================
// 08 · ARBRE À RAMURE BIFIDE (Cross-card broadleaf tree, 6 seeded variants via H.printed)
// ================================================================================================================
export function createTreeVariants(H, count = 6) {
  const variants = [];
  for (let v = 0; v < count; v++) {
    const r = P2.rng(WORLD.seed + 800 + v * 31);
    const w = 5.4 + (r() - 0.5) * 0.9;
    const h = 8.4 + (r() - 0.5) * 1.4;
    const canopy = 0.64;
    const pts = P2.shape.radial(r, {
      cx: 0, cy: h * (1 - canopy * 0.5), rx: w * 0.5, ry: h * canopy * 0.5,
      lobes: 6 + (v % 3), depth: 0.16, wobble: 0.05, stalk: { w: w * 0.17, base: 0 },
    });
    const baseCol = v % 2 === 0 ? INK.sauge : P2.mix(INK.pin, INK.sauge, 0.52);
    const paint = (P) => {
      const { box, r: pr } = P;
      const cx = (box.x0 + box.x1) / 2, cy = box.y0 + box.h * 0.66;
      P.gradient(P2.shade(baseCol, 0.14), P2.shade(INK.pin, -0.05), 0.45);
      P.felt(0.85);
      // 3 distinct crown foliage masses
      P.layer((g) => {
        g.beginPath(); g.arc(cx - box.w * 0.18, cy + box.h * 0.06, box.w * 0.28, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + box.w * 0.19, cy + box.h * 0.02, box.w * 0.26, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx, cy + box.h * 0.16, box.w * 0.25, 0, Math.PI * 2); g.fill();
      }, P2.mix(INK.sauge, INK.sable, 0.26), { lip: 0.75, depth: 0.85 });
      // Bifurcated trunk & 2 main forks in Lie/Chanvre
      P.layer((g) => {
        g.beginPath();
        g.moveTo(cx - box.w * 0.08, box.y0 - 0.1);
        g.lineTo(cx + box.w * 0.08, box.y0 - 0.1);
        g.lineTo(cx + box.w * 0.055, box.y0 + box.h * 0.42);
        g.lineTo(cx + box.w * 0.22, box.y0 + box.h * 0.66);
        g.lineTo(cx + box.w * 0.16, box.y0 + box.h * 0.69);
        g.lineTo(cx, box.y0 + box.h * 0.49);
        g.lineTo(cx - box.w * 0.19, box.y0 + box.h * 0.70);
        g.lineTo(cx - box.w * 0.24, box.y0 + box.h * 0.66);
        g.lineTo(cx - box.w * 0.055, box.y0 + box.h * 0.42);
        g.closePath();
        g.fill();
      }, P2.mix(INK.lie, INK.chanvre, 0.35), { lip: 0.7, depth: 0.75 });
      // Bold countable leaves (18) in Pin / Sable
      P.layer((g) => {
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2 + pr() * 0.3;
          const rad = (0.14 + pr() * 0.31) * box.w;
          const lx = cx + Math.cos(a) * rad, ly = cy + Math.sin(a) * rad * 0.72;
          g.fillStyle = i % 3 === 0 ? INK.pin : (i % 3 === 1 ? INK.sable : P2.shade(INK.sauge, 0.14));
          drawAlmond(g, lx, ly, box.w * 0.145, a + 0.4);
        }
      }, INK.pin, { lip: 0.65, depth: 0.7 });
      // 4 spring bud clusters in Tuile
      P.layer((g) => {
        for (let i = 0; i < 4; i++) {
          const bx = cx + (i - 1.5) * box.w * 0.17 + (pr() - 0.5) * 0.2;
          const by = cy + (i % 2 ? 0.14 : -0.02) * box.h;
          for (let k = 0; k < 3; k++) {
            g.beginPath();
            g.arc(bx + (k - 1) * 0.13, by + (k === 1 ? 0.11 : 0), box.w * 0.028, 0, Math.PI * 2);
            g.fill();
          }
        }
      }, INK.tuile, { lip: 0.65, depth: 0.6 });
      P.innerShade(INK.pin, { alpha: 0.28, blurPx: 10 });
    };
    const materials = H.printed(pts, paint, { res: 0.85, cross: true });
    variants.push({ pts, materials, h });
  }
  return variants;
}

// ================================================================================================================
// 09 · HAIE TRESSÉE (3-blade layeredCard hedge, 6 seeded variants)
// ================================================================================================================
export function buildWovenHedge({ paper, seed = WORLD.seed + 90, width = 4.2, height = 2.35 }) {
  const r = P2.rng(seed);
  const paintBlade = (col, innerCol, accentCol) => (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.14), 0.35);
    P.felt(0.8);
    // 3 tiered lobes
    const m = P2.shape.mound(pr, { w: box.w * 0.72, h: box.h * 0.66, lobes: 3, depth: 0.14 }).map(([x, y]) => [x + cx, y]);
    P.layer(m, innerCol, { rim: 0.6, lip: 0.75, depth: 0.75 });
    // 3 Miel seed heads
    P.layer((g) => {
      for (const fx of [-0.24, 0, 0.24]) {
        g.beginPath();
        g.arc(cx + box.w * fx, box.h * (0.58 + (fx === 0 ? 0.12 : 0)), box.h * 0.075, 0, Math.PI * 2);
        g.fill();
      }
    }, accentCol, { lip: 0.6, depth: 0.55 });
    P.innerShade(INK.pin, { alpha: 0.25, blurPx: 8 });
  };
  const layers = [
    { pts: P2.shape.mound(r, { w: width, h: height, lobes: 5, depth: 0.18 }), paint: paintBlade(INK.pin, INK.sauge, INK.miel), z: -0.22 },
    { pts: P2.shape.mound(r, { w: width * 0.88, h: height * 0.82, lobes: 4, depth: 0.16 }), paint: paintBlade(INK.sauge, P2.mix(INK.sauge, INK.brume, 0.38), INK.ivoire), z: 0 },
    { pts: P2.shape.mound(r, { w: width * 0.72, h: height * 0.62, lobes: 3, depth: 0.14 }), paint: paintBlade(P2.mix(INK.sauge, INK.brume, 0.24), INK.brume, INK.miel), z: 0.22 },
  ];
  return layeredCard(layers, { paper, seed, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 34, effects: 1 });
}

// ================================================================================================================
// 10 · TREILLE DE JARDIN (South low trellis, height <= 1.4: 2 prismFold pillars + pierced arch card)
// ================================================================================================================
export function buildGardenTrellis({ paper, seed = WORLD.seed + 100 }) {
  const g = new THREE.Group();
  g.name = 'treille-jardin';
  const h = 1.32;
  const pFP = [[-0.16, -0.16], [0.16, -0.16], [0.16, 0.16], [-0.16, 0.16]];
  const paintPost = (P) => {
    P.gradient(P2.shade(INK.chanvre, 0.08), INK.lie, 0.3);
    P.felt(0.75);
  };
  const pL = prismFold(pFP, { h, roof: 'flat', paper, seed: seed + 1, center: true, paints: { wall: paintPost, roof: paintPost }, print: { pxPerUnit: 40, effects: 1 } });
  const pR = prismFold(pFP, { h, roof: 'flat', paper, seed: seed + 5, center: true, paints: { wall: paintPost, roof: paintPost }, print: { pxPerUnit: 40, effects: 1 } });
  pL.position.set(-1.7, 0, 0);
  pR.position.set(1.7, 0, 0);

  const arch = makeCard(P2.shape.rect(3.4, h), {
    paper, seed: seed + 9, thickness: 0.07, edgeWidth: 0.04, pxPerUnit: 44, back: 'mirror', folds: ['bottom'],
    holes: [
      [[-1.35, 0.22], [-0.22, 0.22], [-0.22, 0.92], [-1.35, 0.92]],
      [[0.22, 0.22], [1.35, 0.22], [1.35, 0.92], [0.22, 0.92]],
    ],
    paint: (P) => {
      const { box } = P;
      P.gradient(INK.chanvre, P2.shade(INK.chanvre, -0.2), 0.3);
      P.felt(0.75);
      // Curved lattice & 3 Sauge tendrils + Ivory twine knot
      P.layer((gg) => {
        gg.fillRect(box.x0, box.y1 - 0.2, box.w, 0.2);
        gg.fillRect(-0.18, 0, 0.36, box.h);
      }, INK.lie, { lip: 0.55, depth: 0.55 });
      P.layer((gg) => {
        drawAlmond(gg, -0.9, 1.06, 0.42, 0.25);
        drawAlmond(gg, 0.0, 1.12, 0.46, -0.15);
        drawAlmond(gg, 0.72, 1.04, 0.40, 0.45);
      }, INK.sauge, { lip: 0.6, depth: 0.55 });
      P.draw((gg) => {
        gg.fillStyle = INK.ivoire;
        gg.beginPath(); gg.arc(0, 1.08, 0.09, 0, Math.PI * 2); gg.fill();
      });
    },
  });
  g.add(pL, pR, arch);
  g.userData.follow = (p) => { pL.userData.follow?.(p); pR.userData.follow?.(p); };
  g.userData.follow(1);
  return { group: g, height: h };
}

// ================================================================================================================
// 11 · COLLINES DE PAPIER (H.stack 3 nested curved sails, heights 4.0 / 3.4 / 2.9 back to front)
// ================================================================================================================
export function placeBackdropHills(H, centers) {
  const sailColors = [
    P2.mix(INK.brume, INK.ardoise, 0.22), // back (tallest, 4.0)
    P2.mix(INK.ardoise, INK.sauge, 0.45), // mid (3.4)
    P2.mix(INK.pin, INK.sauge, 0.65),     // front (2.9)
  ];
  const sailHeights = [4.0, 3.4, 2.9];
  const sailWidths = [24, 21, 18];

  centers.forEach(([cx, cz], idx) => {
    const r = P2.rng(WORLD.seed + 1100 + idx * 29);
    const layers = [0, 1, 2].map((i) => {
      const pts = P2.shape.hill(r, { w: sailWidths[i], h: sailHeights[i], bumps: 3 + (i % 2) });
      const col = sailColors[i];
      const paint = (P) => {
        const { box, pts: outline } = P;
        P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.14), 0);
        P.felt(0.75);
        // Pale glued crest strip along top contour
        P.layer((g) => {
          g.beginPath();
          let first = true;
          for (const [x, y] of outline) {
            if (y < box.y0 + 0.02) { first = true; continue; }
            if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y);
          }
          g.lineWidth = box.h * 0.14;
          g.stroke();
        }, P2.mix(col, INK.ivoire, 0.38), { lip: 0.7, depth: 0.7, shade: 0 });
        // 2 printed grove scallops
        P.layer((g) => {
          g.beginPath(); g.arc(-box.w * 0.18, box.h * 0.34, box.h * 0.24, 0, Math.PI); g.fill();
          g.beginPath(); g.arc(box.w * 0.20, box.h * 0.28, box.h * 0.22, 0, Math.PI); g.fill();
        }, INK.pin, { lip: 0.5, depth: 0.55 });
        P.innerShade(INK.lie, { alpha: 0.22, blurPx: 12 });
      };
      return { pts, paint, d: i * 1.4, dx: (i - 1) * 0.8, yaw: (i - 1) * 0.04 };
    });
    H.stack(cx, cz, layers, { yaw: 0, res: 0.65 });
  });
}

// ================================================================================================================
// 12 · BANC À LATTES (platform seat + 2 slotted backrest cards, off-path)
// ================================================================================================================
export function buildBench({ paper, seed = WORLD.seed + 120 }) {
  const g = new THREE.Group();
  g.name = 'banc-lattes';
  const w = 3.2, d = 1.05, h = 0.86;
  const paintSlats = (P) => {
    const { box } = P;
    P.gradient(P2.shade(INK.chanvre, 0.12), P2.shade(INK.chanvre, -0.14), 0.3);
    P.felt(0.75);
    // 3 horizontal slats
    P.layer((gg) => {
      for (let i = 0; i < 3; i++) {
        gg.fillRect(box.x0 + 0.06, box.y0 + box.h * (0.08 + i * 0.31), box.w - 0.12, box.h * 0.22);
      }
    }, P2.mix(INK.sable, INK.chanvre, 0.55), { lip: 0.7, depth: 0.6 });
    // 4 Acier rivet heads
    P.draw((gg) => {
      gg.fillStyle = INK.acier;
      for (const fx of [0.12, 0.88]) for (const fy of [0.22, 0.78]) {
        gg.beginPath(); gg.arc(box.x0 + box.w * fx, box.y0 + box.h * fy, 0.065, 0, Math.PI * 2); gg.fill();
      }
    });
  };
  const seat = platform({
    w, d, h, paper, seed, support: true,
    facePts: [[-w / 2, 0], [-w / 2 + 0.28, 0], [-w / 2 + 0.28, h - 0.18], [w / 2 - 0.28, h - 0.18], [w / 2 - 0.28, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]],
    supportPts: [[-w / 2, -h], [-w / 2 + 0.28, -h], [-w / 2 + 0.28, -0.18], [w / 2 - 0.28, -0.18], [w / 2 - 0.28, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]],
    paints: {
      face: (P) => { P.fill(INK.lie); P.felt(0.6); },
      deck: paintSlats,
      support: (P) => { P.fill(INK.lie); P.felt(0.6); },
    },
    print: { pxPerUnit: 46, effects: 1 },
  });

  // Backrest mounted on deck rear edge
  const back = makeCard(P2.shape.rect(w, 0.96), {
    paper, seed: seed + 9, thickness: 0.07, edgeWidth: 0.04, pxPerUnit: 46, back: 'mirror', folds: ['bottom'],
    paint: paintSlats,
  });
  back.position.set(0, 0.04, -d + 0.08);
  back.rotation.x = -0.14;
  seat.userData.deck.add(back);

  g.add(seat);
  g.userData.follow = (p) => seat.userData.follow?.(p);
  g.userData.follow(1);
  return { group: g, height: 1.9 };
}

// ================================================================================================================
// 13 · BAC PLANTÉ (Trapezoidal prismFold planter + layeredCard flowers)
// ================================================================================================================
export function buildPlanter({ paper, seed = WORLD.seed + 130, width = 2.4, low = false }) {
  const g = new THREE.Group();
  g.name = 'bac-plante';
  const r = P2.rng(seed);
  const boxH = low ? 0.62 : 0.92;
  const fp = [[-width / 2, -0.45], [width / 2, -0.45], [width / 2, 0.45], [-width / 2, 0.45]];
  const tub = prismFold(fp, {
    h: boxH, roof: 'flat', paper, seed, center: true,
    paints: {
      wall: (P) => {
        P.gradient(P2.shade(INK.chanvre, 0.06), P2.shade(INK.lie, 0.12), 0.3);
        P.felt(0.8);
        P.marks('panel', { color: INK.lie, alpha: 0.28, size: 0.18 });
        // 2 corner fold strips
        P.layer((gg) => {
          gg.fillRect(P.box.x0, 0, 0.16, P.box.h);
          gg.fillRect(P.box.x1 - 0.16, 0, 0.16, P.box.h);
        }, INK.lie, { lip: 0.5, depth: 0.5 });
      },
      roof: (P) => { P.fill(INK.lie); P.felt(0.7); },
    },
    print: { pxPerUnit: 42, effects: 1 },
  });

  // Layered flowers standing on top of the planter
  const fh = low ? 0.62 : 1.15;
  const paintFlowers = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2;
    P.gradient(INK.sauge, INK.pin, 0.3);
    P.felt(0.75);
    // 3 veined leaves
    P.layer((gg) => {
      for (const a of [-0.55, 0, 0.55]) drawAlmond(gg, cx + a * 0.4, 0.06, box.h * 0.72, Math.PI / 2 - a * 0.6, 0.34);
    }, INK.pin, { lip: 0.65, depth: 0.6 });
    // 5 flowers in 2 sizes (Tuile & Ivoire with Miel centers)
    P.layer((gg) => {
      for (let i = 0; i < 5; i++) {
        const fx = box.x0 + box.w * (0.16 + i * 0.17);
        const fy = box.h * (0.46 + (i % 2) * 0.24);
        const rad = (i % 2 === 0 ? 0.16 : 0.12) * box.h;
        gg.fillStyle = i % 2 === 0 ? INK.tuile : INK.ivoire;
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + pr();
          gg.beginPath(); gg.arc(fx + Math.cos(a) * rad * 0.6, fy + Math.sin(a) * rad * 0.6, rad * 0.55, 0, Math.PI * 2); gg.fill();
        }
      }
    }, INK.tuile, { lip: 0.55, depth: 0.55 });
    P.draw((gg) => {
      gg.fillStyle = INK.miel;
      for (let i = 0; i < 5; i++) {
        const fx = box.x0 + box.w * (0.16 + i * 0.17);
        const fy = box.h * (0.46 + (i % 2) * 0.24);
        gg.beginPath(); gg.arc(fx, fy, 0.075 * box.h, 0, Math.PI * 2); gg.fill();
      }
    });
  };
  const foliage = layeredCard([
    { pts: P2.shape.mound(r, { w: width * 0.92, h: fh, lobes: 5, depth: 0.18 }), paint: paintFlowers, z: -0.14 },
    { pts: P2.shape.mound(r, { w: width * 0.78, h: fh * 0.8, lobes: 4, depth: 0.16 }), paint: paintFlowers, z: 0.14 },
  ], { paper, seed: seed + 12, thickness: 0.06, edgeWidth: 0.04, pxPerUnit: 42, effects: 1 });
  foliage.position.set(0, 0, 0);
  tub.userData.top.add(foliage);

  g.add(tub);
  g.userData.follow = (p) => tub.userData.follow?.(p);
  g.userData.follow(1);
  return { group: g, height: boxH + fh };
}

// ================================================================================================================
// 14 · RÉVERBÈRE (Flanks of the board (-9, -5) and (8, -6), crossCard post + unlit prismatic lantern)
// ================================================================================================================
export function createStreetlampSpec(H) {
  const h = 5.0;
  const pts = [
    [-0.32, 0], [0.32, 0], [0.22, 0.9], [0.11, 0.95], [0.11, 3.65],
    [0.52, 3.72], [0.52, 3.92], [0.38, 3.96], [0.46, 4.55], [0.60, 4.65],
    [0, h],
    [-0.60, 4.65], [-0.46, 4.55], [-0.38, 3.96], [-0.52, 3.92], [-0.52, 3.72],
    [-0.11, 3.65], [-0.11, 0.95], [-0.22, 0.9],
  ];
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(INK.acier, -0.1), INK.lie, 0.35);
    P.felt(0.65);
    // 2 crossbars
    P.layer([[-0.5, 3.72], [0.5, 3.72], [0.5, 3.90], [-0.5, 3.90]], INK.acier, { lip: 0.6, depth: 0.6 });
    // Unlit dim amber-ivory glass panes (always dimmer than the noticeboard lantern)
    P.layer([[-0.32, 3.98], [0.32, 3.98], [0.36, 4.52], [-0.36, 4.52]], P2.mix(INK.ivoire, INK.miel, 0.32), { lip: 0.55, depth: 0.55 });
    P.draw((g) => {
      g.fillStyle = INK.lie;
      g.fillRect(-0.04, 3.98, 0.08, 0.54);
    });
    // Folded cap
    P.layer([[-0.56, 4.62], [0.56, 4.62], [0, box.y1]], INK.acier, { lip: 0.7, depth: 0.65 });
  };
  const materials = H.printed(pts, paint, { res: 0.9, cross: true });
  return { pts, materials, h };
}

// ================================================================================================================
// 15 · COLONNE À AFFICHES (East (17, -5), 8-sided prismFold)
// ================================================================================================================
export function buildPosterColumn({ paper, seed = WORLD.seed + 150 }) {
  const fp = P2.shape.ngon(8, 1.05);
  const node = prismFold(fp, {
    h: 3.1, roof: 'pyramid', roofH: 0.72, paper, seed, center: true,
    paints: {
      wall: (P) => {
        const { box } = P;
        P.fill(INK.encre);
        P.felt(0.7);
        // 3 overlapping graphic placards (no tiny legible text)
        P.layer([[box.x0 + 0.08, box.h * 0.16], [box.x1 - 0.08, box.h * 0.16], [box.x1 - 0.08, box.h * 0.44], [box.x0 + 0.08, box.h * 0.44]], INK.tuile, { lip: 0.6, depth: 0.6 });
        P.layer([[box.x0 + 0.10, box.h * 0.46], [box.x1 - 0.10, box.h * 0.46], [box.x1 - 0.10, box.h * 0.74], [box.x0 + 0.10, box.h * 0.74]], INK.ivoire, { lip: 0.6, depth: 0.6 });
        P.layer([[box.x0 + 0.14, box.h * 0.76], [box.x1 - 0.14, box.h * 0.76], [box.x1 - 0.14, box.h * 0.92], [box.x0 + 0.14, box.h * 0.92]], INK.acier, { lip: 0.55, depth: 0.55 });
        // Printed vinyl disc motif on middle poster
        P.draw((g) => {
          g.fillStyle = INK.encre;
          g.beginPath(); g.arc((box.x0 + box.x1) / 2, box.h * 0.60, box.w * 0.24, 0, Math.PI * 2); g.fill();
          g.fillStyle = INK.miel;
          g.beginPath(); g.arc((box.x0 + box.x1) / 2, box.h * 0.60, box.w * 0.08, 0, Math.PI * 2); g.fill();
        });
      },
      roof: (P) => { P.gradient(P2.shade(INK.encre, 0.15), INK.encre, 0.2); P.felt(0.6); },
    },
    print: { pxPerUnit: 46, effects: 1 },
  });
  return { group: node, height: 3.82 };
}

// ================================================================================================================
// 16 · GUITARE SUR PIED (In front of studio (-14, -2), half-back crossCard)
// ================================================================================================================
export function createGuitarSpec(H) {
  const h = 3.1;
  const pts = [
    [-0.55, 0], [0.55, 0], [0.42, 0.45], [0.76, 0.95], [0.64, 1.52],
    [0.44, 1.78], [0.54, 2.08], [0.22, 2.30], [0.16, 2.86], [0.24, h],
    [-0.24, h], [-0.16, 2.86], [-0.22, 2.30], [-0.54, 2.08], [-0.44, 1.78],
    [-0.64, 1.52], [-0.76, 0.95], [-0.42, 0.45],
  ];
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(INK.chanvre, 0.12), P2.shade(INK.chanvre, -0.18), 0.35);
    P.felt(0.75);
    // Low tripod stand base in Lie
    P.layer([[-0.55, 0], [0.55, 0], [0.36, 0.45], [-0.36, 0.45]], INK.lie, { lip: 0.5, depth: 0.55 });
    // Neck in Lie
    P.layer([[-0.14, 1.72], [0.14, 1.72], [0.14, box.y1], [-0.14, box.y1]], INK.lie, { lip: 0.55, depth: 0.55 });
    // Rosette + bridge + 3 bold string strokes + 2 Miel fret dots
    P.layer((g) => { g.beginPath(); g.arc(0, 1.44, 0.25, 0, Math.PI * 2); g.fill(); }, INK.encre, { lip: 0.5, depth: 0.5 });
    P.draw((g) => {
      g.strokeStyle = INK.miel; g.lineWidth = 0.05;
      g.beginPath(); g.arc(0, 1.44, 0.29, 0, Math.PI * 2); g.stroke();
      g.fillStyle = INK.lie; g.fillRect(-0.32, 0.88, 0.64, 0.14);
      g.strokeStyle = INK.ivoire; g.lineWidth = 0.032;
      for (const sx of [-0.07, 0, 0.07]) { g.beginPath(); g.moveTo(sx, 0.95); g.lineTo(sx, 2.95); g.stroke(); }
      g.fillStyle = INK.miel;
      g.beginPath(); g.arc(0, 2.18, 0.045, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(0, 2.58, 0.045, 0, Math.PI * 2); g.fill();
    });
  };
  const materials = H.printed(pts, paint, { res: 0.95, cross: true });
  return { pts, materials, h };
}

// ================================================================================================================
// 17 · CAISSE DE POCHETTES (Near vinyl kiosk, open prismFold crate + 3 angled sleeve cards)
// ================================================================================================================
export function buildRecordCrate({ paper, seed = WORLD.seed + 170 }) {
  const g = new THREE.Group();
  g.name = 'caisse-pochettes';
  const fp = [[-0.78, -0.58], [0.78, -0.58], [0.78, 0.58], [-0.78, 0.58]];
  const crate = prismFold(fp, {
    h: 0.92, roof: 'none', paper, seed, center: true,
    paints: {
      wall: (P) => {
        const { box } = P;
        P.gradient(INK.chanvre, P2.shade(INK.chanvre, -0.2), 0.3);
        P.felt(0.75);
        P.marks('stripe', { color: INK.encre, alpha: 0.22, size: 0.22 });
        // Cut handle slot + Acier index label
        P.layer([[-0.26, box.h * 0.66], [0.26, box.h * 0.66], [0.26, box.h * 0.82], [-0.26, box.h * 0.82]], INK.encre, { lip: 0.4, depth: 0.45 });
        P.layer([[-0.34, box.h * 0.24], [0.34, box.h * 0.24], [0.34, box.h * 0.50], [-0.34, box.h * 0.50]], INK.acier, { lip: 0.55, depth: 0.55 });
      },
    },
    print: { pxPerUnit: 46, effects: 1 },
  });

  // 3 angled vinyl sleeves peeking out of the crate
  const sleeveCols = [INK.tuile, INK.sable, INK.acier];
  sleeveCols.forEach((col, i) => {
    const sleeve = makeCard(P2.shape.rect(1.18, 1.12), {
      paper, seed: seed + 20 + i, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 46, back: 'mirror', folds: ['bottom'],
      paint: (P) => {
        P.fill(col); P.felt(0.6);
        P.layer([[-0.35, 0.35], [0.35, 0.35], [0.35, 0.92], [-0.35, 0.92]], INK.ivoire, { lip: 0.4, depth: 0.45 });
      },
    });
    sleeve.position.set(0, 0.22, -0.24 + i * 0.24);
    sleeve.rotation.x = -0.18 + i * 0.14;
    g.add(sleeve);
  });

  g.add(crate);
  g.userData.follow = (p) => crate.userData.follow?.(p);
  g.userData.follow(1);
  return { group: g, height: 1.35 };
}

// ================================================================================================================
// 18 · MASSIF DE PREMIER PLAN (South macro foreground foliage fan, 6 seeded variants)
// ================================================================================================================
export function createForegroundBouquetVariants(H, count = 6) {
  const variants = [];
  for (let v = 0; v < count; v++) {
    const r = P2.rng(WORLD.seed + 1800 + v * 37);
    const w = 6.2 + (r() - 0.5) * 1.2;
    const h = 3.9 + (r() - 0.5) * 0.7;
    const pts = P2.shape.mound(r, { w, h, lobes: 5, depth: 0.24 });
    const paint = (P) => {
      const { box, r: pr } = P;
      const cx = (box.x0 + box.x1) / 2;
      P.gradient(INK.sauge, INK.pin, 0.3);
      P.felt(0.75);
      // 5 big fan leaves with 2 bold Ivory veins each
      P.layer((g) => {
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * (0.2 + i * 0.15) + (pr() - 0.5) * 0.08;
          g.fillStyle = i % 2 === 0 ? INK.pin : INK.sauge;
          drawAlmond(g, cx + (i - 2) * box.w * 0.11, 0.05, box.h * (0.82 + (i === 2 ? 0.14 : 0)), a, 0.34);
        }
      }, INK.pin, { lip: 0.75, depth: 0.85 });
      P.draw((g) => {
        g.strokeStyle = P2.rgba(INK.ivoire, 0.52);
        g.lineWidth = box.h * 0.028;
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * (0.2 + i * 0.15);
          const ox = cx + (i - 2) * box.w * 0.11;
          g.beginPath(); g.moveTo(ox, 0.1); g.lineTo(ox + Math.cos(a) * box.h * 0.65, 0.1 + Math.sin(a) * box.h * 0.65); g.stroke();
        }
      });
      // 3 Tuile side petals
      P.layer((g) => {
        for (const [fx, fy] of [[-0.28, 0.45], [0.24, 0.55], [0.02, 0.72]]) {
          g.beginPath(); g.arc(cx + box.w * fx, box.h * fy, box.h * 0.12, 0, Math.PI * 2); g.fill();
        }
      }, INK.tuile, { lip: 0.6, depth: 0.65 });
    };
    const materials = H.printed(pts, paint, { res: 0.55 });
    variants.push({ pts, materials, h });
  }
  return variants;
}

// ================================================================================================================
// 19 · OISEAU DE PAPIER (Perched paper bird with hinged wings, 2 birds alternate perch & lateral crossing)
// ================================================================================================================
export function buildPaperBird({ paper, seed = WORLD.seed + 190 }) {
  const g = new THREE.Group();
  g.name = 'oiseau-papier';
  const bodyPts = [[-0.36, 0.05], [0.08, 0], [0.34, 0.16], [0.48, 0.24], [0.32, 0.34], [0.16, 0.42], [-0.14, 0.34], [-0.46, 0.24]];
  const body = makeCard(bodyPts, {
    paper, seed, thickness: 0.04, edgeWidth: 0.025, pxPerUnit: 72, back: 'mirror', folds: [],
    contact: { amount: 0, height: 0 },
    paint: (P) => {
      P.gradient(INK.brume, INK.ardoise, 0.3);
      P.felt(0.5);
      // Light Ivory cheek + Miel triangular beak + Encre wing band & eye
      P.layer((gg) => { gg.beginPath(); gg.arc(0.20, 0.26, 0.09, 0, Math.PI * 2); gg.fill(); }, INK.ivoire, { lip: 0.4, depth: 0.4 });
      P.layer([[0.32, 0.18], [0.48, 0.24], [0.32, 0.30]], INK.miel, { lip: 0.4, depth: 0.4 });
      P.draw((gg) => {
        gg.fillStyle = INK.encre;
        gg.beginPath(); gg.arc(0.24, 0.28, 0.032, 0, Math.PI * 2); gg.fill();
        gg.fillRect(-0.24, 0.18, 0.34, 0.07);
      });
    },
  });

  const wingPts = [[-0.24, 0], [0.16, 0], [0.06, 0.34], [-0.30, 0.28]];
  const makeWing = (side) => {
    const piv = new THREE.Group();
    piv.position.set(-0.04, 0.24, side * 0.045);
    const w = makeCard(wingPts, {
      paper, seed: seed + (side > 0 ? 3 : 7), thickness: 0.03, edgeWidth: 0.02, pxPerUnit: 64, back: 'mirror', folds: ['bottom'],
      contact: { amount: 0, height: 0 },
      paint: (P) => {
        P.fill(INK.ardoise); P.felt(0.5);
        P.layer([[-0.22, 0.14], [0.10, 0.14], [0.06, 0.24], [-0.26, 0.24]], INK.encre, { lip: 0.4, depth: 0.4 });
      },
    });
    piv.add(w);
    return piv;
  };
  const wingL = makeWing(1);
  const wingR = makeWing(-1);
  g.add(body, wingL, wingR);

  return {
    group: g,
    flap(angle) {
      wingL.rotation.x = angle;
      wingR.rotation.x = -angle;
    },
  };
}

// ================================================================================================================
// 20 · BOUQUET DE MARGUERITES (2-plane layeredCard daisies, 5 seeded variants via H.printed)
// ================================================================================================================
export function createDaisyVariants(H, count = 5) {
  const variants = [];
  for (let v = 0; v < count; v++) {
    const r = P2.rng(WORLD.seed + 2000 + v * 23);
    const w = 1.45 + (r() - 0.5) * 0.28;
    const h = 1.05 + (r() - 0.5) * 0.2;
    const pts = P2.shape.mound(r, { w, h, lobes: 5, depth: 0.22 });
    const paint = (P) => {
      const { box, r: pr } = P;
      const cx = (box.x0 + box.x1) / 2;
      P.gradient(INK.sauge, INK.pin, 0.3);
      P.felt(0.65);
      // 2 low leaves
      P.layer((g) => {
        drawAlmond(g, cx - 0.12, 0.05, box.w * 0.44, 2.55, 0.35);
        drawAlmond(g, cx + 0.12, 0.05, box.w * 0.44, 0.58, 0.35);
      }, INK.pin, { lip: 0.55, depth: 0.55 });
      // 3 uneven 5-lobe Ivory corollas + Miel centers
      const flowers = [
        [cx - box.w * 0.24, box.h * 0.58, box.h * 0.19],
        [cx + box.w * 0.02, box.h * 0.76, box.h * 0.22],
        [cx + box.w * 0.25, box.h * 0.52, box.h * 0.17],
      ];
      P.layer((g) => {
        for (const [fx, fy, rad] of flowers) {
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2 + pr() * 0.3;
            g.beginPath(); g.arc(fx + Math.cos(a) * rad * 0.55, fy + Math.sin(a) * rad * 0.55, rad * 0.52, 0, Math.PI * 2); g.fill();
          }
        }
      }, INK.ivoire, { lip: 0.5, depth: 0.5 });
      P.draw((g) => {
        g.fillStyle = INK.miel;
        for (const [fx, fy, rad] of flowers) {
          g.beginPath(); g.arc(fx, fy, rad * 0.4, 0, Math.PI * 2); g.fill();
        }
      });
    };
    const materials = H.printed(pts, paint, { res: 0.85 });
    variants.push({ pts, materials, h });
  }
  return variants;
}
