// Synergy · La place des échanges — Enclosed 3D pop-up town square assembly (DESIGN_SPEC.md §1–3)

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from '../harness.js';
import { INK, WORLD, LIGHT_CFG, VIEW_CFG, LENS_CFG } from '../data/palette.js';
import { buildTownGround } from './ground.js';
import { createHero } from './heroFactory.js';
import {
  buildNoticeboard,
  buildRehearsalStudio,
  buildPrintWorkshop,
  buildVinylKiosk,
  buildCafePavilion,
  buildCourtyardRoof,
  createTreeVariants,
  buildWovenHedge,
  buildGardenTrellis,
  placeBackdropHills,
  buildBench,
  buildPlanter,
  createStreetlampSpec,
  buildPosterColumn,
  createGuitarSpec,
  buildRecordCrate,
  createForegroundBouquetVariants,
  buildPaperBird,
  createDaisyVariants,
} from './pieces.js';

/** Diegetic hand-inked ground ring for click/tap-to-walk (paper-ui.md §2). */
function createInkTargetRing(scene) {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  g.strokeStyle = P2.rgba(INK.encre, 0.55);
  g.lineCap = 'round';
  const r = 42;
  for (let i = 0; i < 9; i++) {
    const a0 = (i / 9) * Math.PI * 2 + 0.04;
    const a1 = a0 + (Math.PI * 2 / 9) * 0.58;
    g.lineWidth = i % 2 === 0 ? 4.2 : 3.4;
    g.beginPath();
    g.arc(0, 0, r + (i % 3 - 1) * 1.2, a0, a1);
    g.stroke();
  }
  // Small center cross
  g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(-8, -8); g.lineTo(8, 8); g.stroke();
  g.lineWidth = 2.8;
  g.beginPath(); g.moveTo(8, -7); g.lineTo(-7, 8); g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, opacity: 0, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.04;
  mesh.visible = false;
  scene.add(mesh);

  let alpha = 0, targetAlpha = 0;
  return {
    show(x, z) {
      mesh.position.set(x, 0.04, z);
      mesh.rotation.z = ((Math.sin(x * 12.7 + z * 31.1) + 1) * Math.PI);
      mesh.visible = true;
      targetAlpha = 1;
    },
    hide() { targetAlpha = 0; },
    update(dt) {
      const rate = targetAlpha > alpha ? 10 : 1.8;
      alpha += (targetAlpha - alpha) * Math.min(1, dt * rate);
      mat.opacity = alpha * 0.85;
      if (alpha < 0.01 && targetAlpha === 0) mesh.visible = false;
    },
  };
}

export function createTownSquare({ tasks, onOpenBoard, onProximityChange, onFirstInput }) {
  const H = createHarness({
    bounds: WORLD.bounds,
    ground: INK.sable,
    stock: INK.ivoire,
    heroHeight: WORLD.heroHeight,
    view: VIEW_CFG,
    light: LIGHT_CFG,
    lens: LENS_CFG,
    walk: { step: 0.75, radius: 0.6 },
    walkArea: WORLD.walkArea,
    camBox: WORLD.camBox,
    play: true,
    focus: [0, 2.6, -2.5],
    subject: [0, -2.2],
    rotate: true,
    autoOpen: true,
  });

  H.onFirstInput = onFirstInput;

  // 1. Printed watercolor-cream cobblestone & torn-turf ground
  buildTownGround(H);

  // 2. Shared seeded variant pools (no stamped clones)
  const rng = P2.rng(WORLD.seed);
  const trees = createTreeVariants(H, 6);
  const daisies = createDaisyVariants(H, 5);
  const fgBouquets = createForegroundBouquetVariants(H, 6);
  const lampSpec = createStreetlampSpec(H);
  const guitarSpec = createGuitarSpec(H);

  const pickTree = (idx) => trees[((idx % trees.length) + trees.length) % trees.length];
  const pickDaisy = (idx) => daisies[((idx % daisies.length) + daisies.length) % daisies.length];
  const pickFg = (idx) => fgBouquets[((idx % fgBouquets.length) + fgBouquets.length) % fgBouquets.length];

  // 3. FOCAL LANDMARK — 01 · Panneau d'affichage at (0, -7), facing south (+z)
  const board = buildNoticeboard({ paper: H.paper, tasks, seed: WORLD.seed + 1 });
  H.popup(null, null, {
    node: board.group,
    height: 6.66,
    x: WORLD.boardPos.x,
    z: WORLD.boardPos.z,
    yaw: 0,
    level: true,
    sight: false,
  });
  // Solid footprint for the board posts & beam so hero approaches cleanly to (0, -4.8)
  H.walk.wall(-4.2, -7.2, 4.2, -7.2, { r: 1.0, name: 'panneau' });
  H.spots.board = [0, -4.8];

  // 4. HERO — 02 · Personne au carnet at (-2, 5), facing north (-z)
  const heroModel = createHero({ paper: H.paper, height: WORLD.heroHeight, seed: WORLD.seed + 20 });
  const heroHandle = H.popup(null, null, {
    node: heroModel.root,
    height: heroModel.height,
    x: WORLD.heroStart.x,
    z: WORLD.heroStart.z,
    yaw: WORLD.heroStart.yaw,
    level: true,
    sight: false,
  });
  H.setHero(heroHandle, {
    stride: heroModel.stride,
    turn: 'yaw',
    step: WORLD.heroHeight / 3,
    surface: () => 'path',
  });
  H.spots.start = [WORLD.heroStart.x, WORLD.heroStart.z];

  // 5. NORTH PERIMETER BUILDINGS & HEDGES
  // 03 · Studio de répétition (-13, -12)
  const studio = buildRehearsalStudio({ paper: H.paper, seed: WORLD.seed + 30 });
  H.popup(null, null, { node: studio.group, height: studio.height, x: -13, z: -12, yaw: 0.24, level: true });
  H.glowing(studio.group);
  H.walk.solid(-13, -12, 4.5);

  // 06 · Café-pavillon (13, -12)
  const cafe = buildCafePavilion({ paper: H.paper, seed: WORLD.seed + 60 });
  H.popup(null, null, { node: cafe.group, height: cafe.height, x: 13, z: -12, yaw: -0.2, level: true });
  H.glowing(cafe.group);
  H.walk.solid(13, -12, 3.8);

  // Woven hedges behind the noticeboard on z = -12
  for (const [hx, hz, hw, s] of [[-5.6, -12.0, 4.4, 91], [0, -12.2, 5.2, 92], [5.8, -12.0, 4.4, 93]]) {
    const hedge = buildWovenHedge({ paper: H.paper, seed: WORLD.seed + s, width: hw, height: 2.35 });
    H.popup(null, null, { node: hedge, height: 2.35, x: hx, z: hz, yaw: 0, sway: 0.25, sight: false });
  }

  // North framing trees outside the board silhouette: (-8, -15) & (9, -16)
  const tN1 = pickTree(0);
  H.popup(tN1.pts, null, { materials: tN1.materials, x: -8, z: -15, cross: 'full', scale: 1.04, sway: 0.32 });
  const tN2 = pickTree(1);
  H.popup(tN2.pts, null, { materials: tN2.materials, x: 9, z: -16, cross: 'full', scale: 1.08, sway: 0.32 });

  // 11 · Backdrop paper hills (H.stack, 3 sails at (-22,-25), (0,-29), (23,-26))
  placeBackdropHills(H, [[-22, -25], [0, -29], [23, -26]]);

  // 6. WEST & EAST PERIMETER BUILDINGS, PROPS & HEDGES
  // 05 · Kiosque à vinyles (-17, -4)
  const kiosk = buildVinylKiosk({ paper: H.paper, seed: WORLD.seed + 50 });
  H.popup(null, null, { node: kiosk.group, height: kiosk.height, x: -17, z: -4, yaw: 0.35, level: true });
  H.walk.solid(-17, -4, 3.1);

  // 17 · Record crates beside vinyl kiosk
  const crate1 = buildRecordCrate({ paper: H.paper, seed: WORLD.seed + 171 });
  H.popup(null, null, { node: crate1.group, height: crate1.height, x: -14.2, z: -5.4, yaw: 0.42, solid: 0.9, sight: false });
  const crate2 = buildRecordCrate({ paper: H.paper, seed: WORLD.seed + 175 });
  H.popup(null, null, { node: crate2.group, height: crate2.height, x: -14.7, z: -3.5, yaw: -0.25, solid: 0.9, sight: false });

  // 16 · Guitar on stand (-14, -2)
  H.popup(guitarSpec.pts, null, { materials: guitarSpec.materials, x: -14, z: -2, cross: 'half', yaw: 0.45, solid: 0.75, sight: false });

  // 04 · Atelier d'impression (18, 3)
  const workshop = buildPrintWorkshop({ paper: H.paper, seed: WORLD.seed + 40 });
  H.popup(null, null, { node: workshop.group, height: workshop.height, x: 18, z: 3, yaw: -0.34, level: true });
  H.glowing(workshop.group);
  H.walk.solid(18, 3, 4.0);

  // 15 · Poster column (17, -5)
  const column = buildPosterColumn({ paper: H.paper, seed: WORLD.seed + 150 });
  H.popup(null, null, { node: column.group, height: column.height, x: 17, z: -5, yaw: -0.25, solid: 1.3, sight: false });

  // 12 · Benches at (-10, 0) & (10, 0) facing the central passage
  const benchW = buildBench({ paper: H.paper, seed: WORLD.seed + 121 });
  H.popup(null, null, { node: benchW.group, height: benchW.height, x: -10, z: 0, yaw: Math.PI / 2 - 0.14, level: true, sight: false });
  H.walk.solid(-10, 0, 1.45);
  const benchE = buildBench({ paper: H.paper, seed: WORLD.seed + 125 });
  H.popup(null, null, { node: benchE.group, height: benchE.height, x: 10, z: 0, yaw: -Math.PI / 2 + 0.14, level: true, sight: false });
  H.walk.solid(10, 0, 1.45);

  // 14 · Streetlamps flanking the board at (-9, -5) & (8, -6) (unlit / dimmer than board)
  H.popup(lampSpec.pts, null, { materials: lampSpec.materials, x: -9, z: -5, cross: 'full', solid: 0.55, sight: false });
  H.popup(lampSpec.pts, null, { materials: lampSpec.materials, x: 8, z: -6, cross: 'full', solid: 0.55, sight: false });

  // Side planters flanking the noticeboard & studio/café edges
  for (const [px, pz, s] of [[-6.2, -6.5, 131], [6.2, -6.5, 132], [-12.2, -6.6, 133], [12.5, -6.8, 134]]) {
    const pl = buildPlanter({ paper: H.paper, seed: WORLD.seed + s, width: 2.2, low: false });
    H.popup(null, null, { node: pl.group, height: pl.height, x: px, z: pz, yaw: px < 0 ? 0.18 : -0.18, solid: 1.0, sight: false });
  }

  // Enclosing west & east hedges (irregular depth x = ±16..±19)
  const sideHedges = [
    [-16.4, -8.8, 4.0, 0.35, 94], [-17.2, 1.2, 4.4, 0.2, 95], [-16.0, 5.6, 4.2, 0.3, 96],
    [16.2, -8.8, 4.0, -0.35, 97], [16.8, -1.2, 4.2, -0.22, 98], [16.2, 7.2, 4.0, -0.3, 99],
  ];
  for (const [hx, hz, hw, hy, s] of sideHedges) {
    const hedge = buildWovenHedge({ paper: H.paper, seed: WORLD.seed + s, width: hw, height: 2.3 });
    H.popup(null, null, { node: hedge, height: 2.3, x: hx, z: hz, yaw: hy, sway: 0.25, sight: false });
  }

  // 7. SOUTH LOW ENCLOSURE (height <= 1.4 on central axis so hero & board stay completely unobstructed)
  // 10 · Garden trellis at (-4, 11)
  const trellis = buildGardenTrellis({ paper: H.paper, seed: WORLD.seed + 100 });
  H.popup(null, null, { node: trellis.group, height: trellis.height, x: -4, z: 11, yaw: 0.04, level: true, sight: false });

  // Contiguous low planters from (-0.6, 11) to (6.2, 11) + west extension (-7.8, 10.8)
  for (const [px, pz, pw, s] of [[-7.6, 10.8, 2.8, 135], [-0.4, 11.1, 2.8, 136], [2.7, 11.1, 2.8, 137], [5.8, 10.9, 2.8, 138], [9.0, 10.6, 2.8, 139]]) {
    const pl = buildPlanter({ paper: H.paper, seed: WORLD.seed + s, width: pw, low: true });
    H.popup(null, null, { node: pl.group, height: pl.height, x: px, z: pz, yaw: (s % 2 ? 0.05 : -0.05), level: true, sight: false });
  }

  // Planted south corners (-13, 10) and (13, 10)
  for (const [cx, cz, s] of [[-13, 10, 141], [13, 10, 142]]) {
    const hedge = buildWovenHedge({ paper: H.paper, seed: WORLD.seed + s, width: 4.6, height: 2.4 });
    H.popup(null, null, { node: hedge, height: 2.4, x: cx, z: cz, yaw: cx < 0 ? 0.32 : -0.32, sway: 0.25, sight: false });
    H.walk.solid(cx, cz, 2.1);
  }
  // East/west accent trees framing the square corners
  const cornerTrees = [
    [-16.2, 8.6, 2, 0.96], [15.4, 8.2, 3, 1.0], [-19.5, -9.8, 4, 1.05], [19.8, -9.2, 5, 1.04],
  ];
  for (const [tx, tz, vi, sc] of cornerTrees) {
    const t = pickTree(vi);
    H.popup(t.pts, null, { materials: t.materials, x: tx, z: tz, cross: 'full', scale: sc, sway: 0.34 });
  }

  // 20 · Daisy bouquets at tree roots & bench feet
  const daisySpots = [
    [-11.2, 1.3], [-8.8, -1.2], [11.2, 1.2], [8.8, -1.2],
    [-12.2, 8.6], [11.8, 8.4], [-7.2, -13.6], [8.2, -14.2],
    [-14.6, -0.5], [15.0, -3.5], [-6.8, -5.2], [6.8, -5.3],
  ];
  daisySpots.forEach(([dx, dz], idx) => {
    const d = pickDaisy(idx);
    H.popup(d.pts, null, { materials: d.materials, x: dx, z: dz, scale: 0.9 + (idx % 3) * 0.1, sway: 0.22, sight: false });
  });

  // 8. SECOND-ROW SILENT ROOFS & COURTYARD BUILDINGS (6–11 units behind perimeter)
  const secondRowRoofs = [
    [-24, -18, 0.18, 0], [-14, -21, -0.1, 1], [14, -21, 0.12, 2], [25, -18, -0.18, 3],
    [-27, -6, 0.25, 4], [-26, 6, 0.14, 5], [27, -6, -0.22, 0], [26, 8, -0.16, 1],
    [-21, -24, 0.08, 2], [20, -24, -0.08, 3],
  ];
  secondRowRoofs.forEach(([rx, rz, ry, vi], i) => {
    const roof = buildCourtyardRoof({ paper: H.paper, seed: WORLD.seed + 700 + i * 13, variant: vi });
    H.popup(null, null, { node: roof.group, height: roof.height, x: rx, z: rz, yaw: ry, level: true, sight: false });
  });

  // 9. FOREGROUND MACRO FOLIAGE BOUQUETS (bottom corners for miniature scale, never blocking hero)
  const fgAnchors = [
    [-14, 15, 0, 1.05], [13, 15, 1, 1.05],
    [-18, 20, 2, 1.38], [19, 20, 3, 1.42],
    [-11, 22, 4, 1.18], [12, 22, 5, 1.22],
    [-24, 17, 1, 1.35], [24, 17, 2, 1.35],
  ];
  for (const [fx, fz, vi, sc] of fgAnchors) {
    const b = pickFg(vi);
    H.popup(b.pts, null, { materials: b.materials, x: fx, z: fz, scale: sc, sway: 0.28, sight: false });
  }

  // 10. H.inReach OUTER CROWN CLUSTERS (ensures zero bare paper edges in landscape, portrait, or at walk corners)
  let clusterIdx = 0;
  for (let gz = -48; gz <= 30; gz += 7.8) {
    for (let gx = -46; gx <= 46; gx += 8.2) {
      // Skip the central town square & immediate perimeter (already handcrafted above)
      if (gx > -21 && gx < 21 && gz > -18 && gz < 15) continue;
      // Skip the south camera corridor center where hero stands in view
      if (gx > -11 && gx < 11 && gz >= 12 && gz <= 26) continue;
      if (!H.inReach(gx, gz, 0.14, 2.5)) continue;

      const jx = gx + (rng() - 0.5) * 2.8;
      const jz = gz + (rng() - 0.5) * 2.4;
      clusterIdx++;

      if (jz > 14) {
        // South outer crown: macro foliage & daisies
        const b = pickFg(clusterIdx);
        H.popup(b.pts, null, { materials: b.materials, x: jx, z: jz, scale: 1.0 + rng() * 0.35, sway: 0.25, sight: false });
        const d = pickDaisy(clusterIdx + 1);
        H.popup(d.pts, null, { materials: d.materials, x: jx + 1.8, z: jz - 1.1, scale: 1.05, sway: 0.2, sight: false });
      } else {
        // North / West / East outer crown: 1 tall tree + 1–2 mid shrubs/daisies
        const t = pickTree(clusterIdx);
        H.popup(t.pts, null, { materials: t.materials, x: jx, z: jz, cross: 'full', scale: 0.88 + rng() * 0.26, sway: 0.3, sight: false });
        const d1 = pickDaisy(clusterIdx + 2);
        H.popup(d1.pts, null, { materials: d1.materials, x: jx + 1.9, z: jz + 1.4, scale: 0.95 + rng() * 0.2, sway: 0.2, sight: false });
        if (clusterIdx % 2 === 0) {
          const b = pickFg(clusterIdx + 3);
          H.popup(b.pts, null, { materials: b.materials, x: jx - 2.1, z: jz + 1.0, scale: 0.58 + rng() * 0.14, sway: 0.22, sight: false });
        }
      }
    }
  }

  // 11. LIVING WORLD (paper-life.js — all 4 behaviors from DESIGN_SPEC.md §1 LIFE, paused during reading)
  const life = createLife({
    scene: H.scene,
    camera: H.camera,
    heroHeight: WORLD.heroHeight,
    seed: WORLD.seed + 500,
    wind: [0.85, 0.35],
    box: { w: 12, d: 10, h: 4.5 },
  });

  // (a) 1–3 gentle falling petals/leaves near the planters
  life.fallers({
    count: 6,
    cut: 'petal',
    colors: [INK.ivoire, INK.tuile, INK.sauge],
    size: [0.09, 0.14],
    fall: [0.22, 0.38],
    sway: 0.32,
    tumble: 1.1,
    land: 7,
    wind: 0.35,
  });

  // (b) Chimney smoke puffs behind the rehearsal studio every ~7.5 s
  life.puffs({
    at: [{ object: studio.smokeAnchor, offset: [0, 0, 0] }],
    perEmitter: 2,
    life: 7.5,
    rise: 0.36,
    size: [0.16, 0.36],
    drift: 0.24,
    colors: [INK.ivoire, INK.brume],
  });

  // (c) Subtle drifting cloud shadow across cobblestones in 24 s (luminance shift <= 5%)
  life.cloudShadows({
    count: 2,
    size: [9, 14],
    alpha: 0.055,
    speed: 0.42,
    color: INK.lie,
  });

  // (d) 2 paper birds alternating perch & gentle lateral crossing every 18–26 s (never in front of board papers)
  const bird1 = buildPaperBird({ paper: H.paper, seed: WORLD.seed + 191 });
  const bird2 = buildPaperBird({ paper: H.paper, seed: WORLD.seed + 195 });
  const birdGroup = new THREE.Group();
  birdGroup.name = 'life'; // excluded from static card count
  birdGroup.add(bird1.group, bird2.group);
  H.scene.add(birdGroup);

  const perches = [
    new THREE.Vector3(-12.2, 6.2, -9.8),  // studio eave
    new THREE.Vector3(12.2, 6.6, -9.8),   // café eave
    new THREE.Vector3(-14.6, 4.9, -4.0),  // kiosk rim
    new THREE.Vector3(16.6, 4.1, -4.9),   // poster column cap
  ];
  const birdStates = [
    { bird: bird1, period: 21, phase: 2, from: 0, to: 1 },
    { bird: bird2, period: 25, phase: 13, from: 2, to: 3 },
  ];
  const updateBirds = (t) => {
    for (const bs of birdStates) {
      const cycle = ((t + bs.phase) % bs.period) / bs.period;
      const flyFrac = 0.24; // ~5s lateral glide, ~16-20s perched
      const pA = perches[bs.from], pB = perches[bs.to];
      if (cycle < flyFrac) {
        const u = cycle / flyFrac;
        const s = u * u * (3 - 2 * u);
        bs.bird.group.position.lerpVectors(pA, pB, s);
        bs.bird.group.position.y += Math.sin(u * Math.PI) * 3.8;
        bs.bird.group.rotation.y = Math.atan2(pB.x - pA.x, pB.z - pA.z) - Math.PI / 2;
        bs.bird.flap(0.2 + Math.sin(t * 15) * 0.55);
      } else if (cycle < 0.5) {
        bs.bird.group.position.copy(pB);
        bs.bird.group.rotation.y = Math.sin(t * 0.6 + bs.phase) * 0.35;
        bs.bird.flap(0.15);
      } else if (cycle < 0.5 + flyFrac) {
        const u = (cycle - 0.5) / flyFrac;
        const s = u * u * (3 - 2 * u);
        bs.bird.group.position.lerpVectors(pB, pA, s);
        bs.bird.group.position.y += Math.sin(u * Math.PI) * 3.6;
        bs.bird.group.rotation.y = Math.atan2(pA.x - pB.x, pA.z - pB.z) - Math.PI / 2;
        bs.bird.flap(0.2 + Math.sin(t * 15 + 1) * 0.55);
      } else {
        bs.bird.group.position.copy(pA);
        bs.bird.group.rotation.y = Math.sin(t * 0.5 + bs.phase) * 0.35;
        bs.bird.flap(0.15);
      }
    }
  };

  // 12. Diegetic ground click target ring + proximity lantern & prompt tracking
  const inkRing = createInkTargetRing(H.scene);
  let nearBoard = false;
  let lanternGlow = 0.15;
  let readingPaused = false;

  H.onStep((t, dt) => {
    if (!readingPaused) {
      life.update(dt, H.target);
      updateBirds(t);
    }
    inkRing.update(dt);

    // Distance from hero to board reading point (0, -4.8)
    const hp = H.heroPos;
    if (hp) {
      const dist = Math.hypot(hp.x - WORLD.readPoint.x, hp.z - WORLD.readPoint.z);
      if (!nearBoard && dist <= WORLD.promptOpenDist) {
        nearBoard = true;
        onProximityChange?.(true);
      } else if (nearBoard && dist >= WORLD.promptCloseDist) {
        nearBoard = false;
        onProximityChange?.(false);
      }
      const targetGlow = nearBoard ? 0.65 : 0.15;
      // Smooth 500 ms lantern transition
      lanternGlow += (targetGlow - lanternGlow) * Math.min(1, dt * 6.0);
      board.setLanternGlow(lanternGlow);
    }
  });

  H.onRestart(() => {
    life.reset(H.target);
    nearBoard = false;
    lanternGlow = 0.15;
    board.setLanternGlow(0.15);
    onProximityChange?.(false);
  });

  // 13. Start the harness loop
  H.start();

  // 14. Pointer interaction on canvas: click board to open immediately, click ground to walk there
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pointer = new THREE.Vector2();
  const hitPt = new THREE.Vector3();
  let downPos = null;

  const setPointerNDC = (ev) => {
    const rect = H.renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  };

  H.renderer.domElement.addEventListener('pointermove', (ev) => {
    if (H.inputLocked) return;
    setPointerNDC(ev);
    raycaster.setFromCamera(pointer, H.camera);
    const hitBoard = raycaster.intersectObject(board.hitMesh, false).length > 0;
    H.renderer.domElement.style.cursor = hitBoard ? 'pointer' : 'default';
  });

  H.renderer.domElement.addEventListener('pointerdown', (ev) => {
    if (H.inputLocked) return;
    downPos = { x: ev.clientX, y: ev.clientY };
  });

  H.renderer.domElement.addEventListener('pointerup', (ev) => {
    if (H.inputLocked || !downPos) return;
    const moved = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
    downPos = null;
    if (moved > 8) return;

    setPointerNDC(ev);
    raycaster.setFromCamera(pointer, H.camera);
    if (raycaster.intersectObject(board.hitMesh, false).length > 0) {
      inkRing.hide();
      H.clearWalkTarget();
      onOpenBoard?.();
      return;
    }

    // Walk toward clicked cobblestone/ground point (clamped inside walkArea)
    if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
      const tx = THREE.MathUtils.clamp(hitPt.x, WORLD.walkArea.x0 + 0.5, WORLD.walkArea.x1 - 0.5);
      const tz = THREE.MathUtils.clamp(hitPt.z, WORLD.walkArea.z0 + 0.5, WORLD.walkArea.z1 - 0.5);
      H.setWalkTarget(tx, tz);
      inkRing.show(tx, tz);
    }
  });

  return {
    harness: H,
    setReadingMode(paused) {
      readingPaused = !!paused;
      H.setInputLocked(readingPaused);
      if (readingPaused) inkRing.hide();
    },
    isNearBoard: () => nearBoard,
    playPaperFlap(up = true, size = 0.55) {
      H.sound?.unlock();
      H.sound?.flap({ size, up, pan: 0, distance: 0 });
    },
    setMuted(muted) {
      H.sound?.setMuted(muted);
    },
    getMuted() {
      return Boolean(H.sound?.muted);
    },
    dispose() {
      heroModel.dispose();
    },
  };
}
