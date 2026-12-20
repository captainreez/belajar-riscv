import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountCodeEditor } from '../../ui/code-editor.js';
import { assemble } from '../../core/assembler.js';
import { decode, fieldsOf, formatAsm } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

const P01_SRC = `.data
msg: .asciz "Halo, RISC-V!"
.text
main:
    la a0, msg
    li a7, 4
    ecall
    li a7, 10
    ecall`;

const ERROR_SAMPLES = [
  { id: 'E01', label: 'E01: imm-range', src: '.text\nmain:\n    addi t0, t0, 5000' },
  { id: 'E02', label: 'E02: unknown-label', src: '.text\nmain:\n    j nowhere' },
  { id: 'E03', label: 'E03: unknown-reg', src: '.text\nmain:\n    add x99, x1, x2' },
  { id: 'E04', label: 'E04: unknown-op', src: '.text\nmain:\n    foobar t0, t1, t2' },
];

/**
 * Memasang stage S5 (Editor, Listing, dan Error Assembler) untuk M12.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Listing(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Rakit untuk melihat tabel listing, atau coba salah satu tombol program rusak (E01–E04).'
  );

  const editorHost = h('div');
  const editor = mountCodeEditor(editorHost, {
    value: P01_SRC,
    testId: 'm12-editor',
    ariaLabel: 'Editor kode assembly M12',
  });

  const listingHost = h('div', { style: 'display:flex; flex-direction:column; gap:4px;' });
  const fieldBox = h('div', { class: 'm12-controls', style: 'margin-bottom:0;' });
  const errPanel = h('div', { class: 'm12-panel', hidden: true });
  const errLineEl = h('span', { class: 'reg', 'data-testid': 'm12-error-line' }, '-');
  const errCodeEl = h('span', { class: 'reg', 'data-testid': 'm12-error-code' }, '-');
  const errMsgEl = h('p', { style: 'margin:0; font-size:var(--fs-xs);' });

  function showFields(word) {
    const dec = decode(word);
    if (!dec.ok) return;
    const fields = fieldsOf(word, dec.fmt);
    fieldBox.replaceChildren(
      ...fields.map((f) =>
        h('span', { class: 'reg' }, `${f.name}: ${f.value.toString(2).padStart(f.hi - f.lo + 1, '0')}`)
      )
    );
  }

  function runAssemble() {
    const res = assemble(editor.getValue());
    if (!res.ok) {
      const first = res.errors[0] || { line: 1, code: 'error', message: 'Gagal merakit' };
      editor.setErrors(res.errors);
      errPanel.hidden = false;
      errLineEl.textContent = String(first.line || 1);
      errCodeEl.textContent = String(first.code || 'syntax');
      errMsgEl.textContent = first.message || '';
      listingHost.replaceChildren();
      fieldBox.replaceChildren();
      narrator.say(`Error di baris ${first.line}: ${first.message}`, 'warn');
      return;
    }

    editor.setErrors([]);
    errPanel.hidden = true;
    listingHost.replaceChildren(
      ...res.text.map((t, idx) => {
        const dec = decode(t.word);
        const exp = dec.ok ? formatAsm(dec, true) : '';
        return h('button', {
          type: 'button',
          class: 'm12-code-row',
          onClick: () => showFields(t.word),
        },
          h('span', null, toHex(t.addr, 8)),
          h('span', { 'data-testid': `m12-listing-${idx}-hex` }, toHex(t.word, 8)),
          h('span', null, t.source.trim()),
          h('span', { style: 'color:var(--muted);' }, exp ? `→ ${exp}` : '')
        );
      })
    );
    if (res.text.length > 0) showFields(res.text[0].word);
    narrator.say(`Berhasil dirakit: ${res.text.length} instruksi di .text.`, 'ok');
  }

  el.replaceChildren(
    h('div', { class: 'm12-controls' },
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { editor.setValue(P01_SRC); runAssemble(); },
      }, 'Muat P01'),
      h('button', {
        type: 'button', class: 'btn btn--sm', 'data-testid': 'm12-assemble',
        onClick: runAssemble,
      }, 'Rakit'),
      ...ERROR_SAMPLES.map((s) =>
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          'data-testid': `m12-error-${s.id}`,
          onClick: () => { editor.setValue(s.src); runAssemble(); },
        }, s.label)
      )
    ),
    h('div', { class: 'm12-grid-2' },
      h('div', { class: 'm12-panel' }, h('strong', null, 'Kode Sumber'), editorHost),
      h('div', { class: 'm12-panel' },
        h('strong', null, 'Listing & Field Biner'),
        listingHost,
        fieldBox,
        errPanel
      )
    )
  );

  errPanel.append(
    h('strong', null, 'Error Assembler'),
    h('div', { class: 'm12-controls', style: 'margin-bottom:0;' },
      h('span', null, 'Baris: ', errLineEl),
      h('span', null, 'Kode: ', errCodeEl)
    ),
    errMsgEl
  );

  runAssemble();

  return {
    destroy() {
      editor.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
