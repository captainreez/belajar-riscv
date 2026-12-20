import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountNumberInput } from '../../ui/number-input.js';
import { assemble } from '../../core/assembler.js';
import { decode, formatAsm } from '../../core/encoder.js';
import { toHex, toS32 } from '../../core/bits.js';

const PRESETS = [
  { label: '0x12345678', val: 0x12345678 },
  { label: '0x12345FFF', val: 0x12345FFF, testId: 'm08-const-preset-12345FFF' },
  { label: '0x80000000', val: 0x80000000 },
  { label: '0xCAFE', val: 0xCAFE },
  { label: '-1', val: 0xFFFFFFFF },
];

/**
 * Memasang stage S3 (Pembentuk konstanta 32-bit lui + addi memakai assembler.js) untuk M08 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3LuiAddi(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Masukkan konstanta 32-bit atau klik preset 0x12345FFF untuk melihat koreksi +1 pada bagian atas (lui).'
  );

  let value = 0x12345678;
  const numHost = h('div');
  const luiLine = h('div', { class: 'reg', 'data-testid': 'm08-const-lui' });
  const addiLine = h('div', { class: 'reg', 'data-testid': 'm08-const-addi' });
  const corrBadge = h('span', { class: 'token', hidden: true }, 'Koreksi +1 pada hi (bit 11 = 1)');
  const mathBox = h('div', { class: 'm08-panel' });

  const numApi = mountNumberInput(numHost, {
    label: 'Konstanta 32-bit',
    bits: 32,
    value,
    onChange: (v) => { value = v; render(); },
  });

  function render() {
    const sVal = toS32(value);
    const res = assemble(`li a0, ${sVal}`);
    const lines = (res.text || []).map((t) => formatAsm(decode(t.word), true));
    const luiText = lines.find((l) => l.startsWith('lui')) || '— (tidak perlu lui)';
    const addiText = lines.find((l) => l.startsWith('addi')) || '— (tidak perlu addi)';
    const bit11 = (value >>> 11) & 1;

    luiLine.replaceChildren(h('span', null, 'Instruksi 1'), h('strong', { class: 'mono' }, luiText));
    addiLine.replaceChildren(h('span', null, 'Instruksi 2'), h('strong', { class: 'mono' }, addiText));
    corrBadge.hidden = !(bit11 === 1 && luiText !== '— (tidak perlu lui)');

    const hi = ((value + 0x800) >>> 12) & 0xFFFFF;
    const lo = (value & 0xFFF) >= 0x800 ? (value & 0xFFF) - 0x1000 : (value & 0xFFF);
    mathBox.replaceChildren(
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } },
        `${toHex((hi << 12) >>> 0, 8)} + (${lo}) = ${toHex(value, 8)} (${sVal})`
      )
    );
    narrator.say(
      corrBadge.hidden
        ? `Ekspansi li a0, ${toHex(value, 8)}: ${lines.join(' ; ')}.`
        : `Bit 11 bernilai 1 sehingga bagian bawah negatif (${lo}); bagian atas lui ditambah 1 menjadi ${toHex(hi, 5)}!`
    );
  }

  el.replaceChildren(
    h('div', { class: 'm08-controls' },
      ...PRESETS.map((p) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          'data-testid': p.testId || null,
          onClick: () => { value = p.val >>> 0; numApi.set(value); render(); },
        }, p.label)
      ),
      corrBadge
    ),
    numHost,
    h('div', { class: 'm08-two-col', style: { marginTop: 'var(--sp-3)' } }, luiLine, addiLine),
    mathBox
  );
  render();

  return {
    destroy() {
      numApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
