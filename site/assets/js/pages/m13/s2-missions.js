import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { SIM_EXAMPLES } from '../../data/examples.js';

const P06_BUGGY = (SIM_EXAMPLES.find((x) => x.id === 'P06-sort')?.source || '').replace('lw t4, 4(t2)', 'lw t4, 8(t2)');

const MISSIONS = [
  {
    id: 1,
    title: '1. Halo, RISC-V!',
    goal: 'Lengkapi ecall untuk mencetak "Halo, RISC-V!" lalu keluar.',
    starter: '.data\nmsg: .asciz "Halo, RISC-V!"\n.text\nmain:\n    la a0, msg\n    # Isi a7 = 4 lalu ecall\n    li a7, 10\n    ecall',
    hints: ['Gunakan li a7, 4 sebelum ecall untuk mencetak string.', 'Urutan: la a0, msg; li a7, 4; ecall; li a7, 10; ecall.'],
    check: (st, out) => out.trim() === 'Halo, RISC-V!',
  },
  {
    id: 2,
    title: '2. Jumlah genap 2..20',
    goal: 'Hitung jumlah bilangan genap 2 + 4 + … + 20 dan cetak hasilnya (110).',
    starter: '.text\nmain:\n    li t0, 2\n    li t1, 20\n    li a0, 0\nloop:\n    add a0, a0, t0\n    addi t0, t0, 2\n    ble t0, t1, loop\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall',
    hints: ['Naikkan t0 sebesar 2 di tiap iterasi.', 'Cetak dengan a7 = 1 lalu keluar dengan a7 = 10.'],
    check: (st, out) => out.trim() === '110',
  },
  {
    id: 3,
    title: '3. Maksimum array',
    goal: 'Cetak nilai maksimum (42) dari array.',
    starter: '.data\narr: .word 7, 42, 19, 3\n.text\nmain:\n    la t0, arr\n    lw a0, 4(t0)\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall',
    hints: ['Pastikan a0 berisi elemen maksimum 42 lalu cetak dengan ecall 1.'],
    check: (st, out) => out.trim() === '42',
  },
  {
    id: 4,
    title: '4. Panjang string',
    goal: 'Hitung panjang string "Arsitektur Komputer" dan cetak 19.',
    starter: '.data\ns: .asciz "Arsitektur Komputer"\n.text\nmain:\n    la t0, s\n    li a0, 0\nloop:\n    lbu t1, 0(t0)\n    beqz t1, done\n    addi a0, a0, 1\n    addi t0, t0, 1\n    j loop\ndone:\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall',
    hints: ['Baca byte demi byte dengan lbu sampai bertemu byte 0.'],
    check: (st, out) => out.trim() === '19',
  },
  {
    id: 5,
    title: '5. Fungsi kuadrat(12)',
    goal: 'Panggil fungsi kuadrat untuk 12 → cetak 144, dengan sp kembali ke 0x7FFFEFFC.',
    starter: '.text\nmain:\n    li a0, 12\n    call kuadrat\n    li a7, 1\n    ecall\n    li a7, 10\n    ecall\nkuadrat:\n    mul a0, a0, a0\n    ret',
    hints: ['Gunakan call kuadrat dan mul a0, a0, a0; ret.'],
    check: (st, out) => out.trim() === '144' && (st.regs[2] >>> 0) === 0x7FFFEFFC,
  },
  {
    id: 6,
    title: '6. Debug Bubble Sort',
    goal: 'Perbaiki bug lw t4, 8(t2) menjadi lw t4, 4(t2) agar output "-3,0,1,2,5,5,6,9".',
    starter: P06_BUGGY,
    hints: ['Elemen berikutnya berada di offset +4(t2), bukan +8(t2).'],
    check: (st, out) => out.trim() === '-3,0,1,2,5,5,6,9',
  },
];

/**
 * Memasang stage S2 (6 misi pemrograman dengan pemeriksa otomatis) untuk M13.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Missions(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Periksa pada tiap misi untuk menjalankan kode kamu di simulator dan mengecek hasilnya.'
  );

  const grid = h('div', { class: 'm13-missions' });

  for (const m of MISSIONS) {
    let hintIdx = 0;
    const statusEl = h('span', { class: 'm13-badge-pass', 'data-testid': `m13-mission-${m.id}-status` }, 'Belum');
    const ta = h('textarea', {
      class: 'm13-mission-editor',
      spellcheck: 'false',
      'aria-label': `Editor kode ${m.title}`,
      'data-testid': `m13-mission-${m.id}-code`,
    });
    ta.value = m.starter;
    const msgEl = h('div', { style: 'font-size:var(--fs-xs); color:var(--muted);' }, m.goal);

    function checkMission() {
      const prog = assemble(ta.value);
      if (!prog.ok) {
        statusEl.textContent = 'Error';
        msgEl.textContent = `Error baris ${prog.errors[0]?.line || 1}: ${prog.errors[0]?.message || ''}`;
        narrator.say(`Misi ${m.id} gagal dirakit: ${msgEl.textContent}`, 'warn');
        return;
      }
      const cpu = createCPU({ program: prog });
      for (let i = 0; i < 5000; i++) {
        const r = cpu.step();
        if (r.status === 'exit' || r.status === 'end-of-text' || r.status === 'error') break;
      }
      const st = cpu.state;
      const out = Array.isArray(st.output) ? st.output.join('') : String(st.output ?? '');
      if (m.check(st, out)) {
        statusEl.textContent = 'Lulus';
        msgEl.textContent = `Lulus! Output: "${out.trim()}" (${st.steps} langkah).`;
        narrator.say(`Selamat! Misi ${m.id} (${m.title}) lulus.`, 'ok');
      } else {
        statusEl.textContent = 'Belum cocok';
        msgEl.textContent = `Output saat ini: "${out.trim()}". ${m.goal}`;
        narrator.say(`Misi ${m.id} belum cocok. Output: "${out.trim()}".`, 'warn');
      }
    }

    grid.appendChild(
      h('div', { class: 'm13-mission-card' },
        h('div', { class: 'm13-mission-head' }, h('strong', null, m.title), statusEl),
        msgEl,
        ta,
        h('div', { style: 'display:flex; gap:var(--sp-2);' },
          h('button', {
            type: 'button', class: 'btn btn--sm',
            'data-testid': `m13-mission-${m.id}-check`,
            onClick: checkMission,
          }, 'Periksa'),
          h('button', {
            type: 'button', class: 'btn btn--ghost btn--sm',
            onClick: () => {
              msgEl.textContent = `Petunjuk: ${m.hints[hintIdx % m.hints.length]}`;
              hintIdx += 1;
            },
          }, 'Petunjuk')
        )
      )
    );
  }

  el.replaceChildren(grid);

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
