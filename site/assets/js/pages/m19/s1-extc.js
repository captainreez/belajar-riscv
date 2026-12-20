import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const INSTRS = [
  { asm: 'li t0, 1', cOk: true, cAsm: 'c.li t0, 1' },
  { asm: 'li t1, 10', cOk: true, cAsm: 'c.li t1, 10' },
  { asm: 'li a0, 0', cOk: true, cAsm: 'c.li a0, 0' },
  { asm: 'add a0, a0, t0', cOk: true, cAsm: 'c.add a0, t0' },
  { asm: 'addi t0, t0, 1', cOk: true, cAsm: 'c.addi t0, 1' },
  { asm: 'ble t0, t1, loop', cOk: false, cAsm: 'ble t0, t1, loop' },
];

/**
 * Memasang stage S1 (Ekstensi C ilustrasi kompresi 4B -> 2B) untuk M19.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1ExtC(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Aktifkan toggle "Bayangkan dengan C" untuk melihat bagaimana ekstensi C memadatkan ukuran kode.'
  );

  let compressed = false;
  const btn = h('button', {
    type: 'button', class: 'btn btn--sm', 'aria-pressed': 'false',
    onClick: () => { compressed = !compressed; render(); },
  }, 'Bayangkan dengan C: OFF');
  const sizeBadge = h('span', { class: 'reg' }, '24 byte');
  const tape = h('div', { class: 'm19-tape' });

  function render() {
    btn.textContent = `Bayangkan dengan C: ${compressed ? 'ON' : 'OFF'}`;
    btn.setAttribute('aria-pressed', compressed ? 'true' : 'false');
    let totalBytes = 0;
    tape.replaceChildren(
      ...INSTRS.map((it) => {
        const isC = compressed && it.cOk;
        const sz = isC ? 2 : 4;
        totalBytes += sz;
        return h('div', { class: `m19-blk ${isC ? 'is-compressed' : ''}` },
          `${isC ? it.cAsm : it.asm} (${sz} B)`
        );
      })
    );
    sizeBadge.textContent = `${totalBytes} byte`;
    narrator.say(
      compressed
        ? `Dengan ekstensi C (contoh ilustratif): ukuran turun menjadi ${totalBytes} byte (bit [1:0] != 11 menandai instruksi 16-bit).`
        : 'Tanpa C: semua 6 instruksi berukuran tetap 4 byte = 24 byte.',
      compressed ? 'ok' : 'info'
    );
  }

  el.replaceChildren(
    h('div', { class: 'm19-controls' }, btn, sizeBadge),
    tape
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
