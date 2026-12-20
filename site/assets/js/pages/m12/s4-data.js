import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { toHex } from '../../core/bits.js';

const INIT_ITEMS = [
  '.byte 1, 2',
  '.word 0x11223344',
  '.asciz "Hai"',
  '.half 7',
  '.space 3',
];

/**
 * Memasang stage S4 (Direktif & tata letak .data dengan padding otomatis) untuk M12.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Data(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Geser urutan direktif ▲/▼ untuk melihat bagaimana assembler menambahkan byte padding untuk perataan .word dan .half.'
  );

  const items = [...INIT_ITEMS];
  const listHost = h('div', { style: 'display:flex; flex-direction:column; gap:4px;' });
  const gridHost = h('div', { class: 'm12-byte-grid' });

  function render() {
    listHost.replaceChildren(
      ...items.map((dir, i) =>
        h('div', { class: 'm12-code-row', style: 'justify-content:space-between;' },
          h('span', null, dir),
          h('span', { style: 'display:flex; gap:4px;' },
            h('button', {
              type: 'button', class: 'btn btn--ghost btn--sm', disabled: i === 0,
              'aria-label': `Naikkan ${dir}`,
              onClick: () => {
                [items[i - 1], items[i]] = [items[i], items[i - 1]];
                render();
              },
            }, '▲'),
            h('button', {
              type: 'button', class: 'btn btn--ghost btn--sm', disabled: i === items.length - 1,
              'aria-label': `Turunkan ${dir}`,
              onClick: () => {
                [items[i + 1], items[i]] = [items[i], items[i + 1]];
                render();
              },
            }, '▼')
          )
        )
      )
    );

    const src = `.data\n${items.join('\n')}\n.text\nnop`;
    const prog = assemble(src);
    const bytes = Array.from(prog.data || []);
    gridHost.replaceChildren(
      ...bytes.map((b, off) =>
        h('div', { class: `m12-byte-cell ${b === 0 ? 'is-pad' : ''}` },
          h('div', { style: 'font-size:10px; color:var(--muted);' }, `+${off}`),
          h('strong', null, (b & 0xFF).toString(16).toUpperCase().padStart(2, '0'))
        )
      )
    );

    narrator.say(
      `Total ${bytes.length} byte di segmen .data mulai ${toHex(prog.dataBase || 0x10010000, 8)}. Byte 00 arsir dapat berasal dari padding perataan.`,
      'info'
    );
  }

  el.replaceChildren(
    h('div', { class: 'm12-grid-2' },
      h('div', { class: 'm12-panel' }, h('strong', null, 'Urutan direktif .data'), listHost),
      h('div', { class: 'm12-panel' }, h('strong', null, 'Peta byte mulai 0x10010000'), gridHost)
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
