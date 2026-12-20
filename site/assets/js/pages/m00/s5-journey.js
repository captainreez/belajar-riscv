import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { CHAPTERS, MODULES } from '../../data/modules.js';

/**
 * Memasang miniatur peta perjalanan 4 bab dengan tombol menuju modul pertama tiap bab (M00 S5).
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Journey(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu bab untuk melihat modul di dalamnya dan lokasi Simulator utama (M13).'
  );

  let selectedChapter = 1;
  const btnsHost = h('div', { class: 'm00-journey-grid' });
  const detailHost = h('div', { class: 'm00-detail', style: { marginTop: 'var(--sp-3)' } });

  function render(announce = true) {
    const ch = CHAPTERS.find((c) => c.id === selectedChapter) || CHAPTERS[1];
    const mods = MODULES.filter((m) => m.chapter === selectedChapter);
    const firstMod = mods[0];

    btnsHost.replaceChildren(
      ...CHAPTERS.filter((c) => c.id > 0).map((c) =>
        h('button', {
          type: 'button',
          class: 'm00-chapter-btn',
          'aria-pressed': c.id === selectedChapter ? 'true' : 'false',
          onClick: () => { selectedChapter = c.id; render(true); },
        },
          h('strong', null, c.title),
          h('span', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } },
            c.id === 2 ? 'M05–M13 (termasuk Simulator M13)' : `${MODULES.filter((m) => m.chapter === c.id).length} modul`
          )
        )
      )
    );

    const actionNode = firstMod?.ready
      ? h('a', { class: 'btn btn--sm', href: `../${firstMod.file}`, 'data-testid': `m00-go-${firstMod.id}` },
          `Buka M${String(firstMod.no).padStart(2, '0')} · ${firstMod.title} →`
        )
      : h('a', { class: 'btn btn--ghost btn--sm', href: '../index.html#peta-belajar', 'data-testid': `m00-go-${firstMod?.id || 'map'}` },
          `M${String(firstMod?.no ?? 0).padStart(2, '0')} (Segera hadir) — Lihat di Peta Belajar`
        );

    detailHost.replaceChildren(
      h('h3', { style: { marginBottom: 'var(--sp-2)' } }, ch.title),
      h('ul', { style: { margin: '0 0 var(--sp-3)', paddingLeft: 'var(--sp-5)' } },
        mods.map((m) =>
          h('li', null, `M${String(m.no).padStart(2, '0')} · ${m.title}${m.id === 'm13' ? ' — Simulator penuh' : ''}`)
        )
      ),
      actionNode
    );

    if (announce) {
      narrator.say(`${ch.title} berisi ${mods.length} modul${ch.id === 2 ? ', termasuk Simulator interaktif di M13' : ''}.`);
    }
  }

  const btnPreset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => { selectedChapter = 2; render(true); },
  }, 'Contoh: lokasi Simulator (M13)');

  const btnReset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => { selectedChapter = 1; render(false); narrator.clear(); },
  }, 'Reset');

  el.replaceChildren(
    h('div', { class: 'm00-controls' }, btnPreset, btnReset),
    btnsHost,
    detailHost
  );
  render(false);

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
