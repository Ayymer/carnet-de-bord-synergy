// State 2 (Panneau): Physical wood-framed cork bulletin board holding all 13 pinned Synergy task papers.
// Exact 5/4/4 coordinates & signed angles on desktop (>=900px), 3-column grid on mobile (390x844), plus list view toggle.

export function createBoardUI({ container, tasks, completedCount, totalCount, onSelectTask, onOpenTimeline, onClose }) {
  let isOpen = false;
  let listMode = false;
  const pinButtons = new Map();

  container.innerHTML = '';
  container.setAttribute('role', 'dialog');
  container.setAttribute('aria-modal', 'true');
  container.setAttribute('aria-labelledby', 'board-title');
  container.hidden = true;

  const frame = document.createElement('div');
  frame.className = 'board-frame';

  // Fixed wooden top beam header
  const header = document.createElement('header');
  header.className = 'board-header';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'board-title-wrap';

  const h1 = document.createElement('h2');
  h1.id = 'board-title';
  h1.className = 'board-title';
  h1.textContent = 'Carnet de bord · Synergy (Groupe 5)';

  const counter = document.createElement('span');
  counter.className = 'board-counter';
  const counterText = document.createElement('span');
  counterText.className = 'board-counter-text';
  counterText.textContent = `${completedCount}/${totalCount} terminées`;
  const counterTrack = document.createElement('span');
  counterTrack.className = 'board-counter-track';
  counterTrack.setAttribute('aria-hidden', 'true');
  const counterFill = document.createElement('span');
  counterFill.className = 'board-counter-fill';
  counterFill.style.width = `${Math.round((completedCount / Math.max(1, totalCount)) * 100)}%`;
  counterTrack.appendChild(counterFill);
  counter.append(counterText, counterTrack);

  titleWrap.append(h1, counter);

  const actions = document.createElement('div');
  actions.className = 'board-actions';

  const timelineBtn = document.createElement('button');
  timelineBtn.type = 'button';
  timelineBtn.className = 'paper-btn paper-btn--primary';
  timelineBtn.textContent = '✦ Timeline AI';
  timelineBtn.addEventListener('click', () => onOpenTimeline?.());

  const listBtn = document.createElement('button');
  listBtn.type = 'button';
  listBtn.className = 'paper-btn paper-btn--quiet';
  listBtn.setAttribute('aria-pressed', 'false');
  listBtn.textContent = 'Liste';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'paper-btn';
  closeBtn.textContent = 'Retour à la place';

  actions.append(timelineBtn, listBtn, closeBtn);
  header.append(titleWrap, actions);

  // Cork pin surface (5/4/4 pinned papers)
  const cork = document.createElement('div');
  cork.className = 'board-cork';
  cork.setAttribute('role', 'region');
  cork.setAttribute('aria-label', 'Les treize billets du carnet de bord');

  // Accessible vertical list view (toggled on demand or small/zoomed screens)
  const listView = document.createElement('ol');
  listView.className = 'board-list-view';
  listView.hidden = true;

  // Build all 13 pinned papers in strict 01 -> 13 Tab order
  tasks.forEach((task) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pin-card pin-card--${task.phaseKey} pin-card--${task.theme.fastener}`;
    btn.dataset.taskNumber = task.number;
    btn.style.setProperty('--pin-x', `${task.pin.x}%`);
    btn.style.setProperty('--pin-y', `${task.pin.y}%`);
    btn.style.setProperty('--pin-angle', `${task.pin.angle}deg`);
    btn.style.setProperty('--phase-color', task.phaseTab.color);
    btn.style.setProperty('--stamp-border', task.stamp.border);
    btn.style.setProperty('--pin-color', task.theme.pinColor);
    btn.setAttribute('aria-label', `Tâche ${task.number} sur ${totalCount} : ${task.navTitle}, ${task.phaseTab.label}, ${task.status}`);

    // Fastener (alternating pin or matte washi tape, never overlapping task number)
    const fastener = document.createElement('span');
    fastener.className = `pin-fastener pin-fastener--${task.theme.fastener}`;
    fastener.setAttribute('aria-hidden', 'true');

    // Phase tab with bespoke visual grammar (solid, 1/2/3 notches, striped, chevron, double rule)
    const tab = document.createElement('span');
    tab.className = `pin-phase pin-phase--${task.phaseTab.pattern}`;
    if (task.phaseTab.notches) tab.dataset.notches = String(task.phaseTab.notches);
    tab.textContent = task.phaseTab.label;

    // Task number
    const num = document.createElement('span');
    num.className = 'pin-number';
    num.textContent = task.number;

    // Optional Phase-2 illustration slot OR subtle geometric stationery motif (never an empty box)
    if (task.theme.illustrationSlot?.src) {
      const img = document.createElement('img');
      img.className = 'pin-illus';
      img.src = task.theme.illustrationSlot.src;
      img.alt = task.theme.illustrationSlot.alt || '';
      btn.appendChild(img);
    } else {
      const motif = document.createElement('span');
      motif.className = `pin-motif pin-motif--${task.theme.motif}`;
      motif.setAttribute('aria-hidden', 'true');
      btn.appendChild(motif);
    }

    // Short navigation title
    const label = document.createElement('span');
    label.className = 'pin-title';
    label.textContent = task.navTitle;

    // Independent status stamp (Encre on Ivoire, colored border)
    const stamp = document.createElement('span');
    stamp.className = `status-stamp status-stamp--${task.stamp.key}`;
    stamp.textContent = `${task.stamp.symbol} ${task.stamp.label}`;

    btn.append(fastener, tab, num, label, stamp);
    btn.addEventListener('click', (ev) => {
      onSelectTask?.(task, btn, ev);
    });

    pinButtons.set(task.number, btn);
    cork.appendChild(btn);

    // Also add corresponding row in the accessible list view
    const li = document.createElement('li');
    const rowBtn = document.createElement('button');
    rowBtn.type = 'button';
    rowBtn.className = 'board-list-row';
    rowBtn.innerHTML = ''; // safe DOM construction below
    const rNum = document.createElement('span');
    rNum.className = 'board-list-num';
    rNum.textContent = task.number;
    const rTitle = document.createElement('span');
    rTitle.className = 'board-list-title';
    rTitle.textContent = task.navTitle;
    const rPhase = document.createElement('span');
    rPhase.className = 'board-list-phase';
    rPhase.textContent = task.phaseTab.label;
    const rStamp = document.createElement('span');
    rStamp.className = `status-stamp status-stamp--${task.stamp.key}`;
    rStamp.textContent = `${task.stamp.symbol} ${task.stamp.label}`;
    rowBtn.append(rNum, rTitle, rPhase, rStamp);
    rowBtn.addEventListener('click', (ev) => onSelectTask?.(task, rowBtn, ev));
    li.appendChild(rowBtn);
    listView.appendChild(li);
  });

  frame.append(header, cork, listView);
  container.appendChild(frame);

  listBtn.addEventListener('click', () => {
    listMode = !listMode;
    listBtn.setAttribute('aria-pressed', String(listMode));
    listBtn.textContent = listMode ? 'Panneau' : 'Liste';
    cork.hidden = listMode;
    listView.hidden = !listMode;
  });

  closeBtn.addEventListener('click', () => onClose?.());

  function open({ focusNumber = null } = {}) {
    isOpen = true;
    container.hidden = false;
    requestAnimationFrame(() => {
      container.classList.add('is-open');
      const targetBtn = (focusNumber && pinButtons.get(focusNumber)) || pinButtons.get('01') || closeBtn;
      targetBtn?.focus();
    });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    container.classList.remove('is-open');
    container.hidden = true;
  }

  function focusPin(number) {
    const btn = pinButtons.get(number);
    if (btn && !listMode) btn.focus();
  }

  function setDimmed(dimmed) {
    container.classList.toggle('is-dimmed', !!dimmed);
    if (dimmed) container.setAttribute('aria-hidden', 'true');
    else container.removeAttribute('aria-hidden');
  }

  return {
    open,
    close,
    focusPin,
    setDimmed,
    isOpen: () => isOpen,
    getPinElement: (number) => pinButtons.get(number) || null,
  };
}
