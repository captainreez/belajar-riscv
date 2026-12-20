import { h, on } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { mountNumberInput } from '../../ui/number-input.js';
import { toBin, toHex } from '../../core/bits.js';

/**
 * Memasang stage S2 (32-bit nibble ke heksadesimal & tabel 0–F).
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Hex(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Setiap 4 bit (1 nibble) langsung menjadi 1 digit heksadesimal 0–F.'
  );

  let activeNibble = 0;
  let current = 42;
  const offs = [];

  const nibbleHost = h('div', { class: 'm01-nibbles' });
  const bitHost = h('div');
  const numHost = h('div', { 'data-testid': 'm01-num-input' });
  const tableHost = h('div', { class: 'm01-hex-table' });

  const nibbleBtns = [7, 6, 5, 4, 3, 2, 1, 0].map((nibIdx) => {
    const btn = h('button', {
      type: 'button',
      class: 'm01-nibble-btn',
      'aria-label': `Nibble ${nibIdx}`,
    }, '0');
    const selectNib = (announce) => {
      activeNibble = nibIdx;
      bitApi.highlight(nibIdx * 4 + 3, nibIdx * 4);
      renderNibblesAndTable();
      if (announce) {
        const d = (current >>> (nibIdx * 4)) & 0xF;
        narrator.say(`Nibble ke-${nibIdx} = ${toBin(d, 4, 0)} = ${d.toString(16).toUpperCase()}.`);
      }
    };
    offs.push(
      on(btn, 'click', () => selectNib(true)),
      on(btn, 'mouseenter', () => selectNib(false)),
      on(btn, 'focusin', () => selectNib(false))
    );
    return { nibIdx, btn };
  });
  nibbleHost.replaceChildren(...nibbleBtns.map((x) => x.btn));

  const bitApi = mountBitRow(bitHost, {
    width: 32,
    value: current,
    editable: true,
    showIndex: false,
    groupBy: 4,
    ariaLabel: '32 bit dikelompokkan per 4 bit',
    onChange: (val) => syncAll(val, 'bits'),
  });

  const numApi = mountNumberInput(numHost, {
    bits: 32,
    signed: false,
    value: current,
    testIdPrefix: 'm01-num',
    onChange: (val) => syncAll(val, 'input'),
  });

  function renderNibblesAndTable() {
    const activeDigit = (current >>> (activeNibble * 4)) & 0xF;
    for (const { nibIdx, btn } of nibbleBtns) {
      const d = (current >>> (nibIdx * 4)) & 0xF;
      const hexChar = d.toString(16).toUpperCase();
      btn.textContent = hexChar;
      btn.classList.toggle('is-active', nibIdx === activeNibble);
      btn.setAttribute('aria-label', `Nibble ${nibIdx}, nilai ${hexChar}`);
    }

    tableHost.replaceChildren(
      ...Array.from({ length: 16 }, (_, v) =>
        h('div', { class: `m01-hex-cell ${v === activeDigit ? 'is-active' : ''}` },
          `${v.toString(16).toUpperCase()} = ${toBin(v, 4, 0)}`
        )
      )
    );
  }

  function syncAll(val, source) {
    current = val >>> 0;
    if (source !== 'bits') bitApi.set(current);
    if (source !== 'input') numApi.set(current);
    renderNibblesAndTable();
    if (source !== 'init') {
      narrator.say(`Nilai 32-bit sekarang ${toHex(current, 8)} (${current >>> 0}).`);
    }
  }

  const presets = [
    ['42', 42],
    ['255', 255],
    ['0xDEADBEEF', 0xDEADBEEF],
    ['0xFFFFFFFF', 0xFFFFFFFF],
  ];

  el.replaceChildren(
    h('div', { class: 'm01-controls' },
      presets.map(([lbl, val]) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          onClick: () => syncAll(val, 'preset'),
        }, `Contoh: ${lbl}`)
      ),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          activeNibble = 0;
          bitApi.highlight(3, 0);
          syncAll(0, 'preset');
          narrator.clear();
        },
      }, 'Reset')
    ),
    nibbleHost,
    bitHost,
    h('div', { style: { marginTop: 'var(--sp-3)' } }, numHost),
    tableHost
  );

  bitApi.highlight(3, 0);
  syncAll(42, 'init');

  return {
    destroy() {
      offs.forEach((off) => off());
      bitApi.destroy();
      numApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
