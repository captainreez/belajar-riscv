import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const STAGES = [
  { id: 'c', label: 'program.c', code: 'int sum(int n) {\n  return n + 1;\n}', note: 'Kode tingkat tinggi yang mudah dibaca manusia.' },
  { id: 'comp', label: 'Compiler', code: 'gcc / clang -S program.c', note: 'Compiler menerjemahkan C menjadi instruksi assembly RISC-V.' },
  { id: 's', label: 'program.s', code: 'sum:\n  addi a0, a0, 1\n  ret', note: 'Teks assembly yang masih menggunakan nama register dan label.' },
  { id: 'asm', label: 'Assembler', code: 'as program.s -o program.o', note: 'Assembler mengubah teks assembly menjadi machine code biner.' },
  { id: 'o', label: 'program.o', code: '0x00150513\n0x00008067', note: 'File objek berisi biner dan simbol yang belum ditautkan.' },
  { id: 'link', label: 'Linker', code: 'ld program.o -o program', note: 'Linker menggabungkan file objek dan pustaka menjadi satu executable.' },
  { id: 'load', label: 'Loader → Memori', code: '.text @ 0x00400000\n.data @ 0x10010000', note: 'Loader menyalin .text dan .data ke memori lalu memulai eksekusi di PC.' },
];

/**
 * Memasang stage S1 (Rantai alat toolchain) untuk M12.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Toolchain(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik tiap tahap rantai alat untuk melihat contoh isi file atau prosesnya.'
  );

  let active = 's';
  const pipe = h('div', { class: 'm12-pipe' });
  const preview = h('pre', { class: 'm12-panel', style: 'margin:0; font-family:var(--font-mono); font-size:var(--fs-xs); white-space:pre-wrap;' });

  function render() {
    pipe.replaceChildren(
      ...STAGES.map((st) =>
        h('button', {
          type: 'button',
          class: `m12-stage-btn ${st.id === active ? 'is-active' : ''}`,
          onClick: () => {
            active = st.id;
            render();
            narrator.say(st.note, 'info');
          },
        }, st.label)
      )
    );
    const cur = STAGES.find((x) => x.id === active) || STAGES[0];
    preview.textContent = cur.code;
  }

  el.replaceChildren(
    pipe,
    preview,
    h('p', { style: 'margin:var(--sp-2) 0 0; font-size:var(--fs-xs); color:var(--muted);' },
      'Catatan: Di situs ini, assembler dan loader digabung di simulator; tidak ada linker karena hanya satu file sumber.'
    )
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
