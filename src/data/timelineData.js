// Loads the synthesized chronological AI assistance milestones from Macro export (ai-timeline-source.json).

export async function loadTimeline() {
  const res = await fetch('./data/ai-timeline-source.json', { cache: 'no-store' });
  if (!res.ok) throw new Error(`Impossible de charger ai-timeline-source.json (${res.status})`);
  const raw = await res.json();
  const milestones = Array.isArray(raw.milestones) ? raw.milestones : [];
  return {
    title: raw.title || 'Timeline AI — Projet Marketing (Synergy)',
    subtitle: raw.subtitle || '',
    intro: raw.intro || '',
    milestones,
    reflection: raw.reflection || null,
    totalTiers: milestones.length,
  };
}
