import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountCodeView } from '../../ui/code-view.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { toHex } from '../../core/bits.js';

const SRC_S1 = `.text
addi t0, x0, 10
addi t1, x0, 20
add  t2, t0, t1
addi t2, t2, 5
sub  a0, t2, t0
nop`;

/**
 * Memasang stage S1 (PC biasanya +4) untuk M10.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Pc(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Step untuk mengeksekusi satu instruksi dan melihat PC bertambah 4 byte setiap langkah.'
  );

  const prog = assemble(SRC_S1);
  const cpu = createCPU({ program: prog });
  const pcBadge = h('span', { class: 'reg', 'data-testid': 'm10-s1-pc' }, 'PC = 0x00400000');
  const codeHost = h('div');
  const codeView = mountCodeView(codeHost, {
    lines: prog.text.map((t) => ({ addr: t.addr, word: t.word, asm: t.source })),
    activePc: cpu.state.pc,
  });

  function update() {
    const pc = cpu.state.pc >>> 0;
    pcBadge.textContent = `PC = 0x${toHex(pc, 8)}`;
    codeView.setActivePc(pc);
  }

  function onStep() {
    const prev = cpu.state.pc >>> 0;
    const r = cpu.step();
    update();
    if (r.status === 'end-of-text' || r.status === 'exit') {
      narrator.say('Akhir program tercapai. Klik Reset untuk mengulang dari 0x00400000.', 'warn');
    } else {
      narrator.say(`Instruksi di 0x${toHex(prev, 8)} selesai, PC maju +4 menjadi 0x${toHex(cpu.state.pc, 8)}.`, 'ok');
    }
  }

  function onReset() {
    cpu.reset();
    update();
    narrator.say('PC dikembalikan ke 0x00400000.', 'info');
  }

  el.replaceChildren(
    h('div', { class: 'm10-controls' },
      pcBadge,
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm10-s1-step', onClick: onStep }, 'Step (+4)'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: onReset }, 'Reset')
    ),
    codeHost
  );

  return {
    destroy() {
      codeView.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
