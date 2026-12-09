// Printed watercolor-cream ground for Synergy · La place des échanges (DESIGN_SPEC.md §1 GROUND & §2 Axe de lecture)
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { INK, WORLD } from '../data/palette.js';

/** Smooth Catmull-Rom sampling for curved paths (no straight ground lines > 15% width). */
function sampleCurve(ctrl, segsPerSpan = 16) {
  const pts = [];
  const p = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]];
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, z0] = p[i - 1], [x1, z1] = p[i], [x2, z2] = p[i + 1], [x3, z3] = p[i + 2];
    for (let s = 0; s < segsPerSpan; s++) {
      const t = s / segsPerSpan, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * x1) + (-x0 + x2) * t + (2 * x0 - 5 * x1 + 4 * x2 - x3) * t2 + (-x0 + 3 * x1 - 3 * x2 + x3) * t3);
      const z = 0.5 * ((2 * z1) + (-z0 + z2) * t + (2 * z0 - 5 * z1 + 4 * z2 - z3) * t2 + (-z0 + 3 * z1 - 3 * z2 + z3) * t3);
      pts.push([x, z]);
    }
  }
  pts.push(ctrl[ctrl.length - 1]);
  return pts;
}

/** Build an irregular closed ring polygon (outer or inner) around center (cx, cz). */
function irregularEllipse(cx, cz, rx, rz, n, r, amp = 0.35) {
  const ph1 = r() * Math.PI * 2, ph2 = r() * Math.PI * 2;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const wob = 1 + (Math.sin(a * 3 + ph1) * 0.55 + Math.cos(a * 5 + ph2) * 0.35) * (amp / Math.min(rx, rz));
    out.push([cx + Math.cos(a) * rx * wob, cz + Math.sin(a) * rz * wob]);
  }
  return out;
}

export function buildTownGround(H) {
  const { bounds } = WORLD;

  H.printGround(({ g, W, H: Hp, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
    // 1. Watercolor-cream base washes (quiet luminance variation ±4%)
    washes([
      P2.mix(INK.sable, INK.ivoire, 0.45),
      P2.mix(INK.sable, INK.brume, 0.16),
      P2.mix(INK.sable, INK.chanvre, 0.14),
      INK.ivoire,
    ], {
      scales: [
        [55, 220, 520, 0.24],
        [180, 60, 165, 0.16],
        [520, 16, 44, 0.08],
      ],
    });

    // 2. Torn-edge muted paper turf framing the outer plaza (fibrous cream fringe, zero straight lines)
    const turfCol = P2.mix(INK.sauge, INK.sable, 0.44);
    const turfDeep = P2.mix(INK.pin, INK.sauge, 0.58);
    const fringe = P2.rgba(INK.ivoire, 0.78);

    // Outer park meadow covering the entire sheet seamlessly (zero rectangular seam lines),
    // with the central plaza courtyard stamped cleanly on top via a single organic torn fringe.
    g.fillStyle = turfCol;
    g.fillRect(0, 0, W, Hp);

    // Secondary softer sage-pin washes inside the outer gardens
    const gardenDots = [
      [-26, -24, 12, 7], [24, -24, 13, 8], [-24, 2, 8, 9], [25, 1, 9, 8],
      [-18, 17, 10, 6], [19, 17, 11, 6], [0, -24, 14, 6],
    ];
    for (const [cx, cz, rx, rz] of gardenDots) {
      torn(irregularEllipse(cx, cz, rx, rz, 28, rnd, 0.9), P2.rgba(turfDeep, 0.32), P2.rgba(INK.ivoire, 0.35));
    }

    // 3. Central plaza sandy-cream courtyard sheet (torn-edge inner clearing)
    const plazaSheet = irregularEllipse(-0.5, 0.5, 15.2, 10.2, 42, rnd, 0.55);
    torn(plazaSheet, P2.mix(INK.sable, INK.ivoire, 0.32), fringe);

    // 4. Irregular elliptical cobblestone ring: center (-1, 0), radii 12 and 7, thickness 1.8
    const ringOuter = irregularEllipse(-1, 0, 12.9, 7.9, 54, rnd, 0.45);
    const ringInner = irregularEllipse(-1, 0, 11.1, 6.1, 48, rnd, 0.38);

    // Subtle mortar bed under the cobblestone ring
    torn(ringOuter, P2.mix(INK.chanvre, INK.sable, 0.55), P2.rgba(INK.ivoire, 0.55));
    torn(ringInner, P2.mix(INK.sable, INK.ivoire, 0.48), P2.rgba(INK.ivoire, 0.65));

    // Helper to stamp hand-inked cobblestones along a polyline
    const drawCobblesAlong = (pts, halfWidth, { step = 0.92, tones = [INK.sable, P2.mix(INK.sable, INK.chanvre, 0.45), P2.mix(INK.sable, INK.ivoire, 0.5), P2.mix(INK.chanvre, INK.sable, 0.25)], skipFn = null } = {}) => {
      g.save();
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
        const seg = Math.hypot(x1 - x0, z1 - z0);
        if (seg < 1e-4) continue;
        const ux = (x1 - x0) / seg, uz = (z1 - z0) / seg;
        const nx = -uz, nz = ux;
        let d = acc;
        while (d < seg) {
          const px = x0 + ux * d, pz = z0 + uz * d;
          if (!skipFn || !skipFn(px, pz)) {
            const rows = Math.max(2, Math.round((halfWidth * 2) / 0.85));
            for (let row = 0; row < rows; row++) {
              const frac = (row + 0.5) / rows - 0.5;
              const off = frac * halfWidth * 1.78 + (rnd() - 0.5) * 0.14;
              const cx = px + nx * off + (rnd() - 0.5) * 0.12;
              const cz = pz + nz * off + (rnd() - 0.5) * 0.12;
              const w = (0.62 + rnd() * 0.52) * ppu;
              const h = (0.48 + rnd() * 0.34) * ppu;
              const ang = Math.atan2(uz, ux) + (rnd() - 0.5) * 0.18;
              const col = tones[Math.floor(rnd() * tones.length)];

              g.save();
              g.translate(X(cx), Z(cz));
              g.rotate(ang);
              // Subtle contact shadow on lower-right side
              g.fillStyle = P2.rgba(INK.lie, 0.18);
              g.beginPath();
              g.roundRect(-w * 0.46 + 1.4, -h * 0.46 + 1.6, w * 0.92, h * 0.92, h * 0.24);
              g.fill();
              // Cobble body
              g.fillStyle = col;
              g.beginPath();
              g.roundRect(-w * 0.46, -h * 0.46, w * 0.92, h * 0.92, h * 0.24);
              g.fill();
              // Lit upper-left lip
              g.strokeStyle = P2.rgba(INK.ivoire, 0.52);
              g.lineWidth = 1.2;
              g.beginPath();
              g.moveTo(-w * 0.34, h * 0.32);
              g.lineTo(-w * 0.34, -h * 0.34);
              g.lineTo(w * 0.32, -h * 0.34);
              g.stroke();
              // Broken mortar joint ink on shaded side
              g.strokeStyle = P2.rgba(INK.lie, 0.32);
              g.lineWidth = 1.1;
              g.beginPath();
              g.moveTo(w * 0.36, -h * 0.22);
              g.lineTo(w * 0.36, h * 0.36);
              g.lineTo(-w * 0.2, h * 0.36);
              g.stroke();
              g.restore();
            }
          }
          d += step * (0.85 + rnd() * 0.3);
        }
        acc = d - seg;
      }
      g.restore();
    };

    // Ring centerline for cobblestones
    const ringMid = irregularEllipse(-1, 0, 12.0, 7.0, 64, rnd, 0.38);
    ringMid.push(ringMid[0]);
    drawCobblesAlong(ringMid, 0.9, { step: 0.95 });

    // 5. Two short curved radial paths joining the main loop (west toward kiosk/studio, east toward café/column)
    const radialWest = sampleCurve([[-13.2, -3.5], [-10.5, -2.1], [-7.2, -0.5], [-3.2, 0.8]], 10);
    const radialEast = sampleCurve([[12.8, -4.2], [9.8, -2.5], [6.4, -1.2], [2.4, -0.2]], 10);
    torn(bandOf(radialWest, 1.05), P2.mix(INK.chanvre, INK.sable, 0.58), P2.rgba(INK.ivoire, 0.45));
    torn(bandOf(radialEast, 1.05), P2.mix(INK.chanvre, INK.sable, 0.58), P2.rgba(INK.ivoire, 0.45));
    drawCobblesAlong(radialWest, 0.85, { step: 0.92 });
    drawCobblesAlong(radialEast, 0.85, { step: 0.92 });

    // 6. Main leading line: (-2, 8) -> (-4, 4) -> (1, 0) -> (0, -4.8), band width 2.8
    const mainPath = sampleCurve([[-2, 8.2], [-4, 4], [1, 0], [0, -4.8]], 16);
    torn(bandOf(mainPath, 1.4), P2.mix(INK.chanvre, INK.sable, 0.46), P2.rgba(INK.ivoire, 0.65));
    drawCobblesAlong(mainPath, 1.2, {
      step: 0.88,
      tones: [
        P2.mix(INK.sable, INK.ivoire, 0.45),
        INK.sable,
        P2.mix(INK.chanvre, INK.sable, 0.4),
        P2.mix(INK.sable, INK.brume, 0.2),
      ],
      // Leave clean threshold right in front of the noticeboard for the 3 Acier stones
      skipFn: (px, pz) => pz < -4.2 && Math.abs(px) < 2.2,
    });

    // 7. Three Acier threshold stones interrupting the ring before the board like notebook tabs
    const thresholdStones = [
      { x: -1.35, z: -4.95, w: 1.08, h: 0.72, ang: -0.08 },
      { x:  0.00, z: -5.15, w: 1.24, h: 0.78, ang:  0.03 },
      { x:  1.35, z: -4.92, w: 1.08, h: 0.72, ang:  0.07 },
    ];
    for (const s of thresholdStones) {
      g.save();
      g.translate(X(s.x), Z(s.z));
      g.rotate(s.ang);
      const pw = s.w * ppu, ph = s.h * ppu;
      g.fillStyle = P2.rgba(INK.lie, 0.28);
      g.beginPath();
      g.roundRect(-pw / 2 + 2, -ph / 2 + 2.2, pw, ph, ph * 0.22);
      g.fill();
      g.fillStyle = INK.acier;
      g.beginPath();
      g.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.22);
      g.fill();
      // Lit edge + subtle Brume inner band
      g.fillStyle = P2.rgba(INK.brume, 0.35);
      g.beginPath();
      g.roundRect(-pw * 0.38, -ph * 0.34, pw * 0.76, ph * 0.22, ph * 0.1);
      g.fill();
      g.strokeStyle = P2.rgba(INK.ivoire, 0.65);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-pw * 0.44, ph * 0.3);
      g.lineTo(-pw * 0.44, -ph * 0.42);
      g.lineTo(pw * 0.4, -ph * 0.42);
      g.stroke();
      g.restore();
    }

    // 8. Soft clustered drifts of tiny grass blades & spring petals outside the central walk lane
    drifts((px, py) => {
      const wx = bounds.x0 + px / ppu;
      const wz = bounds.z0 + py / ppu;
      // Keep the central corridor crisp and clean
      if (Math.abs(wx) < 9 && wz > -6 && wz < 6) return;
      const r0 = rnd();
      g.save();
      g.translate(px, py);
      g.rotate(rnd() * Math.PI);
      if (r0 < 0.72) {
        g.fillStyle = P2.rgba(r0 < 0.36 ? INK.sauge : INK.pin, 0.26);
        g.beginPath();
        g.ellipse(0, 0, (0.14 + rnd() * 0.16) * ppu, (0.05 + rnd() * 0.05) * ppu, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillStyle = P2.rgba(r0 < 0.86 ? INK.ivoire : INK.tuile, 0.38);
        g.beginPath();
        g.arc(0, 0, (0.06 + rnd() * 0.06) * ppu, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }, { n: 5500, inside: 0.45, outside: 0.015, threshold: 0.64 });
  }, { ppu: 22, seed: WORLD.seed + 2 });
}
