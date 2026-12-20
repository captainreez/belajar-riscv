import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S4 (PC sebagai register khusus di luar x0–x31) untuk M06 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Pc(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Amati bagaimana PC berubah oleh urutan (+4), branch, jump, atau dibaca oleh auipc.'
  );

  let pc = 0x00400000;
  let t0 = 0;

  const pcVal = h('strong', { class: 'mono' }, toHex(pc, 8));
  const t0Val = h('strong', { class: 'mono' }, toHex(t0, 8));

  function render() {
    pcVal.textContent = toHex(pc, 8);
    t0Val.textContent = toHex(t0, 8);
  }

  el.replaceChildren(
    h('div', { class: 'm06-controls' },
      h('button', {
        type: 'button', class: 'btn btn--sm',
        onClick: () => { pc = (pc + 4) >>> 0; render(); narrator.say(`Urutan normal: PC ← PC + 4 = ${toHex(pc, 8)}.`); },
      }, 'Langkah normal (+4)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { pc = (pc + 12) >>> 0; render(); narrator.say(`Branch diambil (+12): PC melompat ke ${toHex(pc, 8)}.`); },
      }, 'Branch diambil (+12)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          t0 = (pc + 0x1000) >>> 0;
          render();
          narrator.say(`auipc t0, 1: membaca PC saat ini (${toHex(pc, 8)}) + (1 ≪ 12) → t0 = ${toHex(t0, 8)}.`);
        },
      }, 'Baca via auipc t0, 1'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { pc = 0x00400000; t0 = 0; render(); narrator.say('PC kembali ke alamat awal .text (0x00400000).'); },
      }, 'Reset')
    ),
    h('div', { class: 'm06-two-col' },
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Register Khusus: Program Counter (PC)'),
        h('div', { class: 'reg' }, h('span', null, 'PC'), pcVal),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Tidak berada di x0–x31; selalu menunjuk alamat instruksi berikutnya di segmen .text.')
      ),
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Hasil Pembacaan auipc ke t0'),
        h('div', { class: 'reg' }, h('span', null, 't0 (x5)'), t0Val),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Instruksi seperti addi tidak bisa menyebut PC, hanya auipc/jal/jalr/branch yang memakainya.')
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
