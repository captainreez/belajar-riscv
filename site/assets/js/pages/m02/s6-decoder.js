import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { mountSegmented } from '../../ui/controls.js';
import { decoder } from '../../core/logic.js';
import { toBin } from '../../core/bits.js';

/**
 * Memasang stage S6 (Decoder 3→8 dan pemilih 32 register 5→32) untuk M02 S6.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Decoder(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Toggle bit masukan untuk menyalakan tepat satu keluaran (one-hot) pada decoder.'
  );

  let mode = '3to8';
  let val = 5;
  const segHost = h('div');
  const bitHost = h('div');
  const outHost = h('div', { class: 'm02-reg-grid' });
  let bitApi = null;

  function mountBits() {
    if (bitApi) bitApi.destroy();
    const w = mode === '3to8' ? 3 : 5;
    val = val & ((1 << w) - 1);
    bitApi = mountBitRow(bitHost, {
      width: w,
      value: val,
      editable: true,
      showIndex: true,
      groupBy: w,
      ariaLabel: `Input decoder ${w} bit`,
      onChange: (v) => {
        val = v;
        renderOut(true);
      },
    });
  }

  function renderOut(announce = false) {
    const w = mode === '3to8' ? 3 : 5;
    const oneHot = decoder(w, val);
    outHost.replaceChildren(
      ...oneHot.map((on, idx) =>
        h('span', { class: `reg ${on ? 'is-changed' : ''}` },
          h('span', null, mode === '3to8' ? `Y${idx}` : `x${idx}`),
          h('span', null, String(on))
        )
      )
    );
    if (announce) {
      narrator.say(
        mode === '3to8'
          ? `Input ${toBin(val, 3, 0)} = ${val} → output Y${val} menyala.`
          : `Input ${toBin(val, 5, 0)} = ${val} → register x${val} terpilih. Begitulah register file memilih x${val}.`
      );
    }
  }

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Mode ukuran decoder',
    value: '3to8',
    options: [
      { value: '3to8', label: 'Decoder 3 → 8' },
      { value: '5to32', label: 'Pilih Register (5 → 32)' },
    ],
    onChange: (m) => {
      mode = m;
      mountBits();
      renderOut(true);
    },
  });

  el.replaceChildren(
    h('div', { class: 'm02-controls' },
      segHost,
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          val = 5;
          bitApi?.set(5);
          renderOut(true);
        },
      }, 'Contoh: input 5 (101)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          mode = '3to8'; segApi.set('3to8'); val = 0; mountBits(); renderOut(false); narrator.clear();
        },
      }, 'Reset')
    ),
    bitHost,
    outHost
  );
  mountBits();
  renderOut(false);

  return {
    destroy() {
      bitApi?.destroy();
      segApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
