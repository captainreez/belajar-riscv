import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { toBin, toHex } from '../../core/bits.js';

const CHARS = [
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  ...'abcdefghijklmnopqrstuvwxyz',
  ...'0123456789',
  ' ', '!', '?', '.', ',', '-',
];

/**
 * Memasang stage S7 (grid karakter ASCII dan string null-terminated).
 * @param {HTMLElement} el - Kontainer stage S7.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS7Ascii(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    "Klik karakter pada papan untuk melihat kode ASCII dan menambahkannya ke string (.asciz)."
  );

  let text = 'Hi!';
  let selectedChar = 'A';

  const gridHost = h('div', { class: 'm01-ascii-grid' });
  const detailHost = h('div', { class: 'm01-panel', style: { marginTop: 'var(--sp-3)' } });
  const stringHost = h('div', { class: 'm01-panel', style: { marginTop: 'var(--sp-3)' } });

  function render() {
    const code = selectedChar.charCodeAt(0);
    detailHost.replaceChildren(
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } },
        `Karakter terpilih: '${selectedChar === ' ' ? 'spasi' : selectedChar}' · Desimal: ${code} · Heks: ${toHex(code, 2)} · Biner: ${toBin(code, 8, 4)}`
      )
    );

    const bytes = [];
    for (let i = 0; i < text.length; i++) {
      bytes.push({ ch: text[i], hex: toHex(text.charCodeAt(i), 2) });
    }
    bytes.push({ ch: '\\0', hex: '0x00', nul: true });

    stringHost.replaceChildren(
      h('div', { style: { fontSize: 'var(--fs-sm)', fontWeight: 700, marginBottom: 'var(--sp-2)' } },
        `String "${text}" (panjang ${text.length}, + 1 byte null terminator)`
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '4px' } },
        bytes.map((b) =>
          h('span', { class: `reg ${b.nul ? 'is-changed' : ''}` },
            h('span', null, b.ch === ' ' ? '␣' : b.ch),
            h('span', null, b.hex)
          )
        )
      )
    );

    gridHost.replaceChildren(
      ...CHARS.map((ch) =>
        h('button', {
          type: 'button',
          class: `m01-ascii-key ${ch === selectedChar ? 'is-active' : ''}`,
          'aria-label': `Karakter ${ch === ' ' ? 'spasi' : ch}, kode ${ch.charCodeAt(0)}`,
          onClick: () => {
            selectedChar = ch;
            const atLimit = text.length >= 12;
            if (!atLimit) text += ch;
            render();
            const c = ch.charCodeAt(0);
            if (atLimit) {
              narrator.say(`Batas 12 karakter tercapai. '${ch}' = ${c} (${toHex(c, 2)}).`, 'warn');
            } else if (ch >= 'A' && ch <= 'Z') {
              narrator.say(`'${ch}' = ${c} (${toHex(c, 2)}). Huruf kecilnya '${ch.toLowerCase()}' = ${c + 32} (selisih 32 = 1 bit!).`);
            } else {
              narrator.say(`'${ch === ' ' ? 'spasi' : ch}' = ${c} = ${toHex(c, 2)}.`);
            }
          },
        }, ch === ' ' ? '␣' : ch)
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm01-controls' },
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          text = text.slice(0, -1);
          render();
          narrator.say(text ? `Satu huruf dihapus. String sekarang "${text}".` : 'String kosong (hanya menyisakan null terminator 0x00).');
        },
      }, 'Hapus 1 huruf'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => { text = 'Hi!'; selectedChar = 'H'; render(); narrator.say('Contoh "Hi!" menjadi byte 0x48 0x69 0x21 lalu 0x00 di akhir.'); },
      }, 'Contoh: Hi!'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => { text = 'Hi!'; selectedChar = 'A'; render(); narrator.clear(); },
      }, 'Reset')
    ),
    gridHost,
    detailHost,
    stringHost
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
