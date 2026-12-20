import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { simulatePipeline } from '../../core/pipeline.js';

const HEADER = `.data\nd: .word 1, 2, 0, 4\n.text\nmain:\n    la s0, d`;
const INIT_BODY = [
  'lw t0, 0(s0)',
  'lw t1, 4(s0)',
  'add t2, t0, t1',
  'sw t2, 8(s0)',
  'lw t3, 12(s0)',
  'add t4, t3, t2',
];

function runFinalState(lines) {
  const src = `${HEADER}\n    ${lines.join('\n    ')}`;
  const prog = assemble(src);
  const cpu = createCPU({ program: prog });
  for (let i = 0; i < 40; i++) {
    const r = cpu.step();
    if (r.status === 'end-of-text' || r.status === 'exit') break;
  }
  return { regs: cpu.state.regs, mem8: cpu.memory.loadWord(0x10010008), src };
}

/**
 * Memasang stage S4 (Game penjadwalan ulang PL5 → PL6 dengan validasi cpu.js) untuk M16.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Reorder(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pindahkan lw t3, 12(s0) ke atas untuk mengisi slot stall load-use tanpa mengubah hasil program!'
  );

  const baseline = runFinalState(INIT_BODY);
  const lines = [...INIT_BODY];

  const listHost = h('div', { style: 'display:flex; flex-direction:column; gap:4px;' });
  const cycEl = h('span', { class: 'reg', 'data-testid': 'm16-reorder-cycles' }, '14');
  const validEl = h('span', { class: 'reg', 'data-testid': 'm16-reorder-valid' }, 'Hasil sama');

  function render() {
    const cur = runFinalState(lines);
    const sameRegs = baseline.regs.every((v, idx) => (v >>> 0) === (cur.regs[idx] >>> 0));
    const sameMem = (baseline.mem8 >>> 0) === (cur.mem8 >>> 0);
    const isValid = sameRegs && sameMem;

    const sim = simulatePipeline(cur.src, { forwarding: true });
    cycEl.textContent = String(sim.totalCycles);
    validEl.textContent = isValid ? 'Hasil sama' : 'Urutan mengubah hasil!';

    listHost.replaceChildren(
      ...lines.map((ln, idx) =>
        h('div', { class: 'm16-row-item' },
          h('span', null, `${idx + 1}. ${ln}`),
          h('span', { style: 'display:flex; gap:4px;' },
            h('button', {
              type: 'button',
              class: 'btn btn--ghost btn--sm',
              disabled: idx === 0,
              'data-testid': `m16-reorder-up-${idx}`,
              'aria-label': `Naikkan ${ln}`,
              onClick: () => {
                [lines[idx - 1], lines[idx]] = [lines[idx], lines[idx - 1]];
                render();
              },
            }, '▲'),
            h('button', {
              type: 'button',
              class: 'btn btn--ghost btn--sm',
              disabled: idx === lines.length - 1,
              'aria-label': `Turunkan ${ln}`,
              onClick: () => {
                [lines[idx + 1], lines[idx]] = [lines[idx], lines[idx + 1]];
                render();
              },
            }, '▼')
          )
        )
      )
    );

    if (!isValid) {
      narrator.say('Urutan ini mengubah hasil akhir register/memori! Kembalikan dependensi datanya.', 'warn');
    } else if (sim.totalCycles <= 12) {
      narrator.say('Target tercapai! 12 siklus dengan hasil tetap identik (★★★).', 'ok');
    } else {
      narrator.say(`Hasil sama, total ${sim.totalCycles} siklus (target: 12 siklus).`, 'info');
    }
  }

  el.replaceChildren(
    h('div', { class: 'm16-controls' },
      h('span', null, 'Total siklus: ', cycEl),
      validEl,
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          lines.splice(0, lines.length, ...INIT_BODY);
          render();
        },
      }, 'Reset')
    ),
    h('div', { class: 'm16-panel' },
      h('div', { class: 'm16-row-item' }, h('span', null, 'la s0, d (dikunci di atas)')),
      listHost
    )
  );

  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
