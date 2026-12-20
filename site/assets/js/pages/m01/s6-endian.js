import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSegmented } from '../../ui/controls.js';

const PRESETS = [
  { label: '0x12345678', word: 0x12345678, hex: '0x12345678' },
  { label: '0xCAFEBABE', word: 0xCAFEBABE, hex: '0xCAFEBABE' },
  { label: '0x000000FF', word: 0x000000FF, hex: '0x000000FF' },
];

/**
 * Memasang stage S6 (byte, halfword, word & urutan byte little-endian vs big-endian).
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Endian(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik "Simpan ke memori" untuk melihat urutan penyimpanan 4 byte pada alamat 0x1000–0x1003.'
  );

  let wordVal = 0x12345678;
  let endian = 'little';
  let unit = 4;
  let stored = false;

  const endianSegHost = h('div');
  const unitSegHost = h('div');
  const wordBytesHost = h('div', { class: 'm01-endian-bytes' });
  const memStripHost = h('div', { class: 'm01-endian-bytes' });

  function getBytesLE(w) {
    return [
      { cls: 'b0', val: ((w >>> 0) & 0xFF).toString(16).toUpperCase().padStart(2, '0') },
      { cls: 'b1', val: ((w >>> 8) & 0xFF).toString(16).toUpperCase().padStart(2, '0') },
      { cls: 'b2', val: ((w >>> 16) & 0xFF).toString(16).toUpperCase().padStart(2, '0') },
      { cls: 'b3', val: ((w >>> 24) & 0xFF).toString(16).toUpperCase().padStart(2, '0') },
    ];
  }

  function render() {
    const le = getBytesLE(wordVal);
    const be = le.slice().reverse();
    wordBytesHost.replaceChildren(
      ...be.map((b, idx) =>
        h('div', { class: `m01-byte-box m01-byte-box--${b.cls}` },
          h('div', { class: 'm01-byte-box__addr' }, idx === 0 ? 'MSB' : idx === 3 ? 'LSB' : `B${3 - idx}`),
          h('strong', null, b.val)
        )
      )
    );

    const memOrder = endian === 'little' ? le : be;
    memStripHost.replaceChildren(
      ...[0, 1, 2, 3].map((offset) => {
        const addr = `0x100${offset}`;
        const item = memOrder[offset];
        return h('div', {
          class: `m01-byte-box ${stored ? `m01-byte-box--${item.cls}` : ''} ${offset < unit ? 'is-hl' : ''}`,
        },
          h('div', { class: 'm01-byte-box__addr' }, addr),
          h('strong', { 'data-testid': `m01-mem-${addr}` }, stored ? item.val : '—')
        );
      })
    );
  }

  const endianSeg = mountSegmented(endianSegHost, {
    ariaLabel: 'Urutan byte endianness',
    value: 'little',
    options: [
      { value: 'little', label: 'Little-endian (RISC-V)' },
      { value: 'big', label: 'Big-endian (pembanding)' },
    ],
    onChange: (v) => {
      endian = v;
      render();
      if (stored) {
        const bytes = getBytesLE(wordVal).map((x) => x.val);
        const shown = (endian === 'little' ? bytes : bytes.slice().reverse()).join(' ');
        narrator.say(`Mode ${endian === 'little' ? 'little-endian' : 'big-endian'}: alamat 0x1000..0x1003 berisi ${shown}.`);
      }
    },
  });

  const unitSeg = mountSegmented(unitSegHost, {
    ariaLabel: 'Ukuran akses memori',
    value: '4',
    options: [
      { value: '1', label: 'Byte (1 B)' },
      { value: '2', label: 'Halfword (2 B)' },
      { value: '4', label: 'Word (4 B)' },
    ],
    onChange: (v) => {
      unit = Number(v);
      render();
      narrator.say(`Menyorot akses ${unit === 1 ? '1 byte (sb/lb)' : unit === 2 ? '2 byte halfword (sh/lh)' : '4 byte word (sw/lw)'}.`);
    },
  });

  el.replaceChildren(
    h('div', { class: 'm01-controls' },
      endianSegHost,
      unitSegHost,
      PRESETS.map((p) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          onClick: () => {
            wordVal = p.word;
            stored = false;
            render();
            narrator.say(`Word ${p.hex} dipilih. Tekan "Simpan ke memori".`);
          },
        }, p.label)
      ),
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        'data-testid': 'm01-endian-store',
        onClick: () => {
          stored = true;
          render();
          const bytes = getBytesLE(wordVal).map((x) => x.val);
          const seq = (endian === 'little' ? bytes : bytes.slice().reverse()).join(' ');
          narrator.say(`Disimpan (${endian === 'little' ? 'little-endian' : 'big-endian'}): 0x1000..0x1003 = ${seq}.`, 'ok');
        },
      }, 'Simpan ke memori'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          wordVal = 0x12345678; endian = 'little'; unit = 4; stored = false;
          endianSeg.set('little'); unitSeg.set('4'); render(); narrator.clear();
        },
      }, 'Reset')
    ),
    h('div', null, h('strong', { style: { fontSize: 'var(--fs-sm)' } }, 'Nilai 32-bit (MSB → LSB)'), wordBytesHost),
    h('div', { style: { marginTop: 'var(--sp-3)' } }, h('strong', { style: { fontSize: 'var(--fs-sm)' } }, 'Memori beralamat per byte (0x1000–0x1003)'), memStripHost)
  );
  render();

  return {
    destroy() {
      endianSeg.destroy();
      unitSeg.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
