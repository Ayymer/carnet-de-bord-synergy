// Phase-2 modular contract: Hero Placeholder Doll (DESIGN_SPEC.md §3 — 02 · Personne au carnet).
// Swappable without touching walking controls, collision radius, spawn, reading point, or camera.
// Built as a 16-card 3D T-card paper model verified with __papercraft.clips() for zero clipping.

import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { INK, WORLD } from '../data/palette.js';

/**
 * Create the Hero 3D paper doll.
 * Returns { root, height, stride(walked, gait), dispose() }
 */
export function createHero({ paper, height = WORLD.heroHeight, seed = WORLD.seed + 20 } = {}) {
  const h = height;
  const T = 0.065; // card thickness (~1.8% of heroHeight)
  const GAP = T * 1.45; // clean air gap between adjacent planes so zero cards ever clip

  // Proportions from DESIGN_SPEC.md §3: legs 0.27h, trapezoid coat 0.39h, head 0.34h
  const legH = 0.27 * h;   // ~0.972
  const coatH = 0.39 * h;  // ~1.404
  const headH = 0.34 * h;  // ~1.224
  const hipY = legH;       // ~0.972
  const neckY = legH + coatH; // ~2.376

  const root = new THREE.Group();
  root.name = 'hero-synergy';

  const baseCard = {
    paper,
    thickness: T,
    edgeWidth: 0.045,
    pxPerUnit: 72,
    back: 'mirror',
    contact: { amount: 0, height: 0 },
    folds: [],
  };

  // Helper to build a named card mesh cleanly
  const card = (name, pts, paint, opts = {}) => {
    const m = makeCard(pts, { ...baseCard, seed: seed++, paint, ...opts });
    m.name = name;
    return m;
  };

  // ---- 1 & 2. TORSO (Trapezoid Acier coat front + trimmed back profile T) ----
  const coatFrontPts = [
    [-0.64, 0], [0.64, 0], [0.50, coatH], [-0.50, coatH],
  ];
  const paintCoatFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(INK.acier, 0.1), P2.shade(INK.acier, -0.14), 0.35);
    P.felt(0.75);
    // Two jacket lapels (Encre / Brume collar accents)
    P.layer((g) => {
      g.beginPath();
      g.moveTo(0, box.y1);
      g.lineTo(-box.w * 0.26, box.y1);
      g.lineTo(-box.w * 0.12, box.y0 + box.h * 0.56);
      g.lineTo(0, box.y0 + box.h * 0.72);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(0, box.y1);
      g.lineTo(box.w * 0.26, box.y1);
      g.lineTo(box.w * 0.12, box.y0 + box.h * 0.56);
      g.lineTo(0, box.y0 + box.h * 0.72);
      g.closePath();
      g.fill();
    }, P2.shade(INK.acier, -0.22), { lip: 0.75, depth: 0.7 });
    // Ivory shirt triangle at collar
    P.layer([
      [-box.w * 0.13, box.y1],
      [box.w * 0.13, box.y1],
      [0, box.y0 + box.h * 0.72],
    ], INK.ivoire, { lip: 0.6, depth: 0.6 });
    // Diagonal left pocket + Encre seam
    P.layer([
      [-box.w * 0.34, box.y0 + box.h * 0.24],
      [-box.w * 0.08, box.y0 + box.h * 0.32],
      [-box.w * 0.10, box.y0 + box.h * 0.14],
      [-box.w * 0.36, box.y0 + box.h * 0.08],
    ], P2.shade(INK.acier, 0.18), { lip: 0.7, depth: 0.65 });
    // Center coat buttons
    P.draw((g) => {
      g.fillStyle = INK.encre;
      for (const fy of [0.52, 0.34, 0.18]) {
        g.beginPath();
        g.arc(0, box.y0 + box.h * fy, box.w * 0.036, 0, Math.PI * 2);
        g.fill();
      }
    });
    P.innerShade(INK.lie, { alpha: 0.24, blurPx: 8 });
  };
  const coatFront = card('torso-front', coatFrontPts, paintCoatFront, {
    back: (P) => {
      P.gradient(P2.shade(INK.acier, 0.06), P2.shade(INK.acier, -0.16), 0.3);
      P.felt(0.75);
      // Back yoke + center vent
      P.layer([[-0.48, coatH * 0.72], [0.48, coatH * 0.72], [0.50, coatH], [-0.50, coatH]], P2.shade(INK.acier, -0.15), { lip: 0.6, depth: 0.65 });
      P.draw((g) => {
        g.strokeStyle = P2.rgba(INK.encre, 0.45);
        g.lineWidth = 0.04;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, coatH * 0.35); g.stroke();
      });
    },
  });
  coatFront.position.set(0, hipY, 0);
  root.add(coatFront);

  // Torso profile card wholly behind coatFront (x from 0 to 0.42 in local frame -> rotated +90° goes -z)
  const coatSidePts = [[0.04, 0.04], [0.46, 0.04], [0.38, coatH - 0.04], [0.04, coatH - 0.04]];
  const coatSide = card('torso-side', coatSidePts, (P) => {
    P.gradient(P2.shade(INK.acier, -0.05), P2.shade(INK.acier, -0.22), 0.4);
    P.felt(0.75);
    P.innerShade(INK.lie, { alpha: 0.25, blurPx: 6 });
  });
  coatSide.rotation.y = Math.PI / 2; // local +x points toward -z (behind coatFront)
  coatSide.position.set(0, hipY, -T * 0.55);
  root.add(coatSide);

  // ---- 3. GOLDEN NOTEBOOK (Miel carnet glued proudly to front-right of jacket) ----
  const bookPts = P2.shape.roundedRect(0.36, 0.46, 0.04);
  const notebook = card('carnet-miel', bookPts, (P) => {
    const { box } = P;
    P.gradient(P2.shade(INK.miel, 0.12), P2.shade(INK.miel, -0.12), 0.3);
    P.felt(0.6);
    // Encre elastic band + Ivory page strip
    P.layer([[box.x1 - 0.07, box.y0 + 0.03], [box.x1 - 0.02, box.y0 + 0.03], [box.x1 - 0.02, box.y1 - 0.03], [box.x1 - 0.07, box.y1 - 0.03]], INK.ivoire, { lip: 0.5, depth: 0.5 });
    P.draw((g) => {
      g.fillStyle = INK.encre;
      g.fillRect(box.x1 - 0.12, box.y0, 0.032, box.h);
      g.fillStyle = INK.ivoire;
      g.fillRect(box.x0 + 0.06, box.y0 + box.h * 0.62, box.w * 0.48, 0.055);
    });
  }, { thickness: T * 0.75, edgeWidth: 0.03 });
  notebook.position.set(0.24, hipY + coatH * 0.26, T + 0.035);
  notebook.rotation.z = -0.14;
  root.add(notebook);

  // ---- 4 & 5. HEAD (Front + trimmed back profile T, readable face in 3/4 view) ----
  const headR = headH * 0.46;
  const headFrontPts = P2.shape.roundedRect(headR * 1.95, headH * 0.92, headR * 0.65);
  const paintHeadFront = (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) / 2;
    // Warm ivory skin tone contrasting clearly against ground
    P.gradient(P2.mix(INK.ivoire, '#FFFFFF', 0.22), P2.mix(INK.ivoire, INK.sable, 0.28), 0.2);
    P.felt(0.5);
    // Hair cap in Encre
    P.layer((g) => {
      g.beginPath();
      g.moveTo(box.x0 - 0.05, box.y0 + box.h * 0.62);
      g.quadraticCurveTo(cx, box.y0 + box.h * 0.78, box.x1 + 0.05, box.y0 + box.h * 0.64);
      g.lineTo(box.x1 + 0.05, box.y1 + 0.05);
      g.lineTo(box.x0 - 0.05, box.y1 + 0.05);
      g.closePath();
      g.fill();
    }, INK.encre, { lip: 0.85, depth: 0.75 });
    // Warm rosy cheeks (Tuile tint)
    P.draw((g) => {
      g.fillStyle = P2.rgba(INK.tuile, 0.28);
      g.beginPath(); g.ellipse(cx - box.w * 0.24, box.y0 + box.h * 0.34, box.w * 0.1, box.h * 0.06, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + box.w * 0.24, box.y0 + box.h * 0.34, box.w * 0.1, box.h * 0.06, 0, 0, Math.PI * 2); g.fill();
    });
    // Cut-out eyebrows + crisp readable eyes + calm smile
    P.layer((g) => {
      g.fillRect(cx - box.w * 0.28, box.y0 + box.h * 0.54, box.w * 0.16, box.h * 0.048);
      g.fillRect(cx + box.w * 0.12, box.y0 + box.h * 0.54, box.w * 0.16, box.h * 0.048);
    }, INK.encre, { lip: 0.4, depth: 0.45 });
    P.draw((g) => {
      g.fillStyle = INK.encre;
      g.beginPath(); g.arc(cx - box.w * 0.19, box.y0 + box.h * 0.43, box.w * 0.062, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + box.w * 0.19, box.y0 + box.h * 0.43, box.w * 0.062, 0, Math.PI * 2); g.fill();
      // Tiny eye highlights
      g.fillStyle = INK.ivoire;
      g.beginPath(); g.arc(cx - box.w * 0.21, box.y0 + box.h * 0.45, box.w * 0.022, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + box.w * 0.17, box.y0 + box.h * 0.45, box.w * 0.022, 0, Math.PI * 2); g.fill();
      // Calm smile
      g.strokeStyle = INK.encre;
      g.lineWidth = box.w * 0.04;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(cx, box.y0 + box.h * 0.31, box.w * 0.11, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    });
  };
  const headFront = card('head-front', headFrontPts, paintHeadFront, {
    back: (P) => {
      P.gradient(P2.shade(INK.encre, 0.08), INK.encre, 0.3);
      P.felt(0.6);
      P.marks('hatch', { color: P2.shade(INK.encre, 0.22), alpha: 0.22, size: 0.09, angle: 0.2 });
    },
  });
  headFront.position.set(0, neckY + 0.05, 0);
  root.add(headFront);

  // Head profile card wholly behind headFront and clear above torso-side
  const headSidePts = [[0.04, 0.04], [0.52, 0.04], [0.52, headH * 0.84], [0.04, headH * 0.84]];
  const headSide = card('head-side', headSidePts, (P) => {
    P.gradient(P2.shade(INK.encre, 0.08), INK.encre, 0.25);
    P.felt(0.6);
  });
  headSide.rotation.y = Math.PI / 2;
  headSide.position.set(0, neckY + 0.06, -T * 0.55);
  root.add(headSide);

  // ---- 6. HAIR TUFT (Mèche proud in front of head-front top) ----
  const tuftPts = [[-0.24, 0], [0.28, 0.02], [0.18, 0.24], [-0.05, 0.30], [-0.26, 0.14]];
  const hairTuft = card('hair-tuft', tuftPts, (P) => {
    P.gradient(P2.shade(INK.encre, 0.14), INK.encre, 0.4);
    P.felt(0.5);
  }, { thickness: T * 0.7, edgeWidth: 0.03 });
  hairTuft.position.set(-0.08, neckY + headH * 0.74, T + 0.03);
  root.add(hairTuft);

  // ---- 7–10. ARMS (Left & Right T-cards on shoulder pivots, spaced 2 thicknesses outside coat) ----
  const armH = coatH * 0.76;
  const armW = 0.24;
  const makeArm = (side) => {
    const piv = new THREE.Group();
    piv.name = side < 0 ? 'arm-left-pivot' : 'arm-right-pivot';
    piv.position.set(side * (0.50 + armW * 0.5 + GAP * 1.15), neckY - 0.14, 0);

    const armFront = card(`arm-${side < 0 ? 'L' : 'R'}-front`, P2.shape.roundedRect(armW, armH, 0.07), (P) => {
      const { box } = P;
      P.gradient(P2.shade(INK.acier, 0.08), P2.shade(INK.acier, -0.14), 0.3);
      P.felt(0.7);
      // Cuff + ivory hand at bottom
      P.layer([[box.x0, box.y0], [box.x1, box.y0], [box.x1, box.y0 + box.h * 0.24], [box.x0, box.y0 + box.h * 0.24]], INK.ivoire, { lip: 0.5, depth: 0.5 });
      P.layer([[box.x0, box.y0 + box.h * 0.23], [box.x1, box.y0 + box.h * 0.23], [box.x1, box.y0 + box.h * 0.31], [box.x0, box.y0 + box.h * 0.31]], INK.miel, { lip: 0.5, depth: 0.5 });
    });
    armFront.position.set(0, -armH + 0.10, 0);

    const armSide = card(`arm-${side < 0 ? 'L' : 'R'}-side`, [[0.03, 0.04], [0.22, 0.04], [0.22, armH - 0.06], [0.03, armH - 0.06]], (P) => {
      P.gradient(P2.shade(INK.acier, -0.08), P2.shade(INK.acier, -0.22), 0.3);
      P.felt(0.7);
    });
    armSide.rotation.y = Math.PI / 2;
    armSide.position.set(0, -armH + 0.10, -T * 0.55);

    piv.add(armFront, armSide);
    root.add(piv);
    return piv;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // ---- 11–16. LEGS + SHOES (Left & Right T-cards + 2 shoes on hip pivots, feet on y = 0) ----
  const legW = 0.26;
  const shoeH = 0.20;
  const makeLeg = (side) => {
    const piv = new THREE.Group();
    piv.name = side < 0 ? 'leg-left-pivot' : 'leg-right-pivot';
    piv.position.set(side * 0.26, hipY - 0.05, 0);

    const shaftH = legH - 0.12;
    const legFront = card(`leg-${side < 0 ? 'L' : 'R'}-front`, P2.shape.roundedRect(legW, shaftH, 0.05), (P) => {
      P.gradient(P2.shade(INK.encre, 0.12), INK.encre, 0.3);
      P.felt(0.65);
    });
    legFront.position.set(0, -shaftH + 0.02, 0);

    const legSide = card(`leg-${side < 0 ? 'L' : 'R'}-side`, [[0.03, 0.04], [0.22, 0.04], [0.22, shaftH - 0.04], [0.03, shaftH - 0.04]], (P) => {
      P.gradient(P2.shade(INK.encre, 0.05), INK.encre, 0.3);
      P.felt(0.65);
    });
    legSide.rotation.y = Math.PI / 2;
    legSide.position.set(0, -shaftH + 0.02, -T * 0.55);

    // Shoe card slightly forward of legFront so zero overlap with legFront
    const shoe = card(`shoe-${side < 0 ? 'L' : 'R'}`, P2.shape.roundedRect(legW * 1.18, shoeH, 0.06), (P) => {
      const { box } = P;
      P.gradient(P2.shade(INK.chanvre, 0.05), P2.shade(INK.chanvre, -0.22), 0.3);
      P.felt(0.6);
      P.layer([[box.x0, box.y0], [box.x1, box.y0], [box.x1, box.y0 + box.h * 0.28], [box.x0, box.y0 + box.h * 0.28]], INK.ivoire, { lip: 0.4, depth: 0.45 });
    }, { thickness: T * 0.85, edgeWidth: 0.03 });
    shoe.position.set(0, -hipY + 0.05, T + 0.02);

    piv.add(legFront, legSide, shoe);
    root.add(piv);
    return piv;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  const LEG_MAX = (18 * Math.PI) / 180;
  const ARM_MAX = (12 * Math.PI) / 180;

  function stride(walked, gait) {
    const phase = walked * 2.1;
    const s = Math.sin(phase) * gait;
    legL.rotation.x = s * LEG_MAX;
    legR.rotation.x = -s * LEG_MAX;
    armL.rotation.x = -s * ARM_MAX;
    armR.rotation.x = s * ARM_MAX * 0.8; // right side holds notebook slightly steadier
  }

  function dispose() {
    root.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          m?.map?.dispose();
          m?.emissiveMap?.dispose();
          m?.dispose();
        }
      }
    });
  }

  return { root, height: h, stride, dispose };
}
