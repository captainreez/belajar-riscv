import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { toHex } from '../../core/bits.js';

const SRC_P04 = `.text
main:
    li a0, 5
    call fact
    li a7, 1
    ecall
    li a7, 10
    ecall
fact:
    addi sp, sp, -16
    sw ra, 12(sp)
    sw a0, 8(sp)
    li t0, 1
    ble a0, t0, base
    addi a0, a0, -1
    call fact
    lw t1, 8(sp)
    mul a0, a0, t1
    j end
base:
    li a0, 1
end:
    lw ra, 12(sp)
    addi sp, sp, 16
    ret`;

/**
 * Memasang stage S4 (Rekursi P04-factorial dengan stack frame & pohon panggilan) untuk M11.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Recursion(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Step, Kedalaman maks, atau Jalankan untuk menelusuri tumpukan frame rekursi fact(5).'
  );

  const prog = assemble(SRC_P04);
  const cpu = createCPU({ program: prog });

  const spEl = h('span', { class: 'reg', 'data-testid': 'm11-reg-sp' }, '0x7FFFEFFC');
  const stepsEl = h('span', { class: 'reg', 'data-testid': 'm11-fact-steps' }, '0');
  const consoleEl = h('span', { class: 'reg', 'data-testid': 'm11-console' }, '-');
  const codeBox = h('div', { class: 'm11-code-list' });
  const stackBox = h('div', { class: 'm11-stack-box' });
  const treeBox = h('div', { class: 'm11-tree' });

  function render() {
    const st = cpu.state;
    const pc = st.pc >>> 0;
    const sp = st.regs[2] >>> 0;
    spEl.textContent = `${toHex(sp, 8)}`;
    stepsEl.textContent = String(st.steps);
    const rawOut = Array.isArray(st.output) ? st.output.join('') : String(st.output ?? '');
    consoleEl.textContent = rawOut.trim() || '-';

    codeBox.replaceChildren(
      ...prog.text.map((t) =>
        h('div', { class: `m11-code-row ${(t.addr >>> 0) === pc ? 'is-active' : ''}` },
          `${toHex(t.addr, 8)}: ${t.source.trim()}`
        )
      )
    );

    const depth = Math.max(0, Math.round((0x7FFFEFFC - sp) / 16));
    const frames = [];
    for (let d = 0; d < depth; d++) {
      const addr = 0x7FFFEFFC - (d + 1) * 16;
      const savedRa = cpu.memory.readWord(addr + 12) >>> 0;
      const savedN = cpu.memory.readWord(addr + 8) | 0;
      frames.push(
        h('div', { class: 'm11-slot is-filled' },
          h('span', null, `Frame ${d + 1}: fact(${savedN || '?'})`),
          h('span', null, `sp=${toHex(addr, 8)} · ra=${toHex(savedRa, 8)}`)
        )
      );
    }
    if (frames.length === 0) {
      frames.push(h('div', { class: 'm11-slot is-freed' }, 'Stack kosong (sp = 0x7FFFEFFC)'));
    }
    stackBox.replaceChildren(...frames);

    const treeLabels = depth > 0
      ? Array.from({ length: depth }, (_, i) => `fact(${5 - i})`)
      : (rawOut.trim() === '120' ? ['1', '2', '6', '24', '120 ✔'] : ['main']);
    treeBox.replaceChildren(
      ...treeLabels.map((lbl) => h('span', { class: 'm11-node' }, lbl))
    );
  }

  function onStep() {
    const r = cpu.step();
    render();
    if (r.status === 'exit') {
      narrator.say(`Selesai! fact(5) = 120 dalam ${cpu.state.steps} langkah, sp kembali ke 0x7FFFEFFC.`, 'ok');
    } else {
      const depth = Math.max(0, Math.round((0x7FFFEFFC - (cpu.state.regs[2] >>> 0)) / 16));
      narrator.say(`Langkah ${cpu.state.steps}: kedalaman stack = ${depth} frame (${depth * 16} byte).`, 'info');
    }
  }

  function onMaxDepth() {
    cpu.reset();
    for (let i = 0; i < 60; i++) {
      const r = cpu.step();
      if ((0x7FFFEFFC - (cpu.state.regs[2] >>> 0)) >= 80 && (r.pc >>> 0) === 0x00400040) break;
      if (r.status === 'exit') break;
    }
    render();
    narrator.say('Kedalaman maksimum tercapai: 5 frame (80 byte) bertumpuk dari fact(5) hingga fact(1).', 'ok');
  }

  function onRun() {
    cpu.reset();
    for (let i = 0; i < 120; i++) {
      const r = cpu.step();
      if (r.status === 'exit' || r.status === 'end-of-text') break;
    }
    render();
    narrator.say(`Selesai! Output = ${consoleEl.textContent}, langkah = ${cpu.state.steps}, sp = ${toHex(cpu.state.regs[2] >>> 0, 8)}.`, 'ok');
  }

  function onReset() {
    cpu.reset();
    render();
    narrator.say('Simulator P04-factorial di-reset.', 'info');
  }

  el.replaceChildren(
    h('div', { class: 'm11-controls' },
      h('span', null, 'sp: ', spEl),
      h('span', null, 'Langkah: ', stepsEl),
      h('span', null, 'Output: ', consoleEl),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: onStep }, 'Step'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: onMaxDepth }, 'Kedalaman maks'),
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm11-fact-run', onClick: onRun }, 'Jalankan'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: onReset }, 'Reset')
    ),
    h('div', { class: 'm11-grid-2' },
      h('div', { class: 'm11-panel' }, h('strong', null, 'Kode P04-factorial'), codeBox),
      h('div', { class: 'm11-panel' },
        h('strong', null, 'Tumpukan Stack Frame'),
        stackBox,
        h('strong', { style: 'margin-top: var(--sp-2);' }, 'Pohon Pemanggilan'),
        treeBox
      )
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
