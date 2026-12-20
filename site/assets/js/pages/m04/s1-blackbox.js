import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountNumberInput } from '../../ui/number-input.js';
import { alu, ALU_OPS } from '../../core/alu.js';
import { toHex, toS32 } from '../../core/bits.js';
import { svgEl } from '../../ui/svg.js';

const OPS = ['ADD', 'SUB', 'AND', 'OR', 'XOR', 'SLL', 'SRL', 'SRA', 'SLT', 'SLTU'];
const INIT_MSG = 'Pilih operasi ALU dan ubah nilai A atau B untuk melihat Result dan sinyal Zero secara langsung.';

/**
 * Memasang stage S1 (ALU sebagai kotak hitam 32-bit) untuk M04 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Blackbox(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(scene?.querySelector('[data-narrator]'), INIT_MSG);

  let op = 'ADD';
  let a = 5;
  let b = 7;

  const hostA = h('div');
  const hostB = h('div');
  const svgHost = h('div');
  const resHex = h('strong', { class: 'mono', 'data-testid': 'm04-result-hex' }, '0x0000000C');
  const resDec = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } });
  const zeroSpan = h('strong', { class: 'mono' }, '0');

  function sayResult() {
    const r = alu(op, a, b);
    narrator.say(`ALUControl = ${ALU_OPS[op]} (${op}): Result = ${toHex(r.result, 8)} (${toS32(r.result)}), Zero = ${r.zero ? 1 : 0}.`);
  }

  const numA = mountNumberInput(hostA, {
    label: 'Masukan A (32-bit)',
    bits: 32,
    value: a,
    testIdPrefix: 'm04-s1-a',
    onChange: (v) => { a = v; render(); sayResult(); },
  });
  const numB = mountNumberInput(hostB, {
    label: 'Masukan B (32-bit)',
    bits: 32,
    value: b,
    testIdPrefix: 'm04-s1-b',
    onChange: (v) => { b = v; render(); sayResult(); },
  });

  const opButtons = OPS.map((name) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${name === op ? '' : 'btn--ghost'}`,
      'aria-pressed': name === op ? 'true' : 'false',
      'data-testid': `m04-op-${name}`,
      onClick: () => {
        op = name;
        render();
        sayResult();
      },
    }, name)
  );

  function render() {
    opButtons.forEach((btn, idx) => {
      const active = OPS[idx] === op;
      btn.className = `btn btn--sm ${active ? '' : 'btn--ghost'}`;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const { result, zero } = alu(op, a, b);
    const hexStr = toHex(result, 8);
    resHex.textContent = hexStr;
    resDec.textContent = `Signed: ${toS32(result)} | Unsigned: ${result >>> 0}`;
    zeroSpan.textContent = zero ? '1' : '0';

    const svg = svgEl('svg', { viewBox: '0 0 385 150', role: 'img', 'aria-label': 'Simbol ALU kotak hitam' },
      svgEl('title', null, 'Simbol ALU 32-bit'),
      svgEl('path', { d: 'M18,40 H120', fill: 'none', stroke: 'var(--wire-on)', 'stroke-width': 3 }),
      svgEl('path', { d: 'M18,108 H120', fill: 'none', stroke: 'var(--wire-on)', 'stroke-width': 3 }),
      svgEl('text', { x: 20, y: 32, 'font-size': 10, fill: 'var(--text)', class: 'mono' }, `A = ${toHex(a, 8)}`),
      svgEl('text', { x: 20, y: 124, 'font-size': 10, fill: 'var(--text)', class: 'mono' }, `B = ${toHex(b, 8)}`),
      svgEl('path', { d: 'M172,10 V42', fill: 'none', stroke: 'var(--control)', 'stroke-width': 2.5 }),
      svgEl('text', { x: 180, y: 22, 'font-size': 10, fill: 'var(--control)', class: 'mono' }, `ALUControl = ${ALU_OPS[op]} (${op})`),
      svgEl('polygon', {
        points: '120,24 224,48 224,102 120,126 120,86 142,75 120,64',
        fill: 'var(--surface-2)',
        stroke: 'var(--primary)',
        'stroke-width': 2.5,
        'stroke-linejoin': 'round',
      }),
      svgEl('text', { x: 175, y: 79, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'var(--text)' }, 'ALU'),
      svgEl('path', { d: 'M224,75 H364', fill: 'none', stroke: 'var(--wire-on)', 'stroke-width': 3 }),
      svgEl('text', { x: 234, y: 67, 'font-size': 10, fill: 'var(--warning)', class: 'mono' }, `Result = ${hexStr}`),
      svgEl('path', { d: 'M224,54 H284', fill: 'none', stroke: zero ? 'var(--success)' : 'var(--wire-off)', 'stroke-width': 2 }),
      svgEl('text', { x: 234, y: 47, 'font-size': 9.5, fill: zero ? 'var(--success)' : 'var(--text-muted)', class: 'mono' }, `Zero = ${zero ? 1 : 0}`)
    );
    svgHost.replaceChildren(svg);
  }

  el.replaceChildren(
    h('div', { class: 'm04-controls', role: 'group', 'aria-label': 'Pilih operasi ALU' },
      ...opButtons,
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          op = 'SUB'; a = 5; b = 7;
          numA.set(a); numB.set(b);
          render();
          narrator.say('Contoh: 5 − 7 = −2 (0xFFFFFFFE dalam two\'s complement 32-bit).');
        },
      }, 'Contoh: 5 − 7'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          op = 'ADD'; a = 5; b = 7;
          numA.set(a); numB.set(b);
          render();
          narrator.say(INIT_MSG);
        },
      }, 'Reset')
    ),
    h('div', { class: 'm04-two-col' },
      h('div', { class: 'm04-panel' }, h('h3', null, 'Masukan A (32-bit)'), hostA),
      h('div', { class: 'm04-panel' }, h('h3', null, 'Masukan B (32-bit)'), hostB)
    ),
    svgHost,
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center', marginTop: 'var(--sp-2)' } },
      h('span', { class: 'reg' }, h('span', null, 'Result'), resHex),
      h('span', { class: 'reg' }, h('span', null, 'Zero'), zeroSpan),
      resDec
    )
  );
  render();

  return {
    destroy() {
      numA.destroy();
      numB.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
