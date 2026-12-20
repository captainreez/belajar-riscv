import { qsa, on } from '../ui/dom.js';
import { getProgress, markSectionSeen } from './progress.js';

/**
 * Melacak section modul yang sudah dilihat (>= 50% selama >= 1,5 dtk atau diinteraksi)
 * serta memperbarui indikator titik pada TOC.
 * @param {object} opts - Opsi pelacak.
 * @param {string} opts.moduleId - ID modul aktif.
 * @returns {{ refreshToc: () => void, destroy: () => void }} API pelacak.
 */
export function initSectionTracker({ moduleId }) {
  const sections = qsa('section.scene[data-section]');
  const totalSections = sections.length;
  const timers = new Map();
  const offs = [];

  function refreshToc() {
    const progress = getProgress();
    const seen = new Set(progress.modules?.[moduleId]?.sectionsSeen || []);
    for (const link of qsa('[data-toc] a[data-toc-section]')) {
      const secId = link.getAttribute('data-toc-section');
      link.classList.toggle('is-seen', seen.has(secId));
    }
  }

  function mark(secId) {
    markSectionSeen(moduleId, secId, totalSections);
    refreshToc();
  }

  sections.forEach((sec) => {
    const secId = sec.getAttribute('data-section');
    const stage = sec.querySelector('[data-interactive]');
    if (stage && secId) {
      const onInteract = () => mark(secId);
      offs.push(
        on(stage, 'click', onInteract, { once: true }),
        on(stage, 'keydown', onInteract, { once: true })
      );
    }
  });

  let observer = null;
  if (typeof IntersectionObserver === 'function' && sections.length > 0) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const secId = entry.target.getAttribute('data-section');
          if (!secId) continue;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            if (!timers.has(secId)) {
              const id = window.setTimeout(() => {
                timers.delete(secId);
                mark(secId);
              }, 1500);
              timers.set(secId, id);
            }
          } else if (timers.has(secId)) {
            window.clearTimeout(timers.get(secId));
            timers.delete(secId);
          }
        }
      },
      { threshold: [0.5] }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  refreshToc();

  return {
    refreshToc,
    destroy() {
      if (observer) observer.disconnect();
      for (const id of timers.values()) window.clearTimeout(id);
      timers.clear();
      offs.forEach((off) => off());
    },
  };
}
