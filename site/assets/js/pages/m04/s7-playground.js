import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountNumberInput } from '../../ui/number-input.js';
import { alu, ALU_OPS } from '../../core/alu.js';
import { toHex, toS32, toU32 } from '../../core/bits.js';

const OPS = Object.keys(ALU_OPS);
const INIT_MSG = 'Uji kombinasi A, B, dan operasi ALU apa saja lalu simpan ke riwayat 5 operasi terakhir.';

/**
 * Memasang stage S7 (ALU Playground 32-bit dengan riwayat 5 operasi terakhir) untuk M04 S7.
 * @param {HTMLElement} el - Kontainer stage S7.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS7Playground(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(scene?.querySelector('[data-narrator]'), INIT_MSG);

  let op = 'ADD';
  let a = 15;
  let b = 27;
  let history = [];

  const hostA = h('div');
  const hostB = h('div');
  const selectOp = h('select', {
    class: 'input',
    style: { width: 'auto' },
    'aria-label': 'Pilih operasi ALU playground',
    onChange: (ev) => { op = ev.target.value; render(); narrator.say(`Operasi ${op}: hasil = ${outHex.textContent}, Zero = ${zeroOut.textContent}.`); },
  }, OPS.map((o) => h('option', { value: o }, `${o} (${ALU_OPS[o]})`)));

  const outHex = h('strong', { class: 'mono' }, '0x0000002A');
  const outDec = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } });
  const zeroOut = h('strong', { class: 'mono' }, '0');
  const histTbody = h('tbody');

  const numA = mountNumberInput(hostA, {
    label: 'A (32-bit)',
    bits: 32,
    value: a,
    testIdPrefix: 'm04-s7-a',
    onChange: (v) => { a = v; render(); narrator.say(`${op}(${toHex(a, 8)}, ${toHex(b, 8)}) = ${outHex.textContent}.`); },
  });
  const numB = mountNumberInput(hostB, {
    label: 'B (32-bit)',
    bits: 32,
    value: b,
    testIdPrefix: 'm04-s7-b',
    onChange: (v) => { b = v; render(); narrator.say(`${op}(${toHex(a, 8)}, ${toHex(b, 8)}) = ${outHex.textContent}.`); },
  });

  function render() {
    const res = alu(op, a, b);
    outHex.textContent = toHex(res.result, 8);
    outDec.textContent = `Signed: ${toS32(res.result)} | Unsigned: ${toU32(res.result)}`;
    zeroOut.textContent = res.zero ? '1' : '0';

    histTbody.replaceChildren(
      ...history.map((item) =>
        h('tr', null,
          h('td', null, item.op),
          h('td', null, item.a),
          h('td', null, item.b),
          h('td', null, item.res),
          h('td', null, String(item.zero))
        )
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm04-controls' },
      selectOp,
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        onClick: () => {
          const res = alu(op, a, b);
          history = [{ op, a: toHex(a, 8), b: toHex(b, 8), res: toHex(res.result, 8), zero: res.zero ? 1 : 0 }, ...history].slice(0, 5);
          render();
          narrator.say(`Hasil ${op}(${toHex(a, 8)}, ${toHex(b, 8)}) = ${toHex(res.result, 8)} disimpan ke riwayat.`);
        },
      }, 'Catat ke riwayat'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          op = 'ADD'; selectOp.value = 'ADD';
          a = 15; b = 27; numA.set(a); numB.set(b);
          history = [];
          render();
          narrator.say(INIT_MSG);
        },
      }, 'Reset')
    ),
    h('div', { class: 'm04-two-col' },
      h('div', { class: 'm04-panel' }, h('h3', null, 'Masukan A (32-bit)'), hostA),
      h('div', { class: 'm04-panel' }, h('h3', null, 'Masukan B (32-bit)'), hostB)
    ),
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center', marginBottom: 'var(--sp-3)' } },
      h('span', { class: 'reg' }, h('span', null, 'Result'), outHex),
      h('span', { class: 'reg' }, h('span', null, 'Zero'), zeroOut),
      outDec
    ),
    h('div', { tabindex: '0', role: 'region', 'aria-label': 'Riwayat operasi ALU', style: { overflowX: 'auto' } },
      h('table', { class: 'm04-table' },
        h('thead', null, h('tr', null, h('th', null, 'Op'), h('th', null, 'A'), h('th', null, 'B'), h('th', null, 'Result'), h('th', null, 'Zero'))),
        histTbody
      )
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
