// State 4 (Timeline AI): Cozy Battle-Pass × Calendar UI inspired by Animal Crossing / Petit Planet.
// Horizontal milestone rail (Paliers 01 -> 08) with rich click-to-inspect detail panel and linked task jumps.

export function createTimelineUI({ container, timeline, onOpenTask, onClose, announce }) {
  const milestones = timeline?.milestones || [];
  const totalTiers = milestones.length;
  let isOpen = false;
  let selectedIndex = 0;
  let showReflection = false;
  let returnLabel = 'Retour à la place';
  const nodeButtons = [];

  container.innerHTML = '';
  container.setAttribute('role', 'dialog');
  container.setAttribute('aria-modal', 'true');
  container.setAttribute('aria-labelledby', 'timeline-title');
  container.hidden = true;

  const frame = document.createElement('div');
  frame.className = 'timeline-frame';

  // ---- Header (ACNH nameplate + Battle-Pass season progress + actions) ----
  const header = document.createElement('header');
  header.className = 'timeline-header';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'timeline-title-wrap';

  const h2 = document.createElement('h2');
  h2.id = 'timeline-title';
  h2.className = 'timeline-title';
  h2.innerHTML = '<span class="timeline-star" aria-hidden="true">✦</span> Timeline AI · Synergy';

  const seasonPill = document.createElement('span');
  seasonPill.className = 'timeline-season-pill';
  seasonPill.innerHTML = `
    <span class="timeline-season-label">3 → 9 déc. 2026</span>
    <span class="timeline-season-sep" aria-hidden="true">·</span>
    <span class="timeline-season-tier">Palier ${totalTiers}/${totalTiers}</span>
    <span class="timeline-season-track" aria-hidden="true"><span class="timeline-season-fill"></span></span>
  `;

  titleWrap.append(h2, seasonPill);

  const actions = document.createElement('div');
  actions.className = 'timeline-actions';

  const reflectBtn = document.createElement('button');
  reflectBtn.type = 'button';
  reflectBtn.className = 'paper-btn paper-btn--quiet';
  reflectBtn.setAttribute('aria-pressed', 'false');
  reflectBtn.textContent = 'Bilan réflexif';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'paper-btn';
  closeBtn.textContent = returnLabel;

  actions.append(reflectBtn, closeBtn);
  header.append(titleWrap, actions);

  // ---- Main body (Battle-Pass calendar track + Inspection panel) ----
  const body = document.createElement('div');
  body.className = 'timeline-body';

  // Battle-Pass horizontal calendar rail
  const trackWrap = document.createElement('div');
  trackWrap.className = 'bp-track-wrap';

  const track = document.createElement('div');
  track.className = 'bp-track';
  track.setAttribute('role', 'tablist');
  track.setAttribute('aria-label', 'Jalons chronologiques de la Timeline AI');

  milestones.forEach((m, idx) => {
    const tierStr = String(m.tier ?? idx + 1).padStart(2, '0');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bp-node';
    btn.id = `bp-tab-${tierStr}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-controls', 'bp-detail-panel');
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.dataset.tier = tierStr;

    // Calendar date header pill
    const dateChip = document.createElement('span');
    dateChip.className = 'bp-date-chip';
    dateChip.textContent = m.dateLabel;

    // Tier medal on the golden battle-pass rail
    const medalWrap = document.createElement('span');
    medalWrap.className = 'bp-medal-wrap';
    medalWrap.setAttribute('aria-hidden', 'true');
    const medal = document.createElement('span');
    medal.className = 'bp-medal';
    medal.textContent = tierStr;
    const check = document.createElement('span');
    check.className = 'bp-medal-check';
    check.textContent = '✓';
    medalWrap.append(medal, check);

    // Reward-style card body
    const card = document.createElement('span');
    card.className = 'bp-card';

    const toolBadge = document.createElement('span');
    toolBadge.className = 'bp-tool-badge';
    toolBadge.textContent = m.tool;

    const cardTitle = document.createElement('span');
    cardTitle.className = 'bp-card-title';
    cardTitle.textContent = m.title;

    const taskRow = document.createElement('span');
    taskRow.className = 'bp-task-chips';
    (m.tasks || []).forEach((tNum) => {
      const chip = document.createElement('span');
      chip.className = 'bp-task-chip';
      chip.textContent = `T${tNum}`;
      taskRow.appendChild(chip);
    });

    card.append(toolBadge, cardTitle, taskRow);
    btn.append(dateChip, medalWrap, card);

    btn.addEventListener('click', () => {
      showReflection = false;
      reflectBtn.setAttribute('aria-pressed', 'false');
      selectTier(idx, { scrollIntoView: true });
    });

    nodeButtons.push(btn);
    track.appendChild(btn);
  });

  trackWrap.appendChild(track);

  // ---- Detail Inspection Panel (updates on click) ----
  const detail = document.createElement('section');
  detail.id = 'bp-detail-panel';
  detail.className = 'bp-detail';
  detail.setAttribute('role', 'tabpanel');
  detail.setAttribute('aria-live', 'polite');

  const detailHead = document.createElement('div');
  detailHead.className = 'bp-detail-head';

  const detailMeta = document.createElement('div');
  detailMeta.className = 'bp-detail-meta';

  const detailTier = document.createElement('span');
  detailTier.className = 'bp-detail-tier';

  const detailDate = document.createElement('span');
  detailDate.className = 'bp-detail-date';

  const detailTool = document.createElement('span');
  detailTool.className = 'bp-detail-tool';

  detailMeta.append(detailTier, detailDate, detailTool);

  const detailTitle = document.createElement('h3');
  detailTitle.className = 'bp-detail-title';

  const detailTasks = document.createElement('div');
  detailTasks.className = 'bp-detail-tasks';

  detailHead.append(detailMeta, detailTitle, detailTasks);

  const detailGrid = document.createElement('div');
  detailGrid.className = 'bp-detail-grid';

  const boxAsk = document.createElement('div');
  boxAsk.className = 'bp-info-box bp-info-box--ask';
  const boxAskH = document.createElement('h4');
  boxAskH.textContent = 'Demande & livrable (synthèse)';
  const boxAskP = document.createElement('p');
  boxAsk.append(boxAskH, boxAskP);

  const boxHuman = document.createElement('div');
  boxHuman.className = 'bp-info-box bp-info-box--human';
  const boxHumanH = document.createElement('h4');
  boxHumanH.textContent = 'Apport IA & reprise humaine';
  const boxHumanP = document.createElement('p');
  boxHuman.append(boxHumanH, boxHumanP);

  detailGrid.append(boxAsk, boxHuman);

  const detailFooter = document.createElement('div');
  detailFooter.className = 'bp-detail-footer';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'paper-btn';
  prevBtn.textContent = '← Palier précédent';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'paper-btn paper-btn--primary';
  nextBtn.textContent = 'Palier suivant →';

  detailFooter.append(prevBtn, nextBtn);
  detail.append(detailHead, detailGrid, detailFooter);

  // ---- Optional Reflection Summary Panel (toggled via "Bilan réflexif") ----
  const reflectionPanel = document.createElement('section');
  reflectionPanel.className = 'bp-reflection';
  reflectionPanel.hidden = true;
  if (timeline?.reflection) {
    const rTitle = document.createElement('h3');
    rTitle.className = 'bp-detail-title';
    rTitle.textContent = 'Bilan réflexif · Collaboration humain–IA (Groupe 5)';

    const rIntro = document.createElement('p');
    rIntro.className = 'bp-reflection-intro';
    rIntro.textContent = timeline.intro || '';

    const rGrid = document.createElement('div');
    rGrid.className = 'bp-detail-grid';

    const rAi = document.createElement('div');
    rAi.className = 'bp-info-box bp-info-box--ask';
    rAi.innerHTML = '<h4>Valeur ajoutée de l’IA</h4>';
    const rAiP = document.createElement('p');
    rAiP.textContent = timeline.reflection.aiAddedValue || '';
    rAi.appendChild(rAiP);

    const rHuman = document.createElement('div');
    rHuman.className = 'bp-info-box bp-info-box--human';
    rHuman.innerHTML = '<h4>Maîtrise & décisions humaines</h4>';
    const rHumanP = document.createElement('p');
    rHumanP.textContent = timeline.reflection.humanOwnership || '';
    rHuman.appendChild(rHumanP);

    rGrid.append(rAi, rHuman);
    reflectionPanel.append(rTitle, rIntro, rGrid);
  }

  body.append(trackWrap, detail, reflectionPanel);
  frame.append(header, body);
  container.appendChild(frame);

  function renderDetail() {
    const m = milestones[selectedIndex];
    if (!m) return;
    const tierStr = String(m.tier ?? selectedIndex + 1).padStart(2, '0');

    detail.hidden = showReflection;
    reflectionPanel.hidden = !showReflection;

    nodeButtons.forEach((b, i) => {
      const active = !showReflection && i === selectedIndex;
      b.setAttribute('aria-selected', String(active));
      b.classList.toggle('is-selected', active);
    });

    detail.setAttribute('aria-labelledby', `bp-tab-${tierStr}`);
    detailTier.textContent = `Palier ${tierStr} / ${String(totalTiers).padStart(2, '0')}`;
    detailDate.textContent = m.dateLabel;
    detailTool.textContent = m.tool;
    detailTitle.textContent = m.title;

    detailTasks.innerHTML = '';
    (m.tasks || []).forEach((tNum) => {
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = 'bp-link-task';
      tBtn.textContent = `Ouvrir Tâche ${tNum} →`;
      tBtn.addEventListener('click', () => onOpenTask?.(tNum));
      detailTasks.appendChild(tBtn);
    });

    boxAskP.textContent = m.requestAndDeliverable || '';
    boxHumanP.textContent = m.aiContributionAndHumanReview || '';

    prevBtn.disabled = selectedIndex <= 0;
    nextBtn.disabled = selectedIndex >= milestones.length - 1;
  }

  function selectTier(index, { scrollIntoView = false } = {}) {
    if (index < 0 || index >= milestones.length) return;
    selectedIndex = index;
    renderDetail();
    const btn = nodeButtons[selectedIndex];
    if (scrollIntoView && btn) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    const m = milestones[selectedIndex];
    announce?.(`Palier ${m.tier} sur ${totalTiers} : ${m.title}`);
  }

  reflectBtn.addEventListener('click', () => {
    showReflection = !showReflection;
    reflectBtn.setAttribute('aria-pressed', String(showReflection));
    reflectBtn.textContent = showReflection ? 'Voir les paliers' : 'Bilan réflexif';
    renderDetail();
  });

  prevBtn.addEventListener('click', () => selectTier(selectedIndex - 1, { scrollIntoView: true }));
  nextBtn.addEventListener('click', () => selectTier(selectedIndex + 1, { scrollIntoView: true }));
  closeBtn.addEventListener('click', () => onClose?.());

  container.addEventListener('keydown', (ev) => {
    if (!isOpen) return;
    if (ev.key === 'ArrowLeft' && selectedIndex > 0) {
      ev.preventDefault();
      showReflection = false;
      reflectBtn.setAttribute('aria-pressed', 'false');
      reflectBtn.textContent = 'Bilan réflexif';
      selectTier(selectedIndex - 1, { scrollIntoView: true });
      nodeButtons[selectedIndex]?.focus();
    } else if (ev.key === 'ArrowRight' && selectedIndex < milestones.length - 1) {
      ev.preventDefault();
      showReflection = false;
      reflectBtn.setAttribute('aria-pressed', 'false');
      reflectBtn.textContent = 'Bilan réflexif';
      selectTier(selectedIndex + 1, { scrollIntoView: true });
      nodeButtons[selectedIndex]?.focus();
    }
  });

  renderDetail();

  function open({ tier = null, fromBoard = false } = {}) {
    isOpen = true;
    showReflection = false;
    reflectBtn.setAttribute('aria-pressed', 'false');
    reflectBtn.textContent = 'Bilan réflexif';
    returnLabel = fromBoard ? 'Retour au panneau' : 'Retour à la place';
    closeBtn.textContent = returnLabel;

    if (tier != null) {
      const idx = milestones.findIndex((m) => Number(m.tier) === Number(tier));
      if (idx >= 0) selectedIndex = idx;
    }
    renderDetail();
    container.hidden = false;
    requestAnimationFrame(() => {
      container.classList.add('is-open');
      const target = nodeButtons[selectedIndex] || closeBtn;
      target?.focus();
      target?.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' });
    });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    container.classList.remove('is-open');
    container.hidden = true;
  }

  return {
    open,
    close,
    selectTier,
    isOpen: () => isOpen,
  };
}
