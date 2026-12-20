import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';

const ASM_PAIRS = [
  { c: 'if (a < b)', asm: 'bge a0, a1, else_lbl', note: 'Kondisi dibalik: jika a >= b, lompat ke else.' },
  { c: '  max = b;', asm: 'addi a2, a1, 0', note: 'Badan if langsung mengikuti tanpa lompatan tambahan.' },
  { c: '  /* skip else */', asm: 'j endif', note: 'Lompati blok else setelah badan if selesai.' },
  { c: 'else', asm: 'else_lbl:', note: 'Target lompatan ketika kondisi a < b salah.' },
  { c: '  max = a;', asm: 'addi a2, a0, 0', note: 'Badan else dijalankan ketika a >= b.' },
];

/**
 * Memasang stage S4 (if dan if-else berdampingan C vs assembly) untuk M10.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4IfElse(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Atur nilai a (a0) dan b (a1), lalu klik Jalankan untuk melihat jalur mana yang dieksekusi.'
  );

  const aIn = h('input', { type: 'number', class: 'num-in__field', value: '3', 'aria-label': 'Nilai a (a0)' });
  const bIn = h('input', { type: 'number', class: 'num-in__field', value: '7', 'aria-label': 'Nilai b (a1)' });
  const maxOut = h('span', { class: 'reg', 'data-testid': 'm10-ifelse-max' }, 'max (a2) = ?');
  const cList = h('div', { class: 'm10-code-list' });
  const asmList = h('div', { class: 'm10-code-list' });
  let hoverIdx = -1;
  let lastBranchTaken = null;

  function renderLists() {
    cList.replaceChildren(
      ...ASM_PAIRS.map((p, idx) =>
        h('button', {
          type: 'button',
          class: `m10-code-row ${hoverIdx === idx ? 'is-active' : ''}`,
          onMouseenter: () => { hoverIdx = idx; renderLists(); },
          onFocus: () => { hoverIdx = idx; renderLists(); },
          onClick: () => { hoverIdx = idx; renderLists(); narrator.say(p.note, 'info'); },
        }, p.c)
      )
    );

    asmList.replaceChildren(
      ...ASM_PAIRS.map((p, idx) => {
        let cls = 'm10-code-row';
        if (hoverIdx === idx) cls += ' is-active';
        if (lastBranchTaken !== null) {
          const isIfBody = idx === 1 || idx === 2;
          const isElseBody = idx === 4;
          if (lastBranchTaken && isIfBody) cls += ' is-skipped';
          if (lastBranchTaken && isElseBody) cls += ' is-taken';
          if (!lastBranchTaken && isIfBody) cls += ' is-taken';
          if (!lastBranchTaken && isElseBody) cls += ' is-skipped';
        }
        return h('div', { class: cls }, p.asm);
      })
    );
  }

  function runIfElse() {
    const a = Number(aIn.value || 0) | 0;
    const b = Number(bIn.value || 0) | 0;
    const src = `.text
li a0, ${a}
li a1, ${b}
bge a0, a1, else_lbl
addi a2, a1, 0
j endif
else_lbl:
addi a2, a0, 0
endif:
nop`;
    const prog = assemble(src);
    const cpu = createCPU({ program: prog });
    for (let i = 0; i < 16; i++) {
      const r = cpu.step();
      if (r.status === 'end-of-text' || r.status === 'exit') break;
    }
    const maxVal = cpu.state.regs[12] | 0;
    lastBranchTaken = a >= b;
    maxOut.textContent = `max (a2) = ${maxVal}`;
    renderLists();
    narrator.say(
      lastBranchTaken
        ? `a (${a}) >= b (${b}): bge DIAMBIL ke else_lbl, badan if dilewati, max = ${maxVal}.`
        : `a (${a}) < b (${b}): bge TIDAK diambil, badan if jalan lalu j endif melompati else, max = ${maxVal}.`,
      'ok'
    );
  }

  el.replaceChildren(
    h('div', { class: 'm10-controls' },
      h('label', null, 'a (a0): ', aIn),
      h('label', null, 'b (a1): ', bIn),
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm10-ifelse-run', onClick: runIfElse }, 'Jalankan'),
      maxOut
    ),
    h('div', { class: 'm10-grid-2' },
      h('div', { class: 'm10-panel' }, h('strong', null, 'Bahasa C'), cList),
      h('div', { class: 'm10-panel' }, h('strong', null, 'Assembly RISC-V'), asmList)
    ),
    h('p', { style: 'margin:0; font-size: var(--fs-xs);' },
      'Trik umum: kondisi dibalik (a < b menjadi bge a, b) agar badan if langsung mengikuti tanpa lompatan ekstra.'
    )
  );

  runIfElse();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
