import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

/**
 * Memasang stage S2 (Heatmap lokalitas spasial, temporal, dan acak) untuk M17.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Locality(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih pola akses Spasial, Temporal, atau Acak untuk melihat sel memori mana yang menyala.'
  );

  const cells = Array.from({ length: 32 }, (_, i) =>
    h('div', { class: 'm17-cell' }, `0x${(i * 4).toString(16).toUpperCase().padStart(2, '0')}`)
  );

  function showPattern(kind) {
    cells.forEach((c) => c.classList.remove('is-hot'));
    if (kind === 'spatial') {
      for (let i = 0; i < 8; i++) cells[i].classList.add('is-hot');
      narrator.say('Lokalitas spasial: akses arr[0..7] berurutan berada dalam blok cache berdekatan.', 'ok');
    } else if (kind === 'temporal') {
      cells[0].classList.add('is-hot');
      cells[1].classList.add('is-hot');
      narrator.say('Lokalitas temporal: variabel sum (0x00) diakses berulang kali dalam loop.', 'ok');
    } else {
      [2, 9, 14, 21, 27, 30].forEach((idx) => cells[idx].classList.add('is-hot'));
      narrator.say('Akses acak menyebar tanpa pola sehingga jarang mendapat manfaat lokalitas.', 'warn');
    }
  }

  el.replaceChildren(
    h('div', { class: 'm17-controls' },
      h('button', { type: 'button', class: 'btn btn--sm', onClick: () => showPattern('spatial') }, 'Pola Spasial (Array)'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => showPattern('temporal') }, 'Pola Temporal (sum)'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => showPattern('random') }, 'Pola Acak')
    ),
    h('div', { class: 'm17-heat' }, ...cells)
  );
  showPattern('spatial');

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
