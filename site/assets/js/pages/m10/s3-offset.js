import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { decode, fieldsOf } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S3 (offset PC-relative otomatis oleh assembler & encoding B-type) untuk M10.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Offset(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik "Sisipkan instruksi di dalam loop" untuk melihat assembler menghitung ulang offset branch secara otomatis.'
  );

  let inserted = false;
  const listHost = h('div', { class: 'm10-code-list' });
  const offsetBadge = h('span', { 'data-testid': 'm10-branch-offset' }, '-8');
  const encBox = h('div', { class: 'm10-panel' });
  const toggleBtn = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    'data-testid': 'm10-insert-instr',
    onClick: () => {
      inserted = !inserted;
      toggleBtn.textContent = inserted ? 'Hapus instruksi sisipan' : 'Sisipkan instruksi di dalam loop';
      render();
    },
  }, 'Sisipkan instruksi di dalam loop');

  function render() {
    const extra = inserted ? '\n    addi t2, t2, 1' : '';
    const src = `.text
loop:
    add a0, a0, t0${extra}
    addi t0, t0, 1
    ble t0, t1, loop`;
    const prog = assemble(src);
    const branchEntry = prog.text[prog.text.length - 1];
    const dec = decode(branchEntry.word);
    const offset = dec.imm | 0;
    const instrCount = Math.abs(offset) / 4;

    offsetBadge.textContent = String(offset);

    listHost.replaceChildren(
      ...prog.text.map((t, idx) => {
        const isBranch = idx === prog.text.length - 1;
        return h('div', { class: `m10-code-row ${isBranch ? 'is-active' : ''}` },
          h('span', null, `0x${toHex(t.addr, 8)}`),
          h('span', null, `0x${toHex(t.word, 8)}`),
          h('span', null, t.source.trim())
        );
      })
    );

    const fields = fieldsOf(branchEntry.word, 'B');
    encBox.replaceChildren(
      h('strong', null, 'Encoding instruksi branch (tipe B):'),
      h('div', { class: 'm10-controls', style: 'margin-bottom: 0;' },
        ...fields.map((f) =>
          h('span', { class: 'reg' }, `${f.name}: ${f.value.toString(2).padStart(f.hi - f.lo + 1, '0')}`)
        )
      ),
      h('p', { style: 'margin:0; font-size: var(--fs-xs);' },
        `Offset = ${offset} byte (${instrCount} instruksi ke atas) · Jangkauan branch ±4 KiB, jal ±1 MiB.`
      )
    );

    narrator.say(
      `Label loop berada ${instrCount} instruksi di atas branch → offset = ${offset} byte. Assembler menghitungnya otomatis!`,
      'ok'
    );
  }

  el.replaceChildren(
    h('div', { class: 'm10-controls' },
      toggleBtn,
      h('span', { class: 'reg' }, 'Offset branch: ', offsetBadge, ' byte')
    ),
    listHost,
    encBox
  );

  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
