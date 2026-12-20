import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';

/**
 * Memasang stage S5 (Loop P02-sum dengan grafik batang & penghitung langkah) untuk M10.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Loop(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Jalankan Loop (P02-sum) untuk melihat jumlah 1..n, total instruksi, dan pertumbuhan sum tiap iterasi.'
  );

  let nVal = 10;
  const nLabel = h('strong', null, '10');
  const formulaEl = h('span', { class: 'reg' }, '3 + 3×10 + 4 = 37 langkah');
  const consoleEl = h('span', { class: 'reg', 'data-testid': 'm10-console' }, '0');
  const stepsEl = h('span', { class: 'reg', 'data-testid': 'm10-steps' }, '0');
  const varsEl = h('div', { class: 'm10-controls' });
  const barsEl = h('div', { class: 'm10-bars', 'aria-label': 'Grafik pertumbuhan sum per iterasi' });

  const slider = h('input', {
    type: 'range',
    min: '1',
    max: '20',
    value: '10',
    'aria-label': 'Nilai n untuk loop 1..n',
    'data-testid': 'm10-loop-n',
  });

  function runProgram() {
    const src = `.text
main:
    li t0, 1
    li t1, ${nVal}
    li a0, 0
loop:
    add a0, a0, t0
    addi t0, t0, 1
    ble t0, t1, loop
    li a7, 1
    ecall
    li a7, 10
    ecall`;
    const prog = assemble(src);
    const cpu = createCPU({ program: prog });
    const sums = [];
    for (let i = 0; i < 200; i++) {
      const r = cpu.step();
      if ((r.pc >>> 0) === 0x0040000C) {
        sums.push(cpu.state.regs[10] | 0);
      }
      if (r.status === 'exit' || r.status === 'end-of-text') break;
    }

    const st = cpu.state;
    const rawOut = Array.isArray(st.output) ? st.output.join('') : String(st.output ?? '');
    const outStr = rawOut.trim() || String(st.regs[10] | 0);
    consoleEl.textContent = outStr;
    stepsEl.textContent = String(st.steps);
    varsEl.replaceChildren(
      h('span', { class: 'reg' }, `i (t0) = ${st.regs[5] | 0}`),
      h('span', { class: 'reg' }, `n (t1) = ${st.regs[6] | 0}`),
      h('span', { class: 'reg' }, `sum (a0) = ${st.regs[10] | 0}`)
    );

    const maxSum = Math.max(1, sums[sums.length - 1] || 1);
    barsEl.replaceChildren(
      ...sums.map((s, idx) =>
        h('div', {
          class: 'm10-bar',
          style: `height: ${Math.max(8, Math.round((s / maxSum) * 100))}%`,
          title: `Iterasi ${idx + 1}: sum = ${s}`,
        })
      )
    );

    narrator.say(`Selesai! Jumlah 1..${nVal} = ${outStr} dalam ${st.steps} langkah instruksi.`, 'ok');
  }

  slider.addEventListener('input', () => {
    nVal = Number(slider.value);
    nLabel.textContent = String(nVal);
    formulaEl.textContent = `3 + 3×${nVal} + 4 = ${3 + 3 * nVal + 4} langkah`;
    runProgram();
  });

  el.replaceChildren(
    h('div', { class: 'm10-controls' },
      h('label', null, 'n = ', nLabel, ' ', slider),
      formulaEl,
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm10-loop-run', onClick: runProgram }, 'Jalankan Loop')
    ),
    h('div', { class: 'm10-controls' },
      h('span', null, 'Output konsol: ', consoleEl),
      h('span', null, 'Instruksi dieksekusi: ', stepsEl)
    ),
    varsEl,
    barsEl
  );

  runProgram();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
