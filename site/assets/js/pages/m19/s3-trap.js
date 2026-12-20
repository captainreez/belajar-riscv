import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const TRAP_STEPS = [
  { mode: 'U', title: '1. Program User menjalankan ecall', desc: 'Aplikasi di mode User meminta layanan sistem (mis. cetak atau keluar).' },
  { mode: 'M', title: '2. Hardware menyimpan PC ke mepc & sebab ke mcause', desc: 'mepc mencatat alamat ecall agar nanti bisa kembali; mcause mencatat kode penyebab.' },
  { mode: 'M', title: '3. Hardware melompat ke alamat mtvec', desc: 'PC diarahkan ke alamat trap handler di mode Machine (M).' },
  { mode: 'M', title: '4. Trap handler melayani permintaan', desc: 'Handler membaca a7/a0 dan menjalankan layanan sistem (seperti ecall di simulator).' },
  { mode: 'M', title: '5. Handler menambah mepc += 4', desc: 'Supaya saat kembali nanti tidak mengulang instruksi ecall yang sama.' },
  { mode: 'U', title: '6. Eksekusi mret: kembali ke mode User', desc: 'mret memulihkan hak akses User dan memindahkan PC ke mepc.' },
];

/**
 * Memasang stage S3 (Mode privilege M/S/U & stepper alur trap 6 langkah) untuk M19.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Trap(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Langkah Trap 6× untuk menelusuri alur ecall → mepc/mcause → mtvec → mret.'
  );

  let idx = -1;
  const titleEl = h('strong', { 'data-testid': 'm19-trap-step-title' }, 'Siap — klik Langkah Trap untuk memulai');
  const descEl = h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, 'ecall di simulator situs ini dilayani langsung oleh simulator, menyerupai handler mode Machine.');
  const rings = ['U', 'S', 'M'].map((m) =>
    h('span', { class: `m19-ring ${m === 'U' ? 'is-active' : ''}`, 'data-mode': m },
      m === 'U' ? 'User (U)' : m === 'S' ? 'Supervisor (S)' : 'Machine (M)'
    )
  );

  function render() {
    const cur = idx >= 0 ? TRAP_STEPS[idx] : { mode: 'U', title: 'Siap — klik Langkah Trap untuk memulai', desc: 'ecall di simulator situs ini dilayani langsung oleh simulator, menyerupai handler mode Machine.' };
    titleEl.textContent = cur.title;
    descEl.textContent = cur.desc;
    for (const r of rings) r.classList.toggle('is-active', r.dataset.mode === cur.mode);
  }

  el.replaceChildren(
    h('div', { class: 'm19-controls' },
      h('button', {
        type: 'button', class: 'btn btn--sm', 'data-testid': 'm19-trap-stepper',
        onClick: () => {
          idx = (idx + 1) % TRAP_STEPS.length;
          render();
          narrator.say(TRAP_STEPS[idx].title, idx === 5 ? 'ok' : 'info');
        },
      }, 'Langkah Trap'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { idx = -1; render(); },
      }, 'Reset')
    ),
    h('div', { class: 'm19-panel' },
      h('div', { class: 'm19-rings' }, ...rings),
      titleEl,
      descEl
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
