import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { toHex } from '../../core/bits.js';

const SRC_S1 = `.text
main:
    li a0, 7
    call kuadrat
    li a7, 1
    ecall
    li a7, 10
    ecall
kuadrat:
    mul a0, a0, a0
    ret`;

/**
 * Memasang stage S1 (Memanggil fungsi main -> kuadrat) untuk M11.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Call(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Step atau Jalankan untuk melihat call menyimpan PC+4 di ra dan ret kembali ke main.'
  );

  const prog = assemble(SRC_S1);
  const cpu = createCPU({ program: prog });

  const raChip = h('span', { class: 'reg', 'data-testid': 'm11-s1-ra' }, 'ra = 0x00000000');
  const a0Chip = h('span', { class: 'reg', 'data-testid': 'm11-s1-a0' }, 'a0 = 0');
  const consoleEl = h('span', { class: 'reg', 'data-testid': 'm11-console' }, '-');
  const mainBox = h('div', { class: 'm11-code-list' });
  const fnBox = h('div', { class: 'm11-code-list' });

  function render() {
    const st = cpu.state;
    const pc = st.pc >>> 0;
    raChip.textContent = `ra = ${toHex(st.regs[1] >>> 0, 8)}`;
    a0Chip.textContent = `a0 = ${st.regs[10] | 0}`;
    const rawOut = Array.isArray(st.output) ? st.output.join('') : String(st.output ?? '');
    consoleEl.textContent = rawOut.trim() || '-';

    const mainLines = prog.text.slice(0, 6);
    const fnLines = prog.text.slice(6);

    mainBox.replaceChildren(
      ...mainLines.map((t) =>
        h('div', { class: `m11-code-row ${(t.addr >>> 0) === pc ? 'is-active' : ''}` },
          `${toHex(t.addr, 8)}: ${t.source.trim()}`
        )
      )
    );
    fnBox.replaceChildren(
      ...fnLines.map((t) =>
        h('div', { class: `m11-code-row ${(t.addr >>> 0) === pc ? 'is-active' : ''}` },
          `${toHex(t.addr, 8)}: ${t.source.trim()}`
        )
      )
    );
  }

  function onStep() {
    const r = cpu.step();
    render();
    if (r.status === 'exit') {
      narrator.say('Program selesai! Hasil kuadrat(7) = 49 dicetak ke konsol.', 'ok');
    } else if ((r.pc >>> 0) === 0x00400004) {
      narrator.say('call kuadrat menyimpan alamat kembali 0x00400008 ke ra dan melompat ke kuadrat.', 'info');
    } else if ((r.pc >>> 0) === 0x0040001C) {
      narrator.say('ret melompat kembali ke alamat yang tersimpan di ra (0x00400008).', 'ok');
    } else {
      narrator.say(`Menjalankan instruksi di ${toHex(r.pc >>> 0, 8)}.`, 'info');
    }
  }

  function onRun() {
    cpu.reset();
    for (let i = 0; i < 30; i++) {
      const r = cpu.step();
      if (r.status === 'exit' || r.status === 'end-of-text') break;
    }
    render();
    narrator.say('Selesai: kuadrat(7) = 49 dicetak lewat ecall.', 'ok');
  }

  function onReset() {
    cpu.reset();
    render();
    narrator.say('Simulator di-reset ke awal main.', 'info');
  }

  el.replaceChildren(
    h('div', { class: 'm11-controls' },
      raChip,
      a0Chip,
      h('span', null, 'Output: ', consoleEl),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm11-call-step', onClick: onStep }, 'Step'),
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm11-call-run', onClick: onRun }, 'Jalankan'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: onReset }, 'Reset')
    ),
    h('div', { class: 'm11-grid-2' },
      h('div', { class: 'm11-panel' }, h('strong', null, 'Pemanggil: main'), mainBox),
      h('div', { class: 'm11-panel' }, h('strong', null, 'Fungsi: kuadrat'), fnBox)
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
