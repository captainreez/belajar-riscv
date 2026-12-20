import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { mountSegmented } from '../../ui/controls.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S4 (Bitwise masking dengan AND, OR, XOR) untuk M08 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Masking(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu resep masking atau ubah bit untuk melihat efek AND, OR, dan XOR.'
  );

  let op = 'AND';
  let val = 0x12345678;
  let mask = 0x000000FF;

  const segHost = h('div');
  const valHost = h('div');
  const maskHost = h('div');
  const resHost = h('div');
  const outBadge = h('strong', { class: 'mono' }, '0x00000078');

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Operator bitwise',
    value: op,
    options: [
      { value: 'AND', label: 'AND (ambil)' },
      { value: 'OR', label: 'OR (nyalakan)' },
      { value: 'XOR', label: 'XOR (balik)' },
    ],
    onChange: (v) => { op = v; render(); },
  });

  const bitVal = mountBitRow(valHost, { width: 32, value: val, editable: true, groupBy: 4, ariaLabel: 'Nilai awal', onChange: (v) => { val = v; render(); } });
  const bitMask = mountBitRow(maskHost, { width: 32, value: mask, editable: true, groupBy: 4, ariaLabel: 'Mask', onChange: (v) => { mask = v; render(); } });
  const bitRes = mountBitRow(resHost, { width: 32, value: val & mask, editable: false, groupBy: 4, ariaLabel: 'Hasil masking' });

  function render() {
    const out = (op === 'AND' ? (val & mask) : op === 'OR' ? (val | mask) : (val ^ mask)) >>> 0;
    bitRes.set(out);
    outBadge.textContent = toHex(out, 8);
  }

  const applyRecipe = (nextOp, nextVal, nextMask, msg) => {
    op = nextOp; val = nextVal >>> 0; mask = nextMask >>> 0;
    segApi.set(op); bitVal.set(val); bitMask.set(mask);
    render();
    narrator.say(msg);
  };

  el.replaceChildren(
    h('div', { class: 'm08-controls' },
      segHost,
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => applyRecipe('AND', 0x12345678, 0xFF, 'andi rd, rs, 0xFF: hanya 8 bit terendah yang lolos.') }, 'Ambil 8 bit bawah'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => applyRecipe('OR', 0x00000005, 0x10, 'ori rd, rs, 0x10: menyalakan bit ke-4 tanpa mengganggu bit lain.') }, 'Nyalakan bit 4'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => applyRecipe('XOR', 0x0000000F, 0xFFFFFFFF, 'xori rd, rs, -1: membalik seluruh 32 bit (pseudo not).') }, 'Balik semua bit'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => applyRecipe('XOR', 0xCAFEBABE, 0xCAFEBABE, 'xor rd, rs, rs: menolkan register.') }, 'Nol-kan register')
    ),
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' } },
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Nilai rs1:'), valHost),
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Mask:'), maskHost),
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Hasil:'), resHost)
    ),
    h('div', { class: 'reg', style: { marginTop: 'var(--sp-2)' } }, h('span', null, 'Output'), outBadge)
  );
  render();

  return {
    destroy() {
      segApi.destroy();
      bitVal.destroy();
      bitMask.destroy();
      bitRes.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
