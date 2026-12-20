import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { REGISTERS } from '../../core/isa.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S6 (Struktur internal Register File 2 port baca + 1 port tulis) untuk M06 S6.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Regfile(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah alamat 5-bit A1 dan A2 untuk membaca dua register sekaligus dalam satu siklus.'
  );

  let a1 = 5;
  let a2 = 10;
  const values = REGISTERS.map((r) => (r.num === 0 ? 0 : (r.num * 0x11) >>> 0));

  const a1Host = h('div');
  const a2Host = h('div');
  const rd1Box = h('div', { class: 'reg' });
  const rd2Box = h('div', { class: 'reg' });

  const bitA1 = mountBitRow(a1Host, {
    width: 5,
    value: a1,
    editable: true,
    showIndex: true,
    ariaLabel: 'Alamat baca 5-bit A1',
    onChange: (v) => { a1 = v; render(); },
  });
  const bitA2 = mountBitRow(a2Host, {
    width: 5,
    value: a2,
    editable: true,
    showIndex: true,
    ariaLabel: 'Alamat baca 5-bit A2',
    onChange: (v) => { a2 = v; render(); },
  });

  function render() {
    const r1 = REGISTERS[a1];
    const r2 = REGISTERS[a2];
    rd1Box.replaceChildren(
      h('span', null, `RD1 = x${a1} (${r1.abi})`),
      h('strong', { class: 'mono' }, toHex(values[a1], 8))
    );
    rd2Box.replaceChildren(
      h('span', null, `RD2 = x${a2} (${r2.abi})`),
      h('strong', { class: 'mono' }, toHex(values[a2], 8))
    );
    narrator.say(`A1 = ${a1.toString(2).padStart(5, '0')} = ${a1} → x${a1} (${r1.abi}); A2 = ${a2.toString(2).padStart(5, '0')} = ${a2} → x${a2} (${r2.abi}).`);
  }

  el.replaceChildren(
    h('div', { class: 'm06-two-col' },
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Port Baca 1 (A1 · 5 bit → 2⁵ = 32)'),
        a1Host,
        rd1Box
      ),
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Port Baca 2 (A2 · 5 bit → 2⁵ = 32)'),
        a2Host,
        rd2Box
      )
    ),
    h('div', { class: 'callout callout--info' },
      h('div', null,
        h('div', { class: 'callout__title' }, 'Mengapa 2 Port Baca + 1 Port Tulis?'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Instruksi seperti add rd, rs1, rs2 membaca rs1 (A1) dan rs2 (A2) bersamaan di paruh siklus, lalu menulis hasil ke rd (A3, WD3, WE3).')
      )
    )
  );
  render();

  return {
    destroy() {
      bitA1.destroy();
      bitA2.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
