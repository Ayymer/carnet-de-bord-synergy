// Synergy · La place des échanges — Main state machine (Place <-> Panneau <-> Fiche)

import { loadTasks } from './data/tasksData.js';
import { loadTimeline } from './data/timelineData.js';
import { applyPaperUITheme } from './ui/paperUITheme.js';
import { createBoardUI } from './ui/boardUI.js';
import { createSheetUI } from './ui/sheetUI.js';
import { createTimelineUI } from './ui/timelineUI.js';
import { createTownSquare } from './world/square.js';

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

async function boot() {
  applyPaperUITheme();

  const liveRegion = document.getElementById('live-region');
  const announce = (msg) => {
    if (!liveRegion) return;
    liveRegion.textContent = '';
    requestAnimationFrame(() => { liveRegion.textContent = msg; });
  };

  const hintEl = document.getElementById('place-hint');
  const proximityBtn = document.getElementById('proximity-tag');
  const skipOpenBtn = document.getElementById('skip-open-board');
  const soundBtn = document.getElementById('sound-toggle');
  const openTimelineBtn = document.getElementById('open-timeline-btn');
  const boardEl = document.getElementById('board-overlay');
  const sheetEl = document.getElementById('sheet-overlay');
  const timelineEl = document.getElementById('timeline-overlay');
  const fallbackEl = document.getElementById('fallback-carnet');
  const fallbackListEl = document.getElementById('fallback-list');

  const [{ tasks, completedCount, totalCount }, timeline] = await Promise.all([
    loadTasks(),
    loadTimeline().catch(() => null),
  ]);

  // State machine: 'place' | 'panneau' | 'fiche' | 'timeline'
  let state = 'place';
  let timelineReturnState = 'place';
  let lastTaskNumber = '01';
  let world = null;

  const setState = (next) => {
    state = next;
    document.body.dataset.viewState = next;
    world?.setReadingMode(next !== 'place');
    if (proximityBtn) {
      const showTag = next === 'place' && Boolean(world?.isNearBoard());
      proximityBtn.classList.toggle('is-visible', showTag);
      proximityBtn.setAttribute('aria-hidden', String(!showTag));
      proximityBtn.tabIndex = showTag ? 0 : -1;
    }
  };

  const openBoard = (focusNumber = null) => {
    if (state === 'panneau') return;
    hintEl?.classList.add('is-faded');
    world?.playPaperFlap(true, 0.72);
    timelineUI?.close();
    sheetUI.close();
    boardUI.setDimmed(false);
    boardUI.open({ focusNumber: focusNumber || lastTaskNumber });
    setState('panneau');
    announce(`Panneau ouvert : Carnet de bord Synergy, ${completedCount} tâches terminées sur ${totalCount}.`);
  };

  const openTimeline = ({ tier = null } = {}) => {
    if (!timelineUI || state === 'timeline') return;
    timelineReturnState = state === 'panneau' ? 'panneau' : 'place';
    hintEl?.classList.add('is-faded');
    world?.playPaperFlap(true, 0.6);
    sheetUI.close();
    if (timelineReturnState === 'panneau') {
      boardUI.setDimmed(true);
    }
    timelineUI.open({ tier, fromBoard: timelineReturnState === 'panneau' });
    setState('timeline');
    announce(`Timeline AI ouverte : ${timeline?.totalTiers || 0} jalons chronologiques.`);
  };

  const closeTimeline = () => {
    if (state !== 'timeline') return;
    world?.playPaperFlap(false, 0.52);
    timelineUI?.close();
    if (timelineReturnState === 'panneau') {
      boardUI.setDimmed(false);
      setState('panneau');
      boardUI.focusPin(lastTaskNumber);
      announce('Retour au panneau des treize billets.');
    } else {
      setState('place');
      announce('Retour sur la place.');
    }
  };

  const openSheet = (task) => {
    lastTaskNumber = task.number;
    world?.playPaperFlap(true, 0.48);
    timelineUI?.close();
    if (!boardUI.isOpen()) {
      boardUI.open({ focusNumber: task.number });
    }
    boardUI.setDimmed(true);
    sheetUI.open(task.number);
    setState('fiche');
  };

  const backToBoard = () => {
    if (state !== 'fiche') return;
    world?.playPaperFlap(false, 0.45);
    sheetUI.close();
    boardUI.setDimmed(false);
    setState('panneau');
    boardUI.focusPin(lastTaskNumber);
    announce('Retour au panneau des treize billets.');
  };

  const backToSquare = () => {
    if (state === 'place') return;
    world?.playPaperFlap(false, 0.68);
    sheetUI.close();
    boardUI.setDimmed(false);
    boardUI.close();
    setState('place');
    announce('Retour sur la place.');
  };

  const boardUI = createBoardUI({
    container: boardEl,
    tasks,
    completedCount,
    totalCount,
    onSelectTask: (task) => openSheet(task),
    onOpenTimeline: () => openTimeline(),
    onClose: () => backToSquare(),
  });

  const timelineUI = timeline && timelineEl
    ? createTimelineUI({
        container: timelineEl,
        timeline,
        onOpenTask: (taskNum) => {
          const t = tasks.find((item) => item.number === String(taskNum).padStart(2, '0'));
          if (t) openSheet(t);
        },
        onClose: () => closeTimeline(),
        announce,
      })
    : null;
  if (!timelineUI && openTimelineBtn) openTimelineBtn.hidden = true;

  const sheetUI = createSheetUI({
    container: sheetEl,
    tasks,
    totalCount,
    onNavigate: (task) => {
      lastTaskNumber = task.number;
      world?.playPaperFlap(true, 0.35);
    },
    onBackToBoard: () => backToBoard(),
    onBackToSquare: () => backToSquare(),
    announce,
  });

  // Populate accessible fallback list (shown automatically if WebGL is unavailable)
  if (fallbackListEl) {
    fallbackListEl.innerHTML = '';
    tasks.forEach((task) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'board-list-row';
      const n = document.createElement('span'); n.className = 'board-list-num'; n.textContent = task.number;
      const t = document.createElement('span'); t.className = 'board-list-title'; t.textContent = task.navTitle;
      const p = document.createElement('span'); p.className = 'board-list-phase'; p.textContent = task.phaseTab.label;
      const s = document.createElement('span'); s.className = `status-stamp status-stamp--${task.stamp.key}`; s.textContent = `${task.stamp.symbol} ${task.stamp.label}`;
      btn.append(n, t, p, s);
      btn.addEventListener('click', () => openSheet(task));
      li.appendChild(btn);
      fallbackListEl.appendChild(li);
    });
  }

  // Initialize 3D Papercraft world if WebGL is supported
  if (supportsWebGL()) {
    world = createTownSquare({
      tasks,
      onOpenBoard: () => openBoard(),
      onProximityChange: (near) => {
        if (!proximityBtn) return;
        const show = near && state === 'place';
        proximityBtn.classList.toggle('is-visible', show);
        proximityBtn.setAttribute('aria-hidden', String(!show));
        proximityBtn.tabIndex = show ? 0 : -1;
      },
      onFirstInput: () => {
        hintEl?.classList.add('is-faded');
      },
    });
    // Hide hint in ?capture mode
    if (new URLSearchParams(location.search).has('capture')) {
      hintEl?.remove();
    }
  } else if (fallbackEl) {
    fallbackEl.hidden = false;
    hintEl?.remove();
    soundBtn?.remove();
  }

  // Button bindings
  proximityBtn?.addEventListener('click', () => openBoard());
  skipOpenBtn?.addEventListener('click', () => openBoard());
  openTimelineBtn?.addEventListener('click', () => openTimeline());

  soundBtn?.addEventListener('click', () => {
    if (!world) return;
    const nextMuted = !world.getMuted();
    world.setMuted(nextMuted);
    soundBtn.setAttribute('aria-pressed', String(nextMuted));
    soundBtn.textContent = nextMuted ? 'Son coupé' : 'Son actif';
  });

  // Global keyboard shortcuts (E when near board, T for Timeline AI, Escape for layered close)
  addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (state === 'timeline') {
        ev.preventDefault();
        closeTimeline();
      } else if (state === 'fiche') {
        ev.preventDefault();
        backToBoard();
      } else if (state === 'panneau') {
        ev.preventDefault();
        backToSquare();
      }
      return;
    }
    if ((ev.key === 't' || ev.key === 'T') && state === 'place' && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      ev.preventDefault();
      openTimeline();
      return;
    }
    if ((ev.key === 'e' || ev.key === 'E') && state === 'place' && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      if (world?.isNearBoard()) {
        ev.preventDefault();
        openBoard();
      }
    }
  });

  // Expose lightweight QA helper alongside __papercraft
  window.__synergyCarnet = {
    getState: () => state,
    openBoard: () => openBoard(),
    openTimeline: (tier = null) => openTimeline({ tier }),
    closeTimeline,
    openTask: (num) => {
      const t = tasks.find((item) => item.number === String(num).padStart(2, '0'));
      if (t) {
        if (state === 'place') openBoard(t.number);
        openSheet(t);
      }
    },
    backToBoard,
    backToSquare,
    completedCount,
    totalCount,
    timelineTiers: timeline?.totalTiers || 0,
  };
}

boot().catch((err) => {
  console.error('Synergy Carnet de bord initialization error:', err);
  const fb = document.getElementById('fallback-carnet');
  if (fb) fb.hidden = false;
});
