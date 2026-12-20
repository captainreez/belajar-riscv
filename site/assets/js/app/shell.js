import { h, qs, qsa, on } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { CHAPTERS, MODULES, getModuleById, getModuleNeighbors } from '../data/modules.js';
import { applySettings, cycleTheme, getSettings, toggleMotion } from './settings.js';
import { getProgress, markModuleVisited, subscribeProgress } from './progress.js';
import { initSectionTracker } from './section-tracker.js';
import { initGlossaryTooltips } from './glossary.js';
import { mountQuiz } from '../ui/quiz.js';

const BETA_DISMISS_KEY = 'rvlab:beta:dismissed';

function getRootPrefix() {
  const page = document.body?.dataset?.page || '';
  return ['module', 'lab', 'ref', 'dev'].includes(page) ? '../' : '';
}

function renderBetaBanner(prefix) {
  let dismissed = false;
  try {
    dismissed = window.sessionStorage.getItem(BETA_DISMISS_KEY) === '1';
  } catch {
    dismissed = false;
  }
  if (dismissed) return null;

  const banner = h('div', { class: 'beta-banner', role: 'region', 'aria-label': 'Status pengembangan' },
    h('div', { class: 'beta-banner__inner' },
      h('span', null, 'Versi Beta · RISC-V Visual Lab sedang dibangun bertahap per modul.'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        'aria-label': 'Tutup banner beta',
        onClick: () => {
          banner.remove();
          try { window.sessionStorage.setItem(BETA_DISMISS_KEY, '1'); } catch { /* abaikan */ }
        },
      }, 'Tutup')
    )
  );
  return banner;
}

function renderHeader(prefix) {
  const headerEl = qs('header[data-shell="header"]');
  if (!headerEl) return () => {};

  const offs = [];
  const settings = getSettings();
  let dropdownOpen = false;
  let mobileMenuOpen = false;

  const dropdownPanel = h('div', { class: 'shell-dropdown__panel', hidden: true });
  const dropdownBtn = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'aria-expanded': 'false',
    'aria-haspopup': 'true',
  }, 'Modul ▾');

  function rebuildModulesMenu() {
    const progress = getProgress();
    dropdownPanel.replaceChildren(
      ...CHAPTERS.map((ch) => {
        const chModules = MODULES.filter((m) => m.chapter === ch.id);
        return h('div', { class: 'shell-dropdown__group' },
          h('div', { class: 'shell-dropdown__heading' }, ch.title),
          chModules.map((m) => {
            const done = Boolean(progress.modules?.[m.id]?.completed);
            const label = `M${String(m.no).padStart(2, '0')} · ${m.title}`;
            if (!m.ready) {
              return h('div', { class: 'shell-dropdown__item shell-dropdown__item--disabled' },
                h('span', null, label),
                h('span', { class: 'mono' }, 'Segera')
              );
            }
            return h('a', { class: 'shell-dropdown__item', href: `${prefix}${m.file}` },
              h('span', null, label),
              done ? icon('check', { size: 16 }) : null
            );
          })
        );
      })
    );
  }
  rebuildModulesMenu();
  const unsubProg = subscribeProgress(rebuildModulesMenu);

  const themeBtn = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'data-testid': 'shell-theme-btn',
    'aria-label': `Tema: ${settings.theme} — klik untuk mengganti`,
  }, icon(settings.theme === 'dark' ? 'moon' : 'sun', { size: 18 }), h('span', null, `Tema: ${settings.theme}`));

  const motionBtn = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'data-testid': 'shell-motion-btn',
    'aria-pressed': settings.motion === 'reduce' ? 'true' : 'false',
  }, settings.motion === 'reduce' ? 'Animasi: Minimal' : 'Kurangi animasi');

  const navEl = h('nav', { class: 'shell-nav', 'aria-label': 'Navigasi utama' },
    h('div', { class: 'shell-nav__links' },
      h('a', { class: 'btn btn--ghost btn--sm', href: `${prefix}index.html` }, 'Beranda'),
      h('div', { class: 'shell-dropdown' }, dropdownBtn, dropdownPanel)
    ),
    h('div', { class: 'shell-nav__actions' }, themeBtn, motionBtn)
  );

  const menuToggle = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--icon shell-menu-toggle',
    'aria-expanded': 'false',
    'aria-label': 'Buka menu navigasi',
  }, icon('menu'));

  offs.push(
    on(dropdownBtn, 'click', () => {
      dropdownOpen = !dropdownOpen;
      dropdownPanel.hidden = !dropdownOpen;
      dropdownBtn.setAttribute('aria-expanded', dropdownOpen ? 'true' : 'false');
    }),
    on(document, 'click', (ev) => {
      if (dropdownOpen && !headerEl.contains(ev.target)) {
        dropdownOpen = false;
        dropdownPanel.hidden = true;
        dropdownBtn.setAttribute('aria-expanded', 'false');
      }
    }),
    on(document, 'keydown', (ev) => {
      if (ev.key === 'Escape' && dropdownOpen) {
        dropdownOpen = false;
        dropdownPanel.hidden = true;
        dropdownBtn.setAttribute('aria-expanded', 'false');
        dropdownBtn.focus();
      }
    }),
    on(menuToggle, 'click', () => {
      mobileMenuOpen = !mobileMenuOpen;
      navEl.classList.toggle('is-open', mobileMenuOpen);
      menuToggle.setAttribute('aria-expanded', mobileMenuOpen ? 'true' : 'false');
    }),
    on(themeBtn, 'click', () => {
      const next = cycleTheme();
      themeBtn.replaceChildren(
        icon(next.theme === 'dark' ? 'moon' : 'sun', { size: 18 }),
        h('span', null, `Tema: ${next.theme}`)
      );
      themeBtn.setAttribute('aria-label', `Tema: ${next.theme} — klik untuk mengganti`);
    }),
    on(motionBtn, 'click', () => {
      const next = toggleMotion();
      const reduced = next.motion === 'reduce';
      motionBtn.setAttribute('aria-pressed', reduced ? 'true' : 'false');
      motionBtn.textContent = reduced ? 'Animasi: Minimal' : 'Kurangi animasi';
    })
  );

  headerEl.className = 'shell-header';
  headerEl.replaceChildren(
    h('div', { class: 'shell-header__inner' },
      h('a', { class: 'shell-brand', href: `${prefix}index.html` },
        h('span', { class: 'shell-brand__mark', 'aria-hidden': 'true' }, 'RV32'),
        h('span', null, 'RISC-V Visual Lab')
      ),
      menuToggle,
      navEl
    )
  );

  const betaBanner = renderBetaBanner(prefix);
  if (betaBanner && headerEl.parentElement) {
    headerEl.parentElement.insertBefore(betaBanner, headerEl);
  }

  return () => {
    unsubProg();
    offs.forEach((off) => off());
  };
}

function renderFooter(prefix) {
  const footerEl = qs('footer[data-shell="footer"]');
  if (!footerEl) return;

  footerEl.className = 'shell-footer';
  footerEl.replaceChildren(
    h('div', { class: 'shell-footer__inner' },
      h('span', null, `© ${new Date().getFullYear()} RISC-V Visual Lab · Lisensi MIT · v0.1-beta`),
      h('div', { class: 'shell-footer__links' },
        h('a', { href: `${prefix}index.html` }, 'Peta belajar')
      )
    )
  );
}

function renderToc() {
  const tocEl = qs('nav[data-toc]');
  if (!tocEl) return;
  const scenes = qsa('section.scene[data-section]');
  if (scenes.length === 0) return;

  tocEl.className = 'toc';
  tocEl.replaceChildren(
    h('div', { class: 'toc__title' }, 'Daftar isi modul'),
    h('ul', { class: 'toc__list' },
      scenes.map((sec) => {
        const secId = sec.getAttribute('data-section');
        const heading = sec.querySelector('h2')?.textContent || secId;
        return h('li', null,
          h('a', { class: 'toc__link', href: `#${secId}`, 'data-toc-section': secId },
            h('span', { class: 'toc__dot', 'aria-hidden': 'true' }),
            h('span', null, heading)
          )
        );
      })
    )
  );
}

function renderModuleNav(moduleId, prefix) {
  const navEl = qs('nav[data-module-nav]');
  if (!navEl) return;
  const { prev, next } = getModuleNeighbors(moduleId);

  const prevNode = prev && prev.ready
    ? h('a', { class: 'btn btn--ghost', href: `${prefix}${prev.file}` }, `← M${String(prev.no).padStart(2, '0')} · ${prev.title}`)
    : h('a', { class: 'btn btn--ghost', href: `${prefix}index.html` }, '← Kembali ke Beranda');

  const nextNode = next && next.ready
    ? h('a', { class: 'btn', href: `${prefix}${next.file}` }, `M${String(next.no).padStart(2, '0')} · ${next.title} →`)
    : h('a', { class: 'btn btn--ghost', href: `${prefix}index.html` }, 'Lihat Peta Belajar →');

  navEl.replaceChildren(prevNode, nextNode);
}

/**
 * Menginisialisasi shell halaman (tema, gerak, header, footer, TOC, pelacak section, kuis, glosarium).
 * @param {object} [opts={}] - Opsi inisialisasi halaman.
 * @param {string} [opts.moduleId] - ID modul aktif jika halaman modul.
 * @param {Record<string, Array<object>>} [opts.quizzes] - Peta quizId ke daftar soal kuis.
 * @returns {{ destroy: () => void }} API cleanup halaman.
 */
export function initPage(opts = {}) {
  applySettings();
  const prefix = getRootPrefix();
  const cleanups = [];

  cleanups.push(renderHeader(prefix));
  renderFooter(prefix);

  const moduleId = opts.moduleId || document.body?.dataset?.moduleId || '';
  if (moduleId) {
    const modInfo = getModuleById(moduleId);
    if (modInfo) markModuleVisited(moduleId);
    renderToc();
    renderModuleNav(moduleId, prefix);
    const tracker = initSectionTracker({ moduleId });
    cleanups.push(() => tracker.destroy());

    const totalSections = qsa('section.scene[data-section]').length;
    const quizMap = opts.quizzes || {};
    for (const quizEl of qsa('[data-quiz]')) {
      const qid = quizEl.getAttribute('data-quiz-id') || quizEl.getAttribute('data-quiz');
      const mode = quizEl.getAttribute('data-quiz') === 'final' ? 'final' : 'checkpoint';
      const items = quizMap[qid];
      if (Array.isArray(items) && items.length > 0) {
        const qApi = mountQuiz(quizEl, {
          id: qid,
          mode,
          items,
          moduleId,
          totalSections,
        });
        cleanups.push(() => qApi.destroy());
      }
    }
  }

  const glossaryApi = initGlossaryTooltips(document);
  cleanups.push(() => glossaryApi.destroy());

  return {
    destroy() {
      cleanups.forEach((fn) => fn());
    },
  };
}
