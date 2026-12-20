import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

/**
 * Memasang stage S6 (perbandingan jal vs jalr) untuk M10.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Jal(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik simulasi jal atau jalr untuk melihat bagaimana PC dan register ra berubah.'
  );

  const pcEl = h('span', { class: 'reg', 'data-testid': 'm10-s6-pc' }, 'PC = 0x00400000');
  const raEl = h('span', { class: 'reg', 'data-testid': 'm10-s6-ra' }, 'ra = 0x00000000');

  function simJal() {
    pcEl.textContent = 'PC = 0x00400020 (fungsi)';
    raEl.textContent = 'ra = 0x00400004 (PC+4)';
    narrator.say('jal ra, fungsi: PC melompat ke 0x00400000 + 32 = 0x00400020, dan ra menyimpan alamat kembali 0x00400004.', 'ok');
  }

  function simJalr() {
    pcEl.textContent = 'PC = 0x00400004 (kembali)';
    raEl.textContent = 'ra = 0x00400004';
    narrator.say('ret (jalr x0, 0(ra)): membaca alamat dari register ra, lalu memindahkan PC ke 0x00400004.', 'ok');
  }

  el.replaceChildren(
    h('div', { class: 'm10-controls' }, pcEl, raEl),
    h('div', { class: 'm10-grid-2' },
      h('div', { class: 'm10-panel' },
        h('strong', null, 'jal rd, label (J-type)'),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'Target = PC + offset tetap (±1 MiB). Menyimpan PC + 4 di rd. Pseudo j label memakai rd = x0.'),
        h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm10-s6-jal', onClick: simJal }, 'Simulasikan jal ra, fungsi')
      ),
      h('div', { class: 'm10-panel' },
        h('strong', null, 'jalr rd, offset(rs1) (I-type)'),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'Target = (rs1 + offset) & ~1. Dipakai untuk kembali dari fungsi (ret = jalr x0, 0(ra)).'),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm10-s6-jalr', onClick: simJalr }, 'Simulasikan ret (jalr)')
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
