import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { mountSegmented } from '../../ui/controls.js';
import { signExtend, toHex, zeroExtend } from '../../core/bits.js';

const PRESETS = [
  { label: '0x800 (−2048)', val: 0x800 },
  { label: '0x7FF (+2047)', val: 0x7FF },
  { label: '0xFFF (−1)', val: 0xFFF },
];

/**
 * Memasang stage S5 (sign extension vs zero extension 12-bit ke 32-bit).
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Extend(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah bit ke-11 (MSB 12-bit) atau ganti mode Sign/Zero extension untuk melihat pengisian bit 31..12.'
  );

  let mode = 'sign';
  let val12 = 0x800;

  const segHost = h('div');
  const host12 = h('div');
  const host32 = h('div');
  const infoEl = h('p', { class: 'mono', style: { marginTop: 'var(--sp-2)', fontSize: 'var(--fs-sm)' } });

  const bit12 = mountBitRow(host12, {
    width: 12,
    value: val12,
    editable: true,
    showIndex: true,
    groupBy: 4,
    ariaLabel: 'Immediate 12-bit',
    onChange: (v) => { val12 = v; update(true); },
  });

  const bit32 = mountBitRow(host32, {
    width: 32,
    value: signExtend(val12, 12),
    editable: false,
    showIndex: true,
    groupBy: 4,
    ariaLabel: 'Hasil perluasan 32-bit',
  });

  function update(announce = false) {
    const out = mode === 'sign' ? (signExtend(val12, 12) >>> 0) : zeroExtend(val12, 12);
    bit32.set(out);
    bit32.highlight(31, 12);
    const msb = (val12 >>> 11) & 1;
    const fillBit = mode === 'sign' ? msb : 0;
    const sVal = signExtend(val12, 12);
    infoEl.textContent = `12-bit: ${toHex(val12, 3)} → 32-bit (${mode === 'sign' ? 'Sign' : 'Zero'}): ${toHex(out, 8)} (signed ${out | 0}, unsigned ${out >>> 0})`;
    if (announce) {
      narrator.say(
        mode === 'sign'
          ? `MSB = ${msb}, jadi 20 bit atas (31..12) diisi ${fillBit}: nilai signed tetap ${sVal}.`
          : `Mode Zero extension: 20 bit atas selalu diisi 0 → hasil ${toHex(out, 8)}.`
      );
    }
  }

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Mode perluasan bit',
    value: 'sign',
    options: [
      { value: 'sign', label: 'Sign extension' },
      { value: 'zero', label: 'Zero extension' },
    ],
    onChange: (m) => { mode = m; update(true); },
  });

  el.replaceChildren(
    h('div', { class: 'm01-controls' },
      segHost,
      PRESETS.map((p) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          onClick: () => { val12 = p.val; bit12.set(val12); update(true); },
        }, p.label)
      ),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => { mode = 'sign'; segApi.set('sign'); val12 = 0x800; bit12.set(val12); update(false); narrator.clear(); },
      }, 'Reset')
    ),
    h('div', null, h('strong', { style: { fontSize: 'var(--fs-sm)' } }, 'Masukan 12-bit (bit 11 = MSB tanda)'), host12),
    h('div', { style: { marginTop: 'var(--sp-3)' } }, h('strong', { style: { fontSize: 'var(--fs-sm)' } }, 'Keluaran 32-bit (bit 31..12 disorot)'), host32),
    infoEl,
    h('p', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', marginBottom: 0 } },
      'Dipakai oleh: addi, lb, lh (sign extension) · lbu, lhu (zero extension).'
    )
  );
  update(false);

  return {
    destroy() {
      bit12.destroy();
      bit32.destroy();
      segApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
