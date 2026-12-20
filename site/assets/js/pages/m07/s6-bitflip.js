import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { FIELD_LAYOUT } from '../../core/isa.js';
import { decode, formatAsm } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

const BASE_WORD = 0x002081B3; // add x3, x1, x2

/**
 * Memasang stage S6 (Membalik satu bit mengubah instruksi sepenuhnya, dihitung via decode) untuk M07 S6.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Bitflip(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Balik satu bit pada instruksi add x3, x1, x2 untuk melihat perubahan makna instruksi secara langsung.'
  );

  let word = BASE_WORD;
  const bitHost = h('div');
  const asmBadge = h('strong', { class: 'mono', 'data-testid': 'm07-flip-asm' }, 'add x3, x1, x2');
  const hexBadge = h('strong', { class: 'mono' }, toHex(BASE_WORD, 8));
  const diffNote = h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } });

  const bitApi = mountBitRow(bitHost, {
    width: 32,
    value: word,
    editable: false,
    showIndex: true,
    groupBy: 4,
    fields: FIELD_LAYOUT.R,
    ariaLabel: 'Bit instruksi pembalikan bit',
  });

  function applyWord(nextWord, note) {
    word = nextWord >>> 0;
    bitApi.set(word);
    const dec = decode(word);
    const asm = dec.ok ? formatAsm(dec, false) : `invalid (${dec.error})`;
    asmBadge.textContent = asm;
    hexBadge.textContent = toHex(word, 8);
    diffNote.textContent = note;
    narrator.say(`${toHex(word, 8)} → ${asm}. ${note}`);
  }

  el.replaceChildren(
    h('div', { class: 'm07-controls' },
      h('button', {
        type: 'button', class: 'btn btn--sm', 'data-testid': 'm07-flip-30',
        onClick: () => applyWord(BASE_WORD ^ (1 << 30), 'Bit 30 dibalik (funct7: 0 → 0x20): add berubah menjadi sub!'),
      }, 'Balik bit 30'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm07-flip-12',
        onClick: () => applyWord(BASE_WORD ^ (1 << 12), 'Bit 12 dibalik (funct3: 0 → 1): add berubah menjadi sll!'),
      }, 'Balik bit 12'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm07-flip-5',
        onClick: () => applyWord(BASE_WORD ^ (1 << 5), 'Bit 5 dibalik (opcode: 0x33 → 0x13): rs2 kini dibaca sebagai immediate 2!'),
      }, 'Balik bit 5'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => applyWord(BASE_WORD, 'Kembali ke add x3, x1, x2 (0x002081B3).'),
      }, 'Reset')
    ),
    bitHost,
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', marginTop: 'var(--sp-2)' } },
      h('span', { class: 'reg' }, h('span', null, 'Heks'), hexBadge),
      h('span', { class: 'reg' }, h('span', null, 'Asm'), asmBadge)
    ),
    diffNote
  );
  applyWord(BASE_WORD, 'Keadaan awal: add x3, x1, x2.');

  return {
    destroy() {
      bitApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
