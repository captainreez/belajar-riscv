import { initPage } from '../app/shell.js';
import { CHAPTERS, MODULES } from '../data/modules.js';
import { getProgress, subscribeProgress } from '../app/progress.js';
import { h, qs } from '../ui/dom.js';

initPage({});

function renderRoadmap() {
  const host = qs('#home-roadmap');
  const statsEl = qs('#home-progress-summary');
  if (!host) return;

  const progress = getProgress();
  const completedCount = MODULES.filter((m) => progress.modules?.[m.id]?.completed).length;

  if (statsEl) {
    statsEl.textContent = `${completedCount} dari ${MODULES.length} modul selesai.`;
  }

  host.replaceChildren(
    ...CHAPTERS.map((ch) => {
      const mods = MODULES.filter((m) => m.chapter === ch.id);
      return h('article', { class: 'card' },
        h('div', { class: 'home-chapter__head' },
          h('span', { class: 'home-chapter__bar', style: { background: `var(${ch.colorVar})` }, 'aria-hidden': 'true' }),
          h('h3', { style: { margin: 0 } }, ch.title)
        ),
        h('ul', { class: 'home-mod-list' },
          ...mods.map((m) => {
            const modState = progress.modules?.[m.id];
            const statusText = modState?.completed
              ? 'Selesai'
              : modState?.sectionsSeen?.length
                ? 'Sedang dipelajari'
                : m.ready
                  ? 'Siap dipelajari'
                  : 'Segera hadir';

            return h('li', { class: 'home-mod-card', 'data-testid': `home-station-${m.id}` },
              h('div', { class: 'home-mod-card__meta' },
                h('span', { class: 'mono' }, `M${String(m.no).padStart(2, '0')} · ±${m.minutes} mnt`),
                h('span', null, statusText)
              ),
              m.ready
                ? h('a', { class: 'home-mod-card__title', href: m.file }, m.title)
                : h('span', { class: 'home-mod-card__title' }, m.title),
              h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)', color: 'var(--text-muted)' } }, m.objectives[0])
            );
          })
        )
      );
    })
  );
}

renderRoadmap();
subscribeProgress(renderRoadmap);
