import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountTabs } from '../../ui/tabs.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { FIELD_LAYOUT, INSTRUCTIONS } from '../../core/isa.js';
import { encode } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

const FORMATS = [
  { id: 'R', label: 'R-type', exAsm: 'add x3, x1, x2', spec: { mnemonic: 'add', rd: 3, rs1: 1, rs2: 2 } },
  { id: 'I', label: 'I-type', exAsm: 'addi x1, x0, 5', spec: { mnemonic: 'addi', rd: 1, rs1: 0, imm: 5 } },
  { id: 'S', label: 'S-type', exAsm: 'sw x2, 8(x1)', spec: { mnemonic: 'sw', rs1: 1, rs2: 2, imm: 8 } },
  { id: 'B', label: 'B-type', exAsm: 'beq x1, x2, 8', spec: { mnemonic: 'beq', rs1: 1, rs2: 2, imm: 8 } },
  { id: 'U', label: 'U-type', exAsm: 'lui x5, 0x12345', spec: { mnemonic: 'lui', rd: 5, imm: 0x12345 } },
  { id: 'J', label: 'J-type', exAsm: 'jal x1, 16', spec: { mnemonic: 'jal', rd: 1, imm: 16 } },
];

/**
 * Memasang stage S2 (Enam format R/I/S/B/U/J dan tampilan tumpuk vertikal) untuk M07 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Formats(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Buka tab R/I/S/B/U/J atau aktifkan tampilan tumpuk untuk melihat posisi rs1, rs2, rd, dan opcode yang tetap.'
  );

  let stackAll = false;
  const tabsHost = h('div');
  const stackHost = h('div', { hidden: true });
  const bitApis = [];

  const tabItems = FORMATS.map((f) => {
    const panel = h('div');
    const rowHost = h('div');
    const word = encode(f.spec).word >>> 0;
    const api = mountBitRow(rowHost, {
      width: 32,
      value: word,
      editable: false,
      showIndex: true,
      groupBy: 4,
      fields: FIELD_LAYOUT[f.id],
      ariaLabel: `Bitrow format ${f.id}`,
    });
    bitApis.push(api);

    const instList = INSTRUCTIONS.filter((i) => i.fmt === f.id).map((i) => i.mnemonic).join(', ');
    panel.replaceChildren(
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginBottom: 'var(--sp-2)' } },
        `Contoh: ${f.exAsm} (${toHex(word, 8)})`
      ),
      rowHost,
      h('p', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', margin: 'var(--sp-2) 0 0' } },
        `Instruksi format ${f.id}: ${instList}`
      )
    );
    return { id: f.id, label: f.label, content: panel };
  });

  const tabsApi = mountTabs(tabsHost, {
    ariaLabel: 'Pilih format instruksi',
    tabs: tabItems,
    onChange: (id) => {
      narrator.say(`Format ${id}: perhatikan posisi bit rs1 [19:15], rs2 [24:20], rd [11:7], dan opcode [6:0].`);
    },
  });

  // Tampilan tumpuk 6 format
  const stackTable = h('div', { tabindex: '0', role: 'region', 'aria-label': 'Perbandingan 6 format bertumpuk', style: { overflowX: 'auto' } },
    h('table', { class: 'm07-table' },
      h('thead', null,
        h('tr', null,
          h('th', null, 'Format'),
          h('th', null, '31..25'),
          h('th', null, '24..20'),
          h('th', null, '19..15'),
          h('th', null, '14..12'),
          h('th', null, '11..7'),
          h('th', null, '6..0')
        )
      ),
      h('tbody', null,
        ...[
          ['R', 'funct7', 'rs2', 'rs1', 'funct3', 'rd', 'opcode'],
          ['I', 'imm[11:5]', 'imm[4:0]/rs2', 'rs1', 'funct3', 'rd', 'opcode'],
          ['S', 'imm[11:5]', 'rs2', 'rs1', 'funct3', 'imm[4:0]', 'opcode'],
          ['B', 'imm[12|10:5]', 'rs2', 'rs1', 'funct3', 'imm[4:1|11]', 'opcode'],
          ['U', 'imm[31:25]', 'imm[24:20]', 'imm[19:15]', 'imm[14:12]', 'rd', 'opcode'],
          ['J', 'imm[20|10:5]', 'imm[4:1|11]', 'imm[19:15]', 'imm[14:12]', 'rd', 'opcode'],
        ].map(([fmt, ...cols]) =>
          h('tr', null,
            h('td', null, h('strong', null, fmt)),
            ...cols.map((c) => {
              const fixed = ['rs1', 'rs2', 'rd', 'funct3', 'opcode'].includes(c);
              return h('td', { style: fixed ? { background: 'var(--surface-2)', fontWeight: 700 } : undefined }, c);
            })
          )
        )
      )
    )
  );
  stackHost.replaceChildren(stackTable);

  const btnStack = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'aria-pressed': 'false',
    onClick: () => {
      stackAll = !stackAll;
      btnStack.className = `btn btn--sm ${stackAll ? '' : 'btn--ghost'}`;
      btnStack.setAttribute('aria-pressed', stackAll ? 'true' : 'false');
      stackHost.hidden = !stackAll;
      tabsHost.hidden = stackAll;
      narrator.say(
        stackAll
          ? 'Dekoder bisa membaca rs1 [19:15] dan rs2 [24:20] sebelum tahu formatnya — hemat waktu.'
          : 'Kembali ke tampilan detail per format.'
      );
    },
  }, 'Tumpuk semua & sorot posisi tetap');

  el.replaceChildren(
    h('div', { class: 'm07-controls' }, btnStack),
    tabsHost,
    stackHost
  );

  return {
    destroy() {
      tabsApi.destroy();
      for (const a of bitApis) a.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
