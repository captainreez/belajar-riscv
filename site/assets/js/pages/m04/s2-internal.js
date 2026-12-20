import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { alu, ALU_OPS } from '../../core/alu.js';
import { toHex } from '../../core/bits.js';
import { muxTrapezium, signalWire } from '../../ui/gates-svg.js';
import { svgEl } from '../../ui/svg.js';

const ROWS = [
  { op: 'AND', code: ALU_OPS.AND, expr: 'a & b', unit: 'logika-and', source: 'Patterson & Hennessy' },
  { op: 'OR', code: ALU_OPS.OR, expr: 'a | b', unit: 'logika-or', source: 'Patterson & Hennessy' },
  { op: 'ADD', code: ALU_OPS.ADD, expr: 'a + b', unit: 'adder', source: 'Patterson & Hennessy' },
  { op: 'XOR', code: ALU_OPS.XOR, expr: 'a ^ b', unit: 'logika-xor', source: 'Konvensi situs' },
  { op: 'SLL', code: ALU_OPS.SLL, expr: 'a << b[4:0]', unit: 'shifter', source: 'Konvensi situs' },
  { op: 'SRL', code: ALU_OPS.SRL, expr: 'a >>> b[4:0]', unit: 'shifter', source: 'Konvensi situs' },
  { op: 'SUB', code: ALU_OPS.SUB, expr: 'a − b', unit: 'adder', source: 'Patterson & Hennessy' },
  { op: 'SLT', code: ALU_OPS.SLT, expr: 'a <s b', unit: 'cmp', source: 'Konvensi situs' },
  { op: 'SLTU', code: ALU_OPS.SLTU, expr: 'a <u b', unit: 'cmp', source: 'Konvensi situs' },
  { op: 'SRA', code: ALU_OPS.SRA, expr: 'a >> b[4:0]', unit: 'shifter', source: 'Konvensi situs' },
];

const UNITS = [
  { id: 'adder', label: 'Adder / Subtractor', short: 'Adder/Sub', ops: ['ADD', 'SUB'] },
  { id: 'logika-and', label: 'Gerbang AND 32-bit', short: 'AND', ops: ['AND'] },
  { id: 'logika-or', label: 'Gerbang OR 32-bit', short: 'OR', ops: ['OR'] },
  { id: 'logika-xor', label: 'Gerbang XOR 32-bit', short: 'XOR', ops: ['XOR'] },
  { id: 'shifter', label: 'Barrel Shifter', short: 'Shifter', ops: ['SLL', 'SRL', 'SRA'] },
  { id: 'cmp', label: 'Pembanding SLT/U', short: 'SLT/U', ops: ['SLT', 'SLTU'] },
];

/**
 * Memasang stage S2 (Arsitektur internal ALU: semua unit menghitung, mux memilih) untuk M04 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Internal(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih kode ALUControl untuk melihat semua unit menghitung bersamaan dan mux memilih tepat satu jalur.'
  );

  let selectedOp = 'ADD';
  const a = 0x0000000C;
  const b = 0x00000005;

  const svgHost = h('div');
  const unitsHost = h('div', { class: 'm04-units-grid' });
  const tbodyHost = h('tbody');

  const btnGroup = ROWS.map((r) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${r.op === selectedOp ? '' : 'btn--ghost'}`,
      'aria-pressed': r.op === selectedOp ? 'true' : 'false',
      onClick: () => {
        selectedOp = r.op;
        render();
        const res = alu(selectedOp, a, b);
        narrator.say(`Mux memilih unit untuk ${r.op} (${r.code}) → keluaran ${toHex(res.result, 8)}. Unit lain tetap menghitung di latar belakang.`);
      },
    }, `${r.op} (${r.code})`)
  );

  function render() {
    btnGroup.forEach((btn, i) => {
      const active = ROWS[i].op === selectedOp;
      btn.className = `btn btn--sm ${active ? '' : 'btn--ghost'}`;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const selectedRow = ROWS.find((r) => r.op === selectedOp);
    const activeRes = alu(selectedOp, a, b);

    // Diagram SVG internal ALU: A & B bercabang ke 6 unit -> masuk Mux berlabel ALUControl
    const svg = svgEl('svg', { viewBox: '0 0 420 198', role: 'img', 'aria-label': 'Diagram arsitektur internal ALU dengan 6 unit paralel dan multiplexer' },
      svgEl('title', null, 'Struktur internal ALU: seluruh unit menghitung paralel lalu multiplexer memilih hasil'),
      // Jalur masuk A dan B
      svgEl('text', { x: 8, y: 38, 'font-size': 9.5, 'font-weight': 700, fill: 'var(--text)', class: 'mono' }, 'A'),
      svgEl('text', { x: 8, y: 158, 'font-size': 9.5, 'font-weight': 700, fill: 'var(--text)', class: 'mono' }, 'B'),
      signalWire('M22,34 H66', 1),
      signalWire('M22,154 H50', 1),
      svgEl('line', { x1: 66, y1: 22, x2: 66, y2: 170, stroke: 'var(--wire-on)', 'stroke-width': 2 }),
      svgEl('line', { x1: 50, y1: 28, x2: 50, y2: 176, stroke: 'var(--wire-on)', 'stroke-width': 2 }),
      ...UNITS.map((u, idx) => {
        const yTop = 10 + idx * 30;
        const yMid = yTop + 12;
        const isActive = u.id === selectedRow.unit;
        const unitOp = isActive ? selectedOp : u.ops[0];
        const preview = alu(unitOp, a, b);
        const wireFlag = isActive ? 1 : 0;
        return [
          signalWire(`M66,${yMid - 4} H112`, 1),
          signalWire(`M50,${yMid + 4} H112`, 1),
          signalWire(`M222,${yMid} H282`, wireFlag),
          svgEl('rect', {
            x: 112, y: yTop, width: 110, height: 24, rx: 4,
            fill: isActive ? 'var(--f-imm)' : 'var(--surface)',
            stroke: isActive ? 'var(--warning)' : 'var(--border)',
            'stroke-width': isActive ? 2 : 1.2,
            opacity: isActive ? 1 : 0.72,
          }),
          svgEl('text', {
            x: 167, y: yTop + 15, 'text-anchor': 'middle',
            'font-size': 9, 'font-weight': isActive ? 700 : 400,
            fill: isActive ? 'var(--field-text)' : 'var(--text)',
            class: 'mono',
          }, `${u.short}: 0x${preview.result.toString(16).toUpperCase().slice(-4)}`),
        ];
      }),
      muxTrapezium(282, 16, 48, 164, 'MUX'),
      svgEl('path', { d: 'M306,4 V22', fill: 'none', stroke: 'var(--control)', 'stroke-width': 2 }),
      svgEl('text', { x: 312, y: 13, 'font-size': 8.5, fill: 'var(--control)', class: 'mono' }, `ALUControl=${selectedRow.code}`),
      signalWire('M330,98 H402', 1),
      svgEl('text', { x: 336, y: 88, 'font-size': 9, 'font-weight': 700, fill: 'var(--warning)', class: 'mono' }, toHex(activeRes.result, 8))
    );
    svgHost.replaceChildren(svg);

    unitsHost.replaceChildren(
      ...UNITS.map((u) => {
        const isActive = u.id === selectedRow.unit;
        const unitOp = isActive ? selectedOp : u.ops[0];
        const preview = alu(unitOp, a, b);
        return h('div', { class: `m04-unit-box ${isActive ? 'is-active' : ''}` },
          h('div', null, u.label),
          h('div', { style: { fontSize: 'var(--fs-xs)', marginTop: '4px' } },
            `${unitOp}: ${toHex(preview.result, 8)}`
          )
        );
      })
    );

    tbodyHost.replaceChildren(
      ...ROWS.map((r) =>
        h('tr', { class: r.op === selectedOp ? 'is-active' : '' },
          h('td', null, r.op),
          h('td', null, r.code),
          h('td', null, r.expr),
          h('td', null, r.source)
        )
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm04-controls', role: 'group', 'aria-label': 'Pilih kode operasi ALUControl' },
      h('span', { class: 'reg' }, `A = ${toHex(a, 8)}, B = ${toHex(b, 8)}`),
      ...btnGroup
    ),
    svgHost,
    unitsHost,
    h('div', { tabindex: '0', role: 'region', 'aria-label': 'Tabel kode operasi ALU', style: { overflowX: 'auto' } },
      h('table', { class: 'm04-table' },
        h('thead', null,
          h('tr', null, h('th', null, 'Operasi'), h('th', null, 'ALUControl'), h('th', null, 'Fungsi'), h('th', null, 'Sumber kode'))
        ),
        tbodyHost
      )
    ),
    h('p', { style: { marginTop: 'var(--sp-2)', marginBottom: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } },
      'Catatan: Empat kode pertama (AND, OR, ADD, SUB) mengikuti buku Patterson & Hennessy; sisanya konvensi situs ini.'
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
