import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSlider } from '../../ui/controls.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { signExtend, toHex } from '../../core/bits.js';

/**
 * Memasang stage S2 (Immediate 12-bit signed pada addi dan batas -2048..2047) untuk M08 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Itype(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Geser immediate 12-bit (-2048…2047) untuk melihat sign-extension ke 32-bit.'
  );

  let imm = 42;
  const sliderHost = h('div');
  const bit12Host = h('div');
  const bit32Host = h('div');
  const errBox = h('div', { class: 'm08-error', hidden: true });
  const outBadge = h('strong', { class: 'mono' }, '0x0000002A');

  const sliderApi = mountSlider(sliderHost, {
    label: 'Immediate 12-bit (addi a0, zero, imm)',
    min: -2048,
    max: 2047,
    step: 1,
    value: imm,
    onChange: (v) => { imm = v; errBox.hidden = true; render(); },
  });

  const bit12 = mountBitRow(bit12Host, { width: 12, value: imm & 0xFFF, editable: false, groupBy: 4, ariaLabel: 'Immediate 12 bit' });
  const bit32 = mountBitRow(bit32Host, { width: 32, value: signExtend(imm & 0xFFF, 12), editable: false, groupBy: 4, ariaLabel: 'Hasil sign extension 32 bit' });

  function render() {
    const u32 = signExtend(imm & 0xFFF, 12);
    bit12.set(imm & 0xFFF);
    bit32.set(u32);
    outBadge.textContent = `${toHex(u32, 8)} (${imm})`;
  }

  el.replaceChildren(
    h('div', { class: 'm08-controls' },
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { imm = 2047; sliderApi.set(2047); errBox.hidden = true; render(); narrator.say('Batas atas 12-bit signed = +2047 (0x7FF).'); },
      }, 'Set ke batas +2047'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          if (imm >= 2047) {
            errBox.hidden = false;
            narrator.say('2048 tidak muat di 12 bit signed (-2048..2047)! Gunakan lui + addi di S3.', 'warn');
          } else {
            imm += 1; sliderApi.set(imm); errBox.hidden = true; render();
          }
        },
      }, 'Coba +1'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { imm = -1; sliderApi.set(-1); errBox.hidden = true; render(); narrator.say('addi a0, zero, -1 → seluruh 32 bit menjadi 1 (0xFFFFFFFF).'); },
      }, 'Preset -1')
    ),
    sliderHost,
    errBox.replaceChildren(
      'Tidak bisa di-encode sebagai 1 instruksi addi (> 2047)! ',
      h('a', { href: '#s3' }, 'Lihat solusi lui + addi di S3 →')
    ) || errBox,
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' } },
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, '12-bit dalam instruksi:'), bit12Host),
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, '32-bit setelah sign-extension:'), bit32Host)
    ),
    h('div', { class: 'reg', style: { marginTop: 'var(--sp-2)' } }, h('span', null, 'a0'), outBadge)
  );
  render();

  return {
    destroy() {
      sliderApi.destroy();
      bit12.destroy();
      bit32.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
