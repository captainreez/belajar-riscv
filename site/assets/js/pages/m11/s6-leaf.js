import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

/**
 * Memasang stage S6 (Perbandingan fungsi Leaf vs Non-leaf) untuk M11.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Leaf(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu jenis fungsi untuk membandingkan kebutuhan stack frame-nya.'
  );

  el.replaceChildren(
    h('div', { class: 'm11-grid-2' },
      h('button', {
        type: 'button',
        class: 'm11-panel',
        style: 'text-align:left; cursor:pointer;',
        onClick: () => narrator.say('Fungsi leaf (seperti kuadrat) tidak memanggil fungsi lain. Jika hanya memakai a* dan t*, tidak perlu alokasi stack!', 'ok'),
      },
        h('strong', null, 'Fungsi Leaf (contoh: kuadrat)'),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'Tidak memanggil fungsi lain. Nilai ra tetap utuh, sehingga sering bebas dari prolog/epilog stack.')
      ),
      h('button', {
        type: 'button',
        class: 'm11-panel',
        style: 'text-align:left; cursor:pointer;',
        onClick: () => narrator.say('Fungsi non-leaf (seperti fact) memanggil fungsi lain. Wajib menyimpan ra di stack agar alamat kembali tidak hilang.', 'info'),
      },
        h('strong', null, 'Fungsi Non-leaf (contoh: fact)'),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'Memanggil fungsi lain (atau dirinya sendiri). Wajib menyimpan ra (dan s* bila dipakai) di stack frame.')
      )
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
