import { h, on } from './dom.js';

/**
 * Merender deretan kartu miskonsepsi yang dapat dibalik (Mitos <-> Fakta).
 * @param {HTMLElement} el - Kontainer target.
 * @param {Array<{ myth: string, fact: string }>} cards - Daftar kartu miskonsepsi.
 * @returns {{ destroy: () => void }} API cleanup.
 */
export function mountFlipcards(el, cards) {
  const list = Array.isArray(cards) ? cards : [];
  const offs = [];

  const grid = h('div', { class: 'flipcard-grid' },
    list.map((card) => {
      let flipped = false;
      const badge = h('span', { class: 'flipcard__badge' }, 'Mitos');
      const body = h('p', { class: 'flipcard__body' }, card.myth);
      const hint = h('span', { class: 'flipcard__hint' }, 'Klik atau tekan Enter untuk melihat fakta');

      const btn = h('button', {
        type: 'button',
        class: 'flipcard',
        'aria-pressed': 'false',
      }, badge, body, hint);

      offs.push(
        on(btn, 'click', () => {
          flipped = !flipped;
          btn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
          badge.textContent = flipped ? 'Fakta' : 'Mitos';
          body.textContent = flipped ? card.fact : card.myth;
          hint.textContent = flipped ? 'Klik untuk kembali ke mitos' : 'Klik atau tekan Enter untuk melihat fakta';
        })
      );

      return btn;
    })
  );

  el.replaceChildren(grid);

  return {
    destroy() {
      offs.forEach((off) => off());
      el.replaceChildren();
    },
  };
}
