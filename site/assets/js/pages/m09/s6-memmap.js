import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { toHex } from '../../core/bits.js';

const SEGMENTS = [
  { id: 'res', name: 'Reserved / Sistem', addr: '0x00000000', desc: 'Alamat rendah dicadangkan (NULL = 0 tidak boleh diakses).' },
  { id: 'text', name: '.text (Kode Program)', addr: '0x00400000', desc: 'Menyimpan instruksi mesin 32-bit; ditunjuk oleh PC.' },
  { id: 'gp', name: 'gp (Global Pointer)', addr: '0x10008000', desc: 'Titik tengah untuk akses cepat variabel global.' },
  { id: 'data', name: '.data (Data Statis)', addr: '0x10010000', desc: 'Variabel global seperti .word, .byte, .asciz.' },
  { id: 'heap', name: 'Heap (↑ tumbuh ke atas)', addr: '↑ di atas .data', desc: 'Memori dinamis yang tumbuh ke alamat lebih besar.' },
  { id: 'stack', name: 'Stack (↓ tumbuh ke bawah)', addr: 'sp = 0x7FFFEFFC', desc: 'Menyimpan frame fungsi & variabel lokal; sp turun saat push.' },
];

/**
 * Memasang stage S6 (Peta segmen memori RISC-V & simulasi push/pop sp) untuk M09 S6.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Memmap(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik tiap segmen memori atau uji tombol Push/Pop untuk melihat perubahan sp (stack pointer).'
  );

  let sp = 0x7FFFEFFC;
  let selected = 'stack';
  const spBadge = h('strong', { class: 'mono' }, toHex(sp, 8));
  const detailBox = h('div', { class: 'm09-panel' });

  const segBtns = SEGMENTS.map((s) =>
    h('button', {
      type: 'button',
      class: `m09-seg-bar ${s.id === selected ? 'is-selected' : ''}`,
      onClick: () => {
        selected = s.id;
        render();
        narrator.say(`${s.name} (${s.addr}): ${s.desc}`);
      },
    },
      h('span', null, s.name),
      h('span', null, s.id === 'stack' ? `sp = ${toHex(sp, 8)}` : s.addr)
    )
  );

  function render() {
    spBadge.textContent = toHex(sp, 8);
    segBtns.forEach((btn, idx) => {
      const s = SEGMENTS[idx];
      btn.classList.toggle('is-selected', s.id === selected);
      if (s.id === 'stack') btn.lastChild.textContent = `sp = ${toHex(sp, 8)}`;
    });
    const cur = SEGMENTS.find((s) => s.id === selected) || SEGMENTS[5];
    detailBox.replaceChildren(
      h('strong', { class: 'mono' }, `${cur.name} · ${cur.id === 'stack' ? toHex(sp, 8) : cur.addr}`),
      h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, cur.desc)
    );
  }

  el.replaceChildren(
    h('div', { class: 'm09-controls' },
      h('span', { class: 'reg' }, h('span', null, 'sp'), spBadge),
      h('button', {
        type: 'button', class: 'btn btn--sm',
        onClick: () => {
          sp = (sp - 16) >>> 0;
          selected = 'stack';
          render();
          narrator.say(`Push 4 word (addi sp, sp, -16): sp turun menjadi ${toHex(sp, 8)}.`, 'ok');
        },
      }, 'Push 4 word (sp − 16)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          sp = Math.min(0x7FFFEFFC, sp + 16) >>> 0;
          selected = 'stack';
          render();
          narrator.say(`Pop 4 word (addi sp, sp, 16): sp naik kembali ke ${toHex(sp, 8)}.`);
        },
      }, 'Pop 4 word (sp + 16)')
    ),
    h('div', { class: 'm09-two-col' },
      h('div', { class: 'm09-seg-stack' }, ...segBtns),
      detailBox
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
