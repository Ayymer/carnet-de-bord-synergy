// Phase-2 modular contract: per-task paperTheme & illustrationSlot keyed by task number ('01'..'13').
// Swap in approved local illustrations or custom paper skins later without changing content, order, or navigation.

import { INK } from './palette.js';

export const PHASE_TABS = Object.freeze({
  cadrage:     { label: 'Cadrage',     color: INK.acier,   pattern: 'solid',   notches: 0 },
  seance1:     { label: 'Séance 1',    color: INK.acier,   pattern: 'notches', notches: 1 },
  seance2:     { label: 'Séance 2',    color: INK.acier,   pattern: 'notches', notches: 2 },
  seance3:     { label: 'Séance 3',    color: INK.acier,   pattern: 'notches', notches: 3 },
  pilotage:    { label: 'Pilotage',    color: INK.chanvre, pattern: 'striped', notches: 0 },
  strategie:   { label: 'Stratégie',   color: INK.tuile,   pattern: 'chevron', notches: 0 },
  restitution: { label: 'Restitution', color: INK.brume,   pattern: 'double',  notches: 0 },
});

export const STATUS_STAMPS = Object.freeze({
  'Terminé':  { symbol: '✓', label: 'Terminé',  border: INK.sauge,   key: 'done' },
  'En cours': { symbol: '◐', label: 'En cours', border: INK.miel,    key: 'progress' },
  'À faire':  { symbol: '○', label: 'À faire',  border: INK.ardoise, key: 'todo' },
});

/**
 * Default per-task visual dictionary.
 * To add bespoke artwork in Phase 2, populate `illustrationSlot`:
 *   { src: './assets/task-01.png', alt: 'Description FR', crop: 'cover' }
 * When `illustrationSlot` is null, a subtle geometric stationery motif is printed instead (never an empty box).
 */
export const PAPER_THEMES = Object.freeze({
  '01': { seed: 101, stock: INK.ivoire, fastener: 'pin',  pinColor: INK.acier,   motif: 'corner-rule',   phaseKey: 'cadrage',     illustrationSlot: null },
  '02': { seed: 102, stock: INK.ivoire, fastener: 'tape', pinColor: INK.sable,   motif: 'dot-grid',      phaseKey: 'cadrage',     illustrationSlot: null },
  '03': { seed: 103, stock: INK.ivoire, fastener: 'pin',  pinColor: INK.tuile,   motif: 'margin-tick',   phaseKey: 'cadrage',     illustrationSlot: null },
  '04': { seed: 104, stock: INK.ivoire, fastener: 'tape', pinColor: INK.brume,   motif: 'double-rule',   phaseKey: 'cadrage',     illustrationSlot: null },
  '05': { seed: 105, stock: INK.ivoire, fastener: 'pin',  pinColor: INK.miel,    motif: 'swatch-bars',   phaseKey: 'cadrage',     illustrationSlot: null },
  '06': { seed: 106, stock: INK.ivoire, fastener: 'tape', pinColor: INK.sable,   motif: 'arc-corner',    phaseKey: 'seance1',     illustrationSlot: null },
  '07': { seed: 107, stock: INK.ivoire, fastener: 'pin',  pinColor: INK.acier,   motif: 'axis-ticks',    phaseKey: 'seance2',     illustrationSlot: null },
  '08': { seed: 108, stock: INK.ivoire, fastener: 'tape', pinColor: INK.miel,    motif: 'ledger-lines',  phaseKey: 'pilotage',    illustrationSlot: null },
  '09': { seed: 109, stock: INK.ivoire, fastener: 'pin',  pinColor: INK.sauge,   motif: 'split-columns', phaseKey: 'pilotage',    illustrationSlot: null },
  '10': { seed: 110, stock: INK.ivoire, fastener: 'tape', pinColor: INK.brume,   motif: 'quadrant',      phaseKey: 'seance3',     illustrationSlot: null },
  '11': { seed: 111, stock: INK.ivoire, fastener: 'pin',  pinColor: INK.tuile,   motif: 'chevron-band',  phaseKey: 'strategie',   illustrationSlot: null },
  '12': { seed: 112, stock: INK.ivoire, fastener: 'tape', pinColor: INK.sable,   motif: 'frame-marks',   phaseKey: 'restitution', illustrationSlot: null },
  '13': { seed: 113, stock: INK.ivoire, fastener: 'pin',  pinColor: INK.acier,   motif: 'corner-rule',   phaseKey: 'restitution', illustrationSlot: null },
});

export function getPaperTheme(number) {
  return PAPER_THEMES[number] || {
    seed: 199,
    stock: INK.ivoire,
    fastener: 'pin',
    pinColor: INK.acier,
    motif: 'corner-rule',
    phaseKey: 'cadrage',
    illustrationSlot: null,
  };
}
