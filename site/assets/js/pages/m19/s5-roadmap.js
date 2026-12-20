import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const RESOURCES = [
  { cat: 'Simulator & Toolchain', items: 'RARS, Ripes (visual pipeline), Venus, Spike, QEMU, serta toolchain GCC/LLVM RISC-V.' },
  { cat: 'Hardware Open-Source', items: 'PicoRV32, VexRiscv, Ibex untuk FPGA; Rocket, BOOM, dan CVA6 untuk studi arsitektur lanjut.' },
  { cat: 'Bacaan Lanjut', items: 'Patterson & Hennessy (Computer Organization & Design RISC-V Edition) dan spesifikasi resmi riscv.org.' },
];

/**
 * Memasang stage S5 (Peta jalan belajar lanjutan & tautan progres) untuk M19.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Roadmap(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Selamat telah menuntaskan seluruh modul! Kamu dapat meninjau progresmu di beranda.'
  );

  el.replaceChildren(
    h('div', { class: 'm19-grid-3' },
      ...RESOURCES.map((r) =>
        h('div', { class: 'm19-panel' },
          h('strong', null, r.cat),
          h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, r.items)
        )
      )
    ),
    h('p', { style: 'margin:var(--sp-3) 0 0;' },
      h('a', { class: 'btn btn--sm', href: '../index.html' }, 'Lihat progresmu di Peta Belajar →')
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
