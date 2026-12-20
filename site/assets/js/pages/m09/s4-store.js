import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountMemoryView } from '../../ui/memory-view.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';

/**
 * Memasang stage S4 (Store parsial sw, sh, sb dengan sorotan byte tertulis) untuk M09 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Store(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik sb, sh, atau sw untuk menulis sebagian atau seluruh t2 = 0xAABBCCDD ke alamat 0x10010000.'
  );

  const memHost = h('div');
  let memApi = null;

  function runStore(op) {
    const src = `.data\n.word 0x11223344\n.text\nli s0, 0x10010000\nli t2, 0xAABBCCDD\n${op} t2, 0(s0)`;
    const prog = assemble(src);
    const cpu = createCPU({ program: prog });
    for (let i = 0; i < 12; i++) {
      const r = cpu.step();
      if (r.status === 'end-of-text' || r.status === 'exit') break;
    }
    const hi = op === 'sb'
      ? [0x10010000]
      : op === 'sh'
        ? [0x10010000, 0x10010001]
        : [0x10010000, 0x10010001, 0x10010002, 0x10010003];
    if (!memApi) {
      memApi = mountMemoryView(memHost, { memory: cpu.memory, base: 0x10010000, rows: 2, testIdPrefix: 'm09-mem' });
    }
    memApi.update({ memory: cpu.memory }, hi);

    if (op === 'sb') narrator.say('sb hanya menulis byte terendah (DD) ke 0x10010000; tiga byte lainnya tetap.', 'ok');
    else if (op === 'sh') narrator.say('sh menulis 2 byte terendah (DD CC) ke 0x10010000..01 secara little-endian.', 'ok');
    else narrator.say('sw menulis seluruh 4 byte (DD CC BB AA) ke 0x10010000..03.', 'ok');
  }

  el.replaceChildren(
    h('div', { class: 'm09-controls' },
      h('span', { class: 'reg' }, 't2 = 0xAABBCCDD'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm09-store-sb', onClick: () => runStore('sb') }, 'sb t2, 0(s0)'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm09-store-sh', onClick: () => runStore('sh') }, 'sh t2, 0(s0)'),
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm09-store-sw', onClick: () => runStore('sw') }, 'sw t2, 0(s0)')
    ),
    memHost
  );

  // Tampilkan state awal sebelum ditulis
  const initProg = assemble(`.data\n.word 0x11223344\n.text\nnop`);
  const initCpu = createCPU({ program: initProg });
  memApi = mountMemoryView(memHost, { memory: initCpu.memory, base: 0x10010000, rows: 2, testIdPrefix: 'm09-mem' });

  return {
    destroy() {
      if (memApi) memApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
