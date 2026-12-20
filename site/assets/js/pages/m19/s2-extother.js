import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const EXTS = [
  { id: 'F/D', title: 'F & D · Floating-Point', detail: 'Menambah 32 register f0–f31 terpisah untuk bilangan pecahan IEEE 754 (32-bit float & 64-bit double), mis. fadd.s f0, f1, f2.' },
  { id: 'A', title: 'A · Atomik Multicore', detail: 'Operasi read-modify-write tak terpisahkan (amoadd.w, lr.w/sc.w) agar banyak core dapat memperbarui memori bersama tanpa race condition.' },
  { id: 'V', title: 'V · Vektor (SIMD)', detail: 'Satu instruksi vadd.vv v0, v1, v2 menjumlahkan seluruh elemen vektor sekaligus (vector-length agnostic) tanpa loop skalar berulang.' },
];

/**
 * Memasang stage S2 (Kartu ekstensi F/D, A, dan V) untuk M19.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2ExtOther(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu kartu ekstensi untuk membaca contoh instruksi dan kegunaannya.'
  );

  el.replaceChildren(
    h('div', { class: 'm19-grid-3' },
      ...EXTS.map((x) =>
        h('button', {
          type: 'button',
          class: 'm19-panel',
          style: 'text-align:left; cursor:pointer;',
          onClick: () => narrator.say(`${x.title}: ${x.detail}`, 'info'),
        },
          h('strong', null, x.title),
          h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, x.detail)
        )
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
