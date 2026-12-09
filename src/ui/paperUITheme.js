// Phase-2 modular contract: Paper UI theme tokens, procedural cardstock & cork textures, timings, reduced-motion.
// Swapping UI skins later never affects task text, completion count, keyboard/touch controls, or focus return.

import { paperSheet } from 'papercraft/lib/paperkit-2d.js';
import { INK } from '../data/palette.js';

export const PAPER_UI_THEME = Object.freeze({
  skin: 'cozy-acnh-petit-planet',
  inks: INK,
  fonts: {
    display: "'SF Pro Rounded', ui-rounded, 'Avenir Next Rounded', 'Avenir LT Std', 'Avenir Next', 'Nunito', 'Quicksand', system-ui, -apple-system, sans-serif",
    body: "'Avenir LT Std', 'Avenir Next', 'SF Pro Rounded', ui-rounded, 'Nunito', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  timings: {
    boardMs: 560,
    sheetMs: 380,
    hintFadeMs: 1400,
  },
});

export function applyPaperUITheme(root = document.documentElement) {
  const s = root.style;
  for (const [k, v] of Object.entries(INK)) {
    s.setProperty(`--ink-${k}`, v);
  }
  s.setProperty('--font-display', PAPER_UI_THEME.fonts.display);
  s.setProperty('--font-body', PAPER_UI_THEME.fonts.body);
  s.setProperty('--dur-board', `${PAPER_UI_THEME.timings.boardMs}ms`);
  s.setProperty('--dur-sheet', `${PAPER_UI_THEME.timings.sheetMs}ms`);

  // Subtle procedural bristol fibre (±2% luminance behind text) & warm cork tile
  try {
    const bristol = paperSheet({ size: 256, color: INK.ivoire, seed: 41, fibres: 0.45, mottle: 0.025, grain: 0.018, tooth: 0.025, inclusions: 0.35 });
    s.setProperty('--tex-bristol', `url(${bristol.toDataURL('image/png')})`);

    const cork = paperSheet({ size: 256, color: '#C4AA8E', seed: 73, fibres: 1.4, mottle: 0.09, grain: 0.06, tooth: 0.08, inclusions: 1.8 });
    s.setProperty('--tex-cork', `url(${cork.toDataURL('image/png')})`);

    const wood = paperSheet({ size: 256, color: '#8E6F56', seed: 89, fibres: 1.6, mottle: 0.08, grain: 0.04, tooth: 0.05, direction: 0.85 });
    s.setProperty('--tex-wood', `url(${wood.toDataURL('image/png')})`);
  } catch {
    // Graceful fallback to solid CSS inks if canvas is unavailable
  }
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
