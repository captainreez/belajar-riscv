import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { toHex } from '../../core/bits.js';

const SRC_P02 = `.text
main:
    li t0, 1
    li t1, 10
    li a0, 0
loop:
    add a0, a0, t0
    addi t0, t0, 1
    ble t0, t1, loop
    li a7, 1
    ecall
    li a7, 10
    ecall`;

const PASS1_ROWS = [
  { line: 'main:', addr: '0x00400000', sym: 'main' },
  { line: 'li t0, 1', addr: '0x00400000', sym: null },
  { line: 'li t1, 10', addr: '0x00400004', sym: null },
  { line: 'li a0, 0', addr: '0x00400008', sym: null },
  { line: 'loop:', addr: '0x0040000C', sym: 'loop' },
  { line: 'add a0, a0, t0', addr: '0x0040000C', sym: null },
  { line: 'addi t0, t0, 1', addr: '0x00400010', sym: null },
  { line: 'ble t0, t1, loop', addr: '0x00400014', sym: null },
  { line: 'li a7, 1', addr: '0x00400018', sym: null },
  { line: 'ecall', addr: '0x0040001C', sym: null },
  { line: 'li a7, 10', addr: '0x00400020', sym: null },
  { line: 'ecall', addr: '0x00400024', sym: null },
];

/**
 * Memasang stage S2 (Assembler dua pass P02-sum) untuk M12.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2TwoPass(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Langkah Pass untuk menelusuri Pass 1 (mengisi tabel simbol) lalu Pass 2 (meng-encode instruksi).'
  );

  const prog = assemble(SRC_P02);
  let stepIdx = 0; // 0..PASS1_ROWS.length = Pass 1, PASS1_ROWS.length+1.. = Pass 2
  const totalPass1 = PASS1_ROWS.length;
  const totalSteps = totalPass1 + prog.text.length;

  const phaseEl = h('span', { class: 'reg' }, 'Pass 1 (0 / 12)');
  const locEl = h('span', { class: 'reg' }, 'Lokasi: 0x00400000');
  const symMainEl = h('span', null, '—');
  const symLoopEl = h('span', { 'data-testid': 'm12-sym-loop' }, '—');
  const codeBox = h('div', { style: 'display:flex; flex-direction:column; gap:4px;' });
  const pass2Note = h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, 'Pass 2 akan menampilkan word heks & perhitungan offset.');

  function render() {
    const inPass1 = stepIdx <= totalPass1;
    phaseEl.textContent = inPass1
      ? `Pass 1 (${stepIdx}/${totalPass1})`
      : `Pass 2 (${stepIdx - totalPass1}/${prog.text.length})`;

    const mainFound = stepIdx >= 1;
    const loopFound = stepIdx >= 5;
    symMainEl.textContent = mainFound ? '0x00400000' : '—';
    symLoopEl.textContent = loopFound ? '0x0040000C' : '—';

    if (inPass1) {
      const activeIdx = stepIdx - 1;
      locEl.textContent = `Lokasi: ${activeIdx >= 0 ? PASS1_ROWS[activeIdx].addr : '0x00400000'}`;
      codeBox.replaceChildren(
        ...PASS1_ROWS.map((r, i) =>
          h('div', { class: `m12-code-row ${i === activeIdx ? 'is-active' : ''}` },
            h('span', null, r.addr),
            h('span', null, r.line)
          )
        )
      );
      pass2Note.textContent = 'Pass 1 mencatat alamat tiap label tanpa meng-encode instruksi.';
    } else {
      const p2Idx = stepIdx - totalPass1 - 1;
      const item = prog.text[p2Idx];
      locEl.textContent = `Lokasi: ${toHex(item.addr, 8)}`;
      codeBox.replaceChildren(
        ...prog.text.map((t, i) =>
          h('div', { class: `m12-code-row ${i === p2Idx ? 'is-active' : ''}` },
            h('span', null, toHex(t.addr, 8)),
            h('span', null, i <= p2Idx ? toHex(t.word, 8) : '????????'),
            h('span', null, t.source.trim())
          )
        )
      );
      pass2Note.textContent = p2Idx === 5
        ? 'ble t0, t1, loop: offset = 0x0040000C − 0x00400014 = −8 byte.'
        : `Pass 2 meng-encode "${item.source.trim()}" menjadi ${toHex(item.word, 8)}.`;
    }
  }

  function step() {
    if (stepIdx < totalSteps) stepIdx += 1;
    else stepIdx = 0;
    render();
    if (stepIdx === 5) narrator.say('Label loop ditemukan di 0x0040000C dan disimpan ke tabel simbol!', 'ok');
    else if (stepIdx === totalPass1) narrator.say('Pass 1 selesai! Seluruh simbol diketahui. Langkah berikutnya masuk Pass 2.', 'ok');
    else if (stepIdx > totalPass1) narrator.say(pass2Note.textContent, 'info');
  }

  function finishPass1() {
    stepIdx = totalPass1;
    render();
    narrator.say('Pass 1 selesai: main = 0x00400000, loop = 0x0040000C.', 'ok');
  }

  el.replaceChildren(
    h('div', { class: 'm12-controls' },
      phaseEl,
      locEl,
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm12-pass-stepper', onClick: step }, 'Langkah Pass'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: finishPass1 }, 'Akhir Pass 1'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { stepIdx = 0; render(); } }, 'Reset')
    ),
    h('div', { class: 'm12-grid-2' },
      h('div', { class: 'm12-panel' }, h('strong', null, 'Sumber P02-sum'), codeBox),
      h('div', { class: 'm12-panel' },
        h('strong', null, 'Tabel Simbol'),
        h('div', { class: 'm12-code-row' }, h('strong', null, 'main:'), symMainEl),
        h('div', { class: 'm12-code-row' }, h('strong', null, 'loop:'), symLoopEl),
        h('strong', { style: 'margin-top:var(--sp-2);' }, 'Catatan Pass 2'),
        pass2Note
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
