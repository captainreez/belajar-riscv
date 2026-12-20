import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const PSEUDOS = [
  { p: 'mv rd, rs', r: 'addi rd, rs, 0' },
  { p: 'nop', r: 'addi x0, x0, 0' },
  { p: 'j label', r: 'jal x0, label' },
  { p: 'ret', r: 'jalr x0, 0(ra)' },
  { p: 'la a0, msg', r: 'auipc a0, delta[31:12] + addi a0, a0, delta[11:0]' },
];

/**
 * Memasang stage S3 (Ekspansi pseudo-instruksi & li 1 vs 2 instruksi) untuk M12.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Pseudo(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik kartu pseudo-instruksi atau pilih preset nilai li untuk melihat hasil ekspansinya.'
  );

  let opened = new Set();
  const cardsHost = h('div', { class: 'm12-grid-2' });
  const liOut = h('span', { class: 'reg', 'data-testid': 'm12-li-exp' }, 'addi a0, x0, 100 (1 instruksi)');

  function renderCards() {
    cardsHost.replaceChildren(
      ...PSEUDOS.map((item, idx) => {
        const isOpen = opened.has(idx);
        return h('button', {
          type: 'button',
          class: 'm12-panel',
          style: 'text-align:left; cursor:pointer;',
          onClick: () => {
            if (isOpen) opened.delete(idx);
            else opened.add(idx);
            renderCards();
            narrator.say(`${item.p} diekspansi assembler menjadi ${item.r}.`, 'ok');
          },
        },
          h('strong', null, item.p),
          h('span', { style: 'font-family:var(--font-mono); font-size:var(--fs-xs);' },
            isOpen ? `→ ${item.r}` : 'Klik untuk buka ekspansi'
          )
        );
      })
    );
  }

  el.replaceChildren(
    cardsHost,
    h('div', { class: 'm12-panel' },
      h('strong', null, 'Ekspansi li (1 vs 2 instruksi)'),
      h('div', { class: 'm12-controls', style: 'margin-bottom:0;' },
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { liOut.textContent = 'addi a0, x0, 100 (1 instruksi)'; narrator.say('100 muat di 12-bit signed, cukup 1 addi.', 'ok'); },
        }, 'li a0, 100'),
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { liOut.textContent = 'lui a0, 0x12346 + addi a0, a0, -1 (2 instruksi)'; narrator.say('Bit-11 bernilai 1, lui ditambah 1 menjadi 0x12346 lalu dikurangi 1.', 'info'); },
        }, 'li a0, 0x12345FFF'),
        liOut
      ),
      h('p', { style: 'margin:0; font-size:var(--fs-xs); color:var(--muted);' },
        'Catatan: call/tail di situs ini disederhanakan menjadi satu jal; assembler GNU memakai auipc + jalr agar menjangkau ±2 GiB.'
      )
    )
  );

  renderCards();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
