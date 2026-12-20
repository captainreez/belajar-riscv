import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { controlFor } from '../../core/datapath.js';

const SAMPLE_MNEMONICS = ['add', 'addi', 'lw', 'sw', 'beq', 'jal', 'jalr', 'lui', 'auipc'];

/**
 * Memasang stage S4 (Tabel kebenaran Control Unit interaktif) untuk M14.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Control(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu baris instruksi pada tabel kebenaran untuk memeriksa kombinasi sinyal kontrolnya.'
  );

  let selected = 'add';
  const tbody = h('tbody');

  function render() {
    tbody.replaceChildren(
      ...SAMPLE_MNEMONICS.map((mn) => {
        const s = controlFor(mn);
        const tr = h('tr', {
          class: selected === mn ? 'is-active' : '',
          tabindex: '0',
          style: 'cursor:pointer;',
          onClick: () => {
            selected = mn;
            render();
            narrator.say(`${mn}: RegWrite=${s.RegWrite}, ALUSrcB=${s.ALUSrcB}, MemRead=${s.MemRead}, MemWrite=${s.MemWrite}, ResultSrc=${s.ResultSrc}.`, 'ok');
          },
        },
          h('td', null, mn),
          h('td', null, String(s.RegWrite)),
          h('td', null, String(s.ImmSrc)),
          h('td', null, String(s.ALUSrcA)),
          h('td', null, String(s.ALUSrcB)),
          h('td', null, String(s.ALUOp)),
          h('td', null, String(s.MemRead)),
          h('td', null, String(s.MemWrite)),
          h('td', null, String(s.ResultSrc)),
          h('td', null, String(s.Branch)),
          h('td', null, String(s.Jump))
        );
        return tr;
      })
    );
  }

  el.replaceChildren(
    h('div', { class: 'm14-table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Tabel sinyal kontrol RV32I' },
      h('table', { class: 'm14-table' },
        h('thead', null,
          h('tr', null,
            h('th', null, 'Instr'), h('th', null, 'RegW'), h('th', null, 'Imm'),
            h('th', null, 'SrcA'), h('th', null, 'SrcB'), h('th', null, 'ALUOp'),
            h('th', null, 'MemR'), h('th', null, 'MemW'), h('th', null, 'Res'),
            h('th', null, 'Br'), h('th', null, 'Jmp')
          )
        ),
        tbody
      )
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
