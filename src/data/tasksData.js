// Loads read-only tasks-source.json and merges DESIGN_SPEC.md §4 pin layout, short nav labels, and Phase-2 themes.

import { getPaperTheme, PHASE_TABS, STATUS_STAMPS } from './paperThemes.js';

// Fixed reference pin layout on the cork surface below the header (DESIGN_SPEC.md §4 — never re-randomized)
export const PIN_LAYOUT = Object.freeze({
  '01': { navTitle: 'Retrouver le projet Synergy',        x: 10, y: 17, angle: -3, phaseKey: 'cadrage' },
  '02': { navTitle: 'Répartir les premiers rôles',        x: 30, y: 16, angle:  2, phaseKey: 'cadrage' },
  '03': { navTitle: 'Ouvrir le wiki et le carnet',        x: 50, y: 18, angle: -1, phaseKey: 'cadrage' },
  '04': { navTitle: 'Former le trio et cadrer le brief',  x: 70, y: 16, angle:  3, phaseKey: 'cadrage' },
  '05': { navTitle: 'Réunir les éléments graphiques',     x: 90, y: 17, angle: -2, phaseKey: 'cadrage' },
  '06': { navTitle: 'Définir l’offre et la marque',       x: 15, y: 49, angle:  2, phaseKey: 'seance1' },
  '07': { navTitle: 'Étudier le marché',                  x: 38, y: 50, angle: -2, phaseKey: 'seance2' },
  '08': { navTitle: 'Tenir le carnet et la Timeline AI',  x: 62, y: 48, angle:  3, phaseKey: 'pilotage' },
  '09': { navTitle: 'Organiser les deux livrables',       x: 85, y: 50, angle: -2, phaseKey: 'pilotage' },
  '10': { navTitle: 'Comparer les solutions existantes',  x: 15, y: 82, angle: -2, phaseKey: 'seance3' },
  '11': { navTitle: 'Construire la stratégie marketing',  x: 38, y: 81, angle:  2, phaseKey: 'strategie' },
  '12': { navTitle: 'Présenter l’étude de cas',           x: 62, y: 83, angle: -3, phaseKey: 'restitution' },
  '13': { navTitle: 'Mettre en forme le carnet',          x: 85, y: 81, angle:  1, phaseKey: 'restitution' },
});

/** Remove leading "07 — " from fullTitle so the sheet header never duplicates the task number. */
export function cleanTaskTitle(fullTitle, number) {
  if (!fullTitle) return '';
  const re = new RegExp(`^0?${Number(number)}\\s*[—–-]\\s*`);
  return fullTitle.replace(re, '').trim();
}

export async function loadTasks() {
  const candidates = ['./data/tasks-source.json', '../tasks-source.json'];
  let raw = null;
  let lastErr = null;
  for (const url of candidates) {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) { raw = await res.json(); break; }
    } catch (err) {
      lastErr = err;
    }
  }
  if (!Array.isArray(raw)) {
    throw new Error(`Impossible de charger tasks-source.json (${lastErr?.message || 'HTTP'})`);
  }

  const tasks = raw.map((item) => {
    const num = String(item.number).padStart(2, '0');
    const pin = PIN_LAYOUT[num] || { navTitle: item.shortTitle, x: 50, y: 50, angle: 0, phaseKey: 'cadrage' };
    const theme = getPaperTheme(num);
    const phaseTab = PHASE_TABS[pin.phaseKey] || PHASE_TABS.cadrage;
    const stamp = STATUS_STAMPS[item.status] || STATUS_STAMPS['À faire'];
    return Object.freeze({
      ...item,
      number: num,
      displayTitle: cleanTaskTitle(item.fullTitle, num),
      navTitle: pin.navTitle,
      pin: { x: pin.x, y: pin.y, angle: pin.angle },
      phaseKey: pin.phaseKey,
      phaseTab,
      stamp,
      theme,
    });
  });

  const completedCount = tasks.filter((t) => Boolean(t.completed)).length;
  return { tasks, completedCount, totalCount: tasks.length };
}
