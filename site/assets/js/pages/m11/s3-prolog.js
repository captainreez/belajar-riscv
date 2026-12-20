import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const STEPS = [
  { line: 'addi sp, sp, -16', sp: '0x7FFFEFEC', raSlot: '(kosong)', s0Slot: '(kosong)', state: 'empty', note: 'Prolog: turunkan sp 16 byte (kelipatan 16 sesuai ABI).' },
  { line: 'sw ra, 12(sp)', sp: '0x7FFFEFEC', raSlot: '0x00400008 (ra)', s0Slot: '(kosong)', state: 'ra', note: 'Simpan ra ke offset +12 dari sp.' },
  { line: 'sw s0, 8(sp)', sp: '0x7FFFEFEC', raSlot: '0x00400008 (ra)', s0Slot: '0x00000005 (s0)', state: 'both', note: 'Simpan s0 ke offset +8 dari sp.' },
  { line: '# ... badan fungsi memakai s0 & call ...', sp: '0x7FFFEFEC', raSlot: '0x00400008 (ra)', s0Slot: '0x00000005 (s0)', state: 'both', note: 'Badan fungsi bebas memakai s0 dan memanggil fungsi lain.' },
  { line: 'lw s0, 8(sp)', sp: '0x7FFFEFEC', raSlot: '0x00400008 (ra)', s0Slot: '(dipulihkan)', state: 'lw1', note: 'Epilog: pulihkan s0 sebelum menaikkan sp.' },
  { line: 'lw ra, 12(sp)', sp: '0x7FFFEFEC', raSlot: '(dipulihkan)', s0Slot: '(dipulihkan)', state: 'lw2', note: 'Epilog: pulihkan ra agar ret kembali ke pemanggil.' },
  { line: 'addi sp, sp, 16', sp: '0x7FFFEFFC', raSlot: '(bebas)', s0Slot: '(bebas)', state: 'freed', note: 'Epilog: naikkan sp +16 kembali ke 0x7FFFEFFC.' },
  { line: 'ret', sp: '0x7FFFEFFC', raSlot: '(bebas)', s0Slot: '(bebas)', state: 'freed', note: 'ret (jalr x0, 0(ra)) kembali ke pemanggil dengan sp utuh.' },
];

/**
 * Memasang stage S3 (Prolog & Epilog stack frame 16-byte) untuk M11.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Prolog(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Step Prolog/Epilog untuk melihat sp bergerak dan slot stack terisi lalu dipulihkan.'
  );

  let idx = -1;
  const spBadge = h('span', { class: 'reg' }, 'sp = 0x7FFFEFFC');
  const codeList = h('div', { class: 'm11-code-list' });
  const stackBox = h('div', { class: 'm11-stack-box' });

  function render() {
    const cur = idx >= 0 ? STEPS[idx] : { sp: '0x7FFFEFFC', raSlot: '(belum alokasi)', s0Slot: '(belum alokasi)', state: 'init', note: '' };
    spBadge.textContent = `sp = ${cur.sp}`;

    codeList.replaceChildren(
      ...STEPS.map((s, i) =>
        h('div', { class: `m11-code-row ${i === idx ? 'is-active' : ''}` }, s.line)
      )
    );

    const raCls = cur.state === 'ra' || cur.state === 'both' || cur.state === 'lw1' ? 'is-filled' : (cur.state === 'freed' || cur.state === 'lw2' ? 'is-freed' : '');
    const s0Cls = cur.state === 'both' ? 'is-filled' : (cur.state === 'lw1' || cur.state === 'lw2' || cur.state === 'freed' ? 'is-freed' : '');

    stackBox.replaceChildren(
      h('div', { class: `m11-slot ${raCls}` }, h('span', null, 'sp + 12'), h('span', null, cur.raSlot)),
      h('div', { class: `m11-slot ${s0Cls}` }, h('span', null, 'sp + 8'), h('span', null, cur.s0Slot)),
      h('div', { class: 'm11-slot is-freed' }, h('span', null, 'sp + 0..7'), h('span', null, 'Padding ABI (kelipatan 16)'))
    );
  }

  function step() {
    idx = (idx + 1) % STEPS.length;
    render();
    narrator.say(STEPS[idx].note, idx >= 4 ? 'ok' : 'info');
  }

  function reset() {
    idx = -1;
    render();
    narrator.say('Direset ke sp = 0x7FFFEFFC sebelum fungsi dipanggil.', 'info');
  }

  el.replaceChildren(
    h('div', { class: 'm11-controls' },
      spBadge,
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm11-prolog-step', onClick: step }, 'Step Prolog/Epilog'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: reset }, 'Reset')
    ),
    h('div', { class: 'm11-grid-2' },
      h('div', { class: 'm11-panel' }, h('strong', null, 'Kode Prolog & Epilog'), codeList),
      h('div', { class: 'm11-panel' }, h('strong', null, 'Isi Stack Frame (16 byte)'), stackBox)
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
