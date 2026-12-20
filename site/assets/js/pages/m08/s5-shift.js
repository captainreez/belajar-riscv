import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSegmented, mountSlider } from '../../ui/controls.js';
import { alu } from '../../core/alu.js';
import { toHex, toS32, toU32 } from '../../core/bits.js';

/**
 * Memasang stage S5 (Shift sebagai kali/bagi pangkat dua dan beda srai vs srli) untuk M08 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5ShiftMath(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Uji nilai -16 dengan srai vs srli untuk melihat mengapa srli merusak bilangan negatif.'
  );

  let op = 'SRA';
  let a = -16;
  let shamt = 2;

  const segHost = h('div');
  const sliderHost = h('div');
  const outHex = h('strong', { class: 'mono' }, '0xFFFFFFFC');
  const outDec = h('span', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } });

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Operasi shift',
    value: op,
    options: [
      { value: 'SLL', label: 'slli (× 2ⁿ)' },
      { value: 'SRA', label: 'srai (÷ 2ⁿ signed)' },
      { value: 'SRL', label: 'srli (÷ 2ⁿ unsigned)' },
    ],
    onChange: (v) => { op = v; render(); },
  });

  const sliderApi = mountSlider(sliderHost, {
    label: 'shamt (0–8)',
    min: 0, max: 8, step: 1, value: shamt,
    onChange: (v) => { shamt = v; render(); },
  });

  function render() {
    const { result } = alu(op, a, shamt);
    outHex.textContent = toHex(result, 8);
    outDec.textContent = op === 'SRL'
      ? `Unsigned: ${toU32(result)} (bukan ${toS32(a) / (1 << shamt)})`
      : `Signed: ${toS32(result)} | Faktor: 2^${shamt} = ${1 << shamt}`;
    narrator.say(`${toHex(a, 8)} (${toS32(a)}) ${op} ${shamt} → ${toHex(result, 8)} (${op === 'SRL' ? toU32(result) : toS32(result)}).`);
  }

  el.replaceChildren(
    h('div', { class: 'm08-controls' },
      segHost,
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { a = -16; op = 'SRA'; shamt = 2; segApi.set('SRA'); sliderApi.set(2); render(); },
      }, 'Preset -16 >>a 2 (SRA)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { a = -16; op = 'SRL'; shamt = 2; segApi.set('SRL'); sliderApi.set(2); render(); },
      }, 'Preset -16 >>> 2 (SRL)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { a = 5; op = 'SLL'; shamt = 2; segApi.set('SLL'); sliderApi.set(2); render(); },
      }, 'Preset 5 << 2 (×4)')
    ),
    sliderHost,
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center' } },
      h('span', { class: 'reg' }, h('span', null, 'Hasil'), outHex),
      outDec
    )
  );
  render();

  return {
    destroy() {
      segApi.destroy();
      sliderApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
