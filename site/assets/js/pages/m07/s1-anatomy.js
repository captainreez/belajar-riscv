import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { FIELD_LAYOUT, REGISTERS } from '../../core/isa.js';
import { fieldsOf } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

const WORD = 0x002081B3; // add x3, x1, x2

/**
 * Memasang stage S1 (Anatomi 32-bit `add x3, x1, x2` dan pita warna field) untuk M07 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Anatomy(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik tombol field di bawah bitrow untuk melihat posisi bit, nilai biner, dan artinya dalam instruksi add x3, x1, x2.'
  );

  const bitHost = h('div');
  const sizeBadge = h('span', { class: 'reg', hidden: true }, '32 bit = 4 byte = 8 digit heks (0x002081B3)');
  const detailBox = h('div', { class: 'm07-panel' });

  const fields = fieldsOf(WORD, 'R');
  const fieldDesc = {
    funct7: 'funct7 = 0 (0000000₂): memilih varian penjumlahan add (bukan sub).',
    rs2: `rs2 = 2 → x2 (${REGISTERS[2].abi}): sumber kedua.`,
    rs1: `rs1 = 1 → x1 (${REGISTERS[1].abi}): sumber pertama.`,
    funct3: 'funct3 = 0 (000₂): operasi ADD/SUB dalam grup R-type.',
    rd: `rd = 3 → x3 (${REGISTERS[3].abi}): register tujuan.`,
    opcode: 'opcode = 0x33 (0110011₂): menandai instruksi R-type.',
  };

  const bitApi = mountBitRow(bitHost, {
    width: 32,
    value: WORD,
    editable: false,
    showIndex: true,
    groupBy: 4,
    fields: FIELD_LAYOUT.R,
    ariaLabel: '32-bit instruksi add x3, x1, x2',
  });

  function showField(f) {
    const bin = f.value.toString(2).padStart(f.hi - f.lo + 1, '0');
    detailBox.replaceChildren(
      h('strong', { class: 'mono' }, `Field ${f.name} [${f.hi}:${f.lo}] = ${f.value} (${bin}₂)`),
      h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, fieldDesc[f.name] || '')
    );
    narrator.say(`${f.name} [${f.hi}:${f.lo}] = ${f.value} (${bin}₂): ${fieldDesc[f.name] || ''}`);
  }

  el.replaceChildren(
    h('div', { class: 'm07-controls' },
      h('span', { class: 'reg' }, `add x3, x1, x2 → ${toHex(WORD, 8)}`),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          sizeBadge.hidden = !sizeBadge.hidden;
          narrator.say('Setiap instruksi RV32IM selalu tepat 32 bit = 4 byte = 8 digit heksadesimal.');
        },
      }, 'Tunjukkan ukuran'),
      sizeBadge
    ),
    bitHost,
    h('div', { class: 'm07-controls', style: { marginTop: 'var(--sp-3)' }, role: 'group', 'aria-label': 'Pilih field instruksi' },
      ...fields.map((f) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          onClick: () => showField(f),
        }, `${f.name} [${f.hi}:${f.lo}]`)
      )
    ),
    detailBox
  );
  showField(fields.find((f) => f.name === 'rd'));

  return {
    destroy() {
      bitApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
