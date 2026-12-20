import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { toHex } from '../../core/bits.js';

const BUG1_BROKEN = `.text
main:
    li a0, 20
    call luar
    li a7, 1
    ecall
    li a7, 10
    ecall
luar:
    addi a0, a0, 1
    call dalam
    ret
dalam:
    addi a0, a0, 21
    ret`;

const BUG1_FIXED = `.text
main:
    li a0, 20
    call luar
    li a7, 1
    ecall
    li a7, 10
    ecall
luar:
    addi sp, sp, -16
    sw ra, 12(sp)
    addi a0, a0, 1
    call dalam
    lw ra, 12(sp)
    addi sp, sp, 16
    ret
dalam:
    addi a0, a0, 21
    ret`;

const BUG2_BROKEN = `.text
main:
    call f
    li a7, 10
    ecall
f:
    addi sp, sp, -16
    sw ra, 12(sp)
    lw ra, 12(sp)
    ret`;

const BUG3_BROKEN = `.text
main:
    li t0, 99
    call rusak
    mv a0, t0
    li a7, 1
    ecall
    li a7, 10
    ecall
rusak:
    li t0, 0
    ret`;

/**
 * Memasang stage S5 (Berburu 3 bug fungsi & stack nyata di simulator) untuk M11.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Bugs(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik baris penyebab bug pada Kasus 1 (lupa simpan ra) untuk mengaktifkan tombol Perbaiki, lalu jalankan.'
  );

  let bug1Fixed = false;
  let bug1Found = false;
  const bug1Res = h('span', { class: 'reg', 'data-testid': 'm11-bug1-out' }, 'Belum dijalankan');
  const bug1Code = h('div', { class: 'm11-code-list' });
  const fixBtn = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    disabled: true,
    'data-testid': 'm11-bug1-fix',
    onClick: () => {
      bug1Fixed = true;
      renderBug1();
      runBug1();
    },
  }, 'Perbaiki Bug 1');

  function runBug1() {
    const src = bug1Fixed ? BUG1_FIXED : BUG1_BROKEN;
    const prog = assemble(src);
    const cpu = createCPU({ program: prog });
    let hitLimit = true;
    for (let i = 0; i < 60; i++) {
      const r = cpu.step();
      if (r.status === 'exit' || r.status === 'end-of-text') {
        hitLimit = false;
        break;
      }
    }
    const rawOut = Array.isArray(cpu.state.output) ? cpu.state.output.join('') : String(cpu.state.output ?? '');
    if (hitLimit) {
      bug1Res.textContent = 'Loop tak berujung (ra tertimpa!)';
      narrator.say('Gejala nyata: call dalam menimpa ra milik luar, sehingga ret melompat ke dirinya sendiri tanpa henti!', 'warn');
    } else {
      bug1Res.textContent = `Output: ${rawOut.trim()} ✔`;
      narrator.say(`Berhasil diperbaiki! Dengan menyimpan ra di stack, luar() kembali ke main dan mencetak ${rawOut.trim()}.`, 'ok');
    }
  }

  function renderBug1() {
    const lines = (bug1Fixed ? BUG1_FIXED : BUG1_BROKEN).split('\n');
    bug1Code.replaceChildren(
      ...lines.map((ln) => {
        const isTarget = !bug1Fixed && ln.trim() === 'call dalam';
        return h('button', {
          type: 'button',
          class: `m11-code-row ${isTarget ? 'is-bug' : ''}`,
          ...(isTarget ? { 'data-testid': 'm11-bug1-line' } : {}),
          onClick: () => {
            if (isTarget) {
              bug1Found = true;
              fixBtn.disabled = false;
              narrator.say('Tepat! call dalam menimpa ra. Klik "Perbaiki Bug 1" untuk membungkusnya dengan prolog/epilog.', 'ok');
            } else {
              narrator.say('Bukan baris ini — cari instruksi yang menimpa ra di dalam fungsi non-leaf luar.', 'info');
            }
          },
        }, ln);
      })
    );
    fixBtn.disabled = !bug1Found || bug1Fixed;
  }

  // Jalankan bug 2 & bug 3 secara nyata dari simulator
  const cpu2 = createCPU({ program: assemble(BUG2_BROKEN) });
  for (let i = 0; i < 20; i++) { const r = cpu2.step(); if (r.status === 'exit') break; }
  const sp2 = `${toHex(cpu2.state.regs[2] >>> 0, 8)}`;

  const cpu3 = createCPU({ program: assemble(BUG3_BROKEN) });
  for (let i = 0; i < 20; i++) { const r = cpu3.step(); if (r.status === 'exit') break; }
  const out3 = (Array.isArray(cpu3.state.output) ? cpu3.state.output.join('') : String(cpu3.state.output ?? '')).trim();

  el.replaceChildren(
    h('div', { class: 'm11-grid-3' },
      h('div', { class: 'm11-panel' },
        h('strong', null, 'Bug 1: Lupa simpan ra'),
        bug1Code,
        h('div', { class: 'm11-controls', style: 'margin-bottom:0;' },
          h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: runBug1 }, 'Jalankan'),
          fixBtn
        ),
        bug1Res
      ),
      h('div', { class: 'm11-panel' },
        h('strong', null, 'Bug 2: Lupa addi sp, sp, 16'),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'Epilog tidak mengembalikan sp sebelum ret.'),
        h('span', { class: 'm11-badge-leak' }, `sp bocor: ${sp2} (seharusnya 0x7FFFEFFC)`),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'Perbaikan: tambahkan addi sp, sp, 16 tepat sebelum ret.')
      ),
      h('div', { class: 'm11-panel' },
        h('strong', null, 'Bug 3: Pakai t0 melewati call'),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'main menaruh 99 di t0 lalu memanggil rusak().'),
        h('span', { class: 'm11-badge-leak' }, `Output nyata: ${out3} (t0 tertimpa!)`),
        h('p', { style: 'margin:0; font-size: var(--fs-xs);' }, 'Perbaikan: simpan nilai di s0 (callee-saved) atau di stack.')
      )
    )
  );

  renderBug1();
  runBug1();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
