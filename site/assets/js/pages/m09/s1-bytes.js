import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountMemoryView } from '../../ui/memory-view.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';

const DATA_PROG = `.data
.word 42, -1, 0x12345678
.byte 0x80, 0x7F
.text
nop`;

/**
 * Memasang stage S1 (Memori byte-addressed & tampilan word little-endian) untuk M09 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Bytes(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah mode Byte vs Word untuk melihat bagaimana 4 byte menyusun satu word 32-bit secara little-endian.'
  );

  const prog = assemble(DATA_PROG);
  const cpu = createCPU({ program: prog });

  let mode = 'byte';
  const memHost = h('div');
  const memApi = mountMemoryView(memHost, {
    memory: cpu.memory,
    base: 0x10010000,
    rows: 4,
    mode,
    testIdPrefix: 'm09-s1-mem',
  });

  const btnByte = h('button', {
    type: 'button', class: 'btn btn--sm', 'aria-pressed': 'true',
    onClick: () => {
      mode = 'byte';
      btnByte.className = 'btn btn--sm'; btnByte.setAttribute('aria-pressed', 'true');
      btnWord.className = 'btn btn--ghost btn--sm'; btnWord.setAttribute('aria-pressed', 'false');
      memApi.update({ mode }, []);
      narrator.say('Mode Byte: setiap sel menyimpan 1 byte (8 bit) dengan alamat unik.');
    },
  }, 'Mode Byte');

  const btnWord = h('button', {
    type: 'button', class: 'btn btn--ghost btn--sm', 'aria-pressed': 'false',
    onClick: () => {
      mode = 'word';
      btnWord.className = 'btn btn--sm'; btnWord.setAttribute('aria-pressed', 'true');
      btnByte.className = 'btn btn--ghost btn--sm'; btnByte.setAttribute('aria-pressed', 'false');
      memApi.update({ mode }, [0x10010008, 0x10010009, 0x1001000A, 0x1001000B]);
      narrator.say('Word di 0x10010008 (0x12345678) tersusun dari byte 78 56 34 12 secara little-endian.');
    },
  }, 'Mode Word (LE)');

  el.replaceChildren(
    h('div', { class: 'm09-controls' }, btnByte, btnWord),
    memHost
  );

  return {
    destroy() {
      memApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
