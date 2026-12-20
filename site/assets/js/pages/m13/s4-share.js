import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const SHORTCUTS = [
  { key: 'Rakit', desc: 'Mengubah teks assembly menjadi machine code dan mereset PC ke 0x00400000.' },
  { key: 'Breakpoint (klik nomor baris)', desc: 'Menghentikan Run tepat sebelum instruksi di baris tersebut dijalankan.' },
  { key: 'Bagikan (#src=...)', desc: 'Menyimpan kode dalam URL base64url agar dapat dibuka langsung di Lab Simulator.' },
];

/**
 * Memasang stage S4 (Berbagi tautan & pintasan simulator) untuk M13.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Share(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Gunakan tombol Bagikan di toolbar simulator atau buka Lab Simulator layar penuh untuk bereksperimen bebas.'
  );

  el.replaceChildren(
    h('div', { class: 'm13-patterns' },
      ...SHORTCUTS.map((s) =>
        h('button', {
          type: 'button',
          class: 'm13-mission-card',
          style: 'text-align:left; cursor:pointer;',
          onClick: () => narrator.say(`${s.key}: ${s.desc}`, 'info'),
        },
          h('strong', null, s.key),
          h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, s.desc)
        )
      )
    ),
    h('p', { style: 'margin:var(--sp-2) 0 0;' },
      h('a', { class: 'btn btn--sm', href: '../lab/simulator.html' }, 'Buka Lab Simulator layar penuh →')
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
