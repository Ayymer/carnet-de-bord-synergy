// State 3 (Fiche au premier plan): Crisp textured cardstock HTML article showing the full sanitized task Markdown.
// Prev/Next (<- / ->), Back to Board (Esc / backdrop click, restoring focus to exact pin), Return to Square.

import { renderMarkdownToFragment } from './markdown.js';

export function createSheetUI({ container, tasks, totalCount, onNavigate, onBackToBoard, onBackToSquare, announce }) {
  let isOpen = false;
  let currentIndex = -1;

  container.innerHTML = '';
  container.setAttribute('role', 'dialog');
  container.setAttribute('aria-modal', 'true');
  container.setAttribute('aria-labelledby', 'sheet-title');
  container.hidden = true;

  // Lie 26% backdrop veil
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';

  // Crisp cardstock sheet
  const article = document.createElement('article');
  article.className = 'sheet-card';
  article.setAttribute('lang', 'fr');

  // Top bar: task counter + phase + status + quick close
  const topBar = document.createElement('header');
  topBar.className = 'sheet-header';

  const kickerRow = document.createElement('div');
  kickerRow.className = 'sheet-kicker-row';

  const taskCounter = document.createElement('span');
  taskCounter.className = 'sheet-counter';

  const phaseBadge = document.createElement('span');
  phaseBadge.className = 'sheet-phase';

  const statusStamp = document.createElement('span');
  statusStamp.className = 'status-stamp';

  kickerRow.append(taskCounter, phaseBadge, statusStamp);

  const titleEl = document.createElement('h2');
  titleEl.id = 'sheet-title';
  titleEl.className = 'sheet-title';

  topBar.append(kickerRow, titleEl);

  // Scrollable editorial Markdown body
  const bodyEl = document.createElement('div');
  bodyEl.className = 'sheet-body';
  bodyEl.setAttribute('tabindex', '0');

  // Footer navigation controls
  const footer = document.createElement('footer');
  footer.className = 'sheet-footer';

  const navGroup = document.createElement('div');
  navGroup.className = 'sheet-nav-group';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'paper-btn';
  prevBtn.textContent = '← Précédente';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'paper-btn';
  nextBtn.textContent = 'Suivante →';

  navGroup.append(prevBtn, nextBtn);

  const exitGroup = document.createElement('div');
  exitGroup.className = 'sheet-exit-group';

  const backBoardBtn = document.createElement('button');
  backBoardBtn.type = 'button';
  backBoardBtn.className = 'paper-btn paper-btn--primary';
  backBoardBtn.textContent = 'Retour au panneau';

  const backSquareBtn = document.createElement('button');
  backSquareBtn.type = 'button';
  backSquareBtn.className = 'paper-btn paper-btn--quiet';
  backSquareBtn.textContent = 'Retour à la place';

  exitGroup.append(backBoardBtn, backSquareBtn);
  footer.append(navGroup, exitGroup);

  article.append(topBar, bodyEl, footer);
  container.append(backdrop, article);

  function renderTask(index) {
    currentIndex = index;
    const task = tasks[index];
    if (!task) return;

    article.dataset.taskNumber = task.number;
    article.style.setProperty('--phase-color', task.phaseTab.color);
    article.style.setProperty('--stamp-border', task.stamp.border);

    taskCounter.textContent = `Tâche ${task.number} sur ${totalCount}`;
    phaseBadge.textContent = task.phase;
    statusStamp.className = `status-stamp status-stamp--${task.stamp.key}`;
    statusStamp.textContent = `${task.stamp.symbol} ${task.stamp.label}`;

    titleEl.textContent = task.displayTitle;

    bodyEl.innerHTML = '';
    bodyEl.appendChild(renderMarkdownToFragment(task.contentMarkdown));
    bodyEl.scrollTop = 0;

    prevBtn.disabled = index <= 0;
    nextBtn.disabled = index >= tasks.length - 1;

    announce?.(`Tâche ${task.number} sur ${totalCount} : ${task.displayTitle}`);
  }

  function open(taskNumber) {
    const idx = tasks.findIndex((t) => t.number === taskNumber);
    if (idx < 0) return;
    isOpen = true;
    renderTask(idx);
    container.hidden = false;
    requestAnimationFrame(() => {
      container.classList.add('is-open');
      backBoardBtn.focus();
    });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    container.classList.remove('is-open');
    container.hidden = true;
  }

  // Events
  backdrop.addEventListener('click', () => onBackToBoard?.());
  backBoardBtn.addEventListener('click', () => onBackToBoard?.());
  backSquareBtn.addEventListener('click', () => onBackToSquare?.());

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      renderTask(currentIndex - 1);
      onNavigate?.(tasks[currentIndex]);
    }
  });
  nextBtn.addEventListener('click', () => {
    if (currentIndex < tasks.length - 1) {
      renderTask(currentIndex + 1);
      onNavigate?.(tasks[currentIndex]);
    }
  });

  // Keyboard navigation (ArrowLeft / ArrowRight) + Focus trap inside open sheet
  container.addEventListener('keydown', (ev) => {
    if (!isOpen) return;
    if (ev.key === 'ArrowLeft' && currentIndex > 0) {
      ev.preventDefault();
      renderTask(currentIndex - 1);
      onNavigate?.(tasks[currentIndex]);
      return;
    }
    if (ev.key === 'ArrowRight' && currentIndex < tasks.length - 1) {
      ev.preventDefault();
      renderTask(currentIndex + 1);
      onNavigate?.(tasks[currentIndex]);
      return;
    }
    if (ev.key === 'Tab') {
      const focusables = [...article.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]')];
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  });

  return {
    open,
    close,
    isOpen: () => isOpen,
    getCurrentTask: () => (currentIndex >= 0 ? tasks[currentIndex] : null),
  };
}
