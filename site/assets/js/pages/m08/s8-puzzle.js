import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { toHex, toS32 } from '../../core/bits.js';

const TILES = [
  { id: 'add', line: 'add t0, a0, a1' },
  { id: 'slli2', line: 'slli t0, t0, 2' },
  { id: 'mul4', line: 'mul t0, t0, 4' },
  { id: 'slli4', line: 'slli t0, t0, 4' },
  { id: 'sub', line: 'sub t0, a0, a1' },
];

/**
 * Memasang stage S8 (Latihan rakit program `(a + b) * 4 - c` dengan ubin klik) untuk M08 S8.
 * @param {HTMLElement} el - Kontainer stage S8.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS8Puzzle(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih ubin untuk mengisi [slot 1] dan [slot 2] agar a0 menghasilkan (5 + 7) × 4 − 6 = 42 (0x0000002A).'
  );

  let activeSlot = 0;
  const slots = ['', ''];

  const slot1Btn = h('button', { type: 'button', class: 'btn btn--sm', onClick: () => { activeSlot = 0; render(); } }, '[slot 1: kosong]');
  const slot2Btn = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { activeSlot = 1; render(); } }, '[slot 2: kosong]');
  const a0Out = h('strong', { class: 'mono', 'data-testid': 'm08-reg-a0' }, '0x00000000');
  const errBox = h('div', { class: 'm08-error', hidden: true });

  function render() {
    slot1Btn.className = `btn btn--sm ${activeSlot === 0 ? '' : 'btn--ghost'}`;
    slot2Btn.className = `btn btn--sm ${activeSlot === 1 ? '' : 'btn--ghost'}`;
    slot1Btn.textContent = `Slot 1: ${slots[0] || '(kosong)'}`;
    slot2Btn.textContent = `Slot 2: ${slots[1] || '(kosong)'}`;
  }

  el.replaceChildren(
    h('div', { class: 'm08-panel', style: { marginBottom: 'var(--sp-3)' } },
      h('pre', { class: 'mono', style: { margin: 0, fontSize: 'var(--fs-xs)' } },
        'li a0, 5   # a = 5\nli a1, 7   # b = 7\nli a2, 6   # c = 6\n[slot 1]   # hitung (a + b)\n[slot 2]   # kalikan 4\nsub a0, t0, a2'
      ),
      h('div', { class: 'm08-controls', style: { marginBottom: 0 } }, slot1Btn, slot2Btn)
    ),
    h('div', { class: 'm08-controls', role: 'group', 'aria-label': 'Pilih ubin instruksi' },
      ...TILES.map((t) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          'data-testid': `m08-tile-${t.id}`,
          onClick: () => {
            if (t.id === 'mul4') {
              errBox.hidden = false;
              errBox.textContent = 'mul t0, t0, 4 tidak valid: instruksi mul format R hanya menerima register, bukan immediate 4!';
              narrator.say(errBox.textContent, 'warn');
              return;
            }
            errBox.hidden = true;
            slots[activeSlot] = t.line;
            if (activeSlot === 0 && !slots[1]) activeSlot = 1;
            render();
            narrator.say(`Slot ${activeSlot === 0 ? 1 : 2} diisi: ${t.line}.`);
          },
        }, t.line)
      )
    ),
    errBox,
    h('div', { class: 'm08-controls' },
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        'data-testid': 'm08-assemble-run',
        onClick: () => {
          if (!slots[0] || !slots[1]) {
            errBox.hidden = false;
            errBox.textContent = 'Isi kedua slot instruksi terlebih dahulu.';
            return;
          }
          const src = `li a0, 5\nli a1, 7\nli a2, 6\n${slots[0]}\n${slots[1]}\nsub a0, t0, a2`;
          const prog = assemble(src);
          if (!prog.ok) {
            errBox.hidden = false;
            errBox.textContent = prog.errors?.[0]?.message || 'Gagal assemble.';
            return;
          }
          errBox.hidden = true;
          const cpu = createCPU({ program: prog });
          for (let i = 0; i < 20; i++) {
            const r = cpu.step();
            if (r.status === 'end-of-text' || r.status === 'exit') break;
          }
          const val = cpu.state.regs[10] >>> 0;
          a0Out.textContent = toHex(val, 8);
          if (val === 42) {
            narrator.say('Tepat! (5 + 7) × 4 − 6 = 42 (0x0000002A). Program dirakit dan dijalankan sempurna!', 'ok');
          } else {
            narrator.say(`Hasil a0 = ${toS32(val)} (${toHex(val, 8)}), belum 42. Periksa urutan atau shift-nya.`, 'warn');
          }
        },
      }, 'Rakit & Jalankan'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { slots[0] = ''; slots[1] = ''; activeSlot = 0; a0Out.textContent = '0x00000000'; errBox.hidden = true; render(); },
      }, 'Reset'),
      h('span', { class: 'reg' }, h('span', null, 'a0'), a0Out)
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
