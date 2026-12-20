import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { explainStep } from '../../core/explain.js';
import { mountCodeView } from '../../ui/code-view.js';
import { toHex, toS32 } from '../../core/bits.js';

const PROGRAM_SRC = `li t0, 3
li t1, 4
add t2, t0, t1
sub t3, t0, t1
and t4, t0, t1
or t5, t0, t1
xor t6, t0, t1`;

const WATCH_REGS = [
  { num: 5, name: 't0' },
  { num: 6, name: 't1' },
  { num: 7, name: 't2' },
  { num: 28, name: 't3' },
  { num: 29, name: 't4' },
  { num: 30, name: 't5' },
  { num: 31, name: 't6' },
  { num: 10, name: 'a0' },
];

/**
 * Memasang stage S1 (Mini-CPU R-type dengan 8 register terpilih dan eksekusi bertahap) untuk M08 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Rtype(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Step atau Jalankan Semua untuk melihat instruksi R-type mengisi t2–t6.'
  );

  const prog = assemble(PROGRAM_SRC);
  const cpu = createCPU({ program: prog });

  const codeHost = h('div');
  const regHost = h('div', { class: 'm08-reg-grid' });
  const codeApi = mountCodeView(codeHost, { lines: prog.text, activePc: cpu.state.pc });

  const regChips = WATCH_REGS.map((r) => {
    const tid = r.name === 'a0' ? 'm08-s1-reg-a0' : `m08-reg-${r.name}`;
    const valEl = h('strong', { class: 'mono', 'data-testid': tid }, '0x00000000');
    const chip = h('div', { class: 'reg' }, h('span', null, `${r.name} (x${r.num})`), valEl);
    return { ...r, chip, valEl };
  });
  regHost.replaceChildren(...regChips.map((c) => c.chip));

  function sync(changedSet = new Set(), msg = null) {
    const st = cpu.state;
    codeApi.setActivePc(st.pc);
    for (const c of regChips) {
      const val = st.regs[c.num] >>> 0;
      c.valEl.textContent = toHex(val, 8);
      c.chip.classList.toggle('is-changed', changedSet.has(c.num));
    }
    if (msg) narrator.say(msg);
  }

  el.replaceChildren(
    h('div', { class: 'm08-controls' },
      h('button', {
        type: 'button', class: 'btn btn--sm',
        onClick: () => {
          const res = cpu.step();
          const changed = new Set((res.changes?.regs || []).map((c) => c.r));
          sync(changed, explainStep(res));
        },
      }, 'Step →'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm08-sim-run',
        onClick: () => {
          let steps = 0;
          while (steps < 20) {
            const res = cpu.step();
            steps += 1;
            if (res.status === 'end-of-text' || res.status === 'exit') break;
          }
          const st = cpu.state;
          sync(new Set([7, 28, 29, 30, 31]), `Selesai! t2 = ${toS32(st.regs[7])}, t3 = ${toS32(st.regs[28])}, t4 = ${st.regs[29]}, t5 = ${st.regs[30]}, t6 = ${st.regs[31]}.`);
        },
      }, 'Jalankan Semua'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { cpu.reset(); sync(new Set(), 'Simulator diatur ulang.'); },
      }, 'Reset')
    ),
    h('div', { class: 'm08-two-col' }, codeHost, regHost)
  );
  sync();

  return {
    destroy() {
      codeApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
