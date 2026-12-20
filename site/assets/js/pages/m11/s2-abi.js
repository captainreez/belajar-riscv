import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

/**
 * Memasang stage S2 (Konvensi pemanggilan: slot argumen a0-a2 & aturan t*, s*, sp) untuk M11.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Abi(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Atur argumen a0, a1, a2 lalu panggil jumlah3(a0, a1, a2) untuk melihat nilai kembali di a0.'
  );

  const args = [4, 6, 10];
  const valEls = args.map((v) => h('span', { class: 'reg' }, String(v)));
  const resEl = h('span', { class: 'reg', 'data-testid': 'm11-abi-res' }, 'a0 (hasil) = 20');

  function update() {
    args.forEach((v, i) => {
      valEls[i].textContent = String(v);
    });
    const sum = args[0] + args[1] + args[2];
    resEl.textContent = `a0 (hasil) = ${sum}`;
    narrator.say(`jumlah3(${args[0]}, ${args[1]}, ${args[2]}) mengembalikan ${sum} di register a0.`, 'ok');
  }

  const slotRows = args.map((_, i) =>
    h('div', { class: 'm11-controls', style: 'margin-bottom: 4px;' },
      h('span', { style: 'min-width: 36px;' }, `a${i}:`),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        'aria-label': `Kurangi a${i}`,
        onClick: () => { args[i] -= 1; update(); },
      }, '−'),
      valEls[i],
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        'aria-label': `Tambah a${i}`,
        onClick: () => { args[i] += 1; update(); },
      }, '+')
    )
  );

  el.replaceChildren(
    h('div', { class: 'm11-grid-2' },
      h('div', { class: 'm11-panel' },
        h('strong', null, 'Argumen masuk & hasil keluar'),
        ...slotRows,
        h('div', { style: 'margin-top: var(--sp-2);' }, resEl)
      ),
      h('div', { class: 'm11-panel' },
        h('strong', null, 'Kontrak tanggung jawab register'),
        h('div', { class: 'm11-slot' }, h('code', null, 'a0–a7'), h('span', null, 'Argumen (a0–a1 hasil)')),
        h('div', { class: 'm11-slot' }, h('code', null, 't0–t6'), h('span', null, 'Boleh dirusak fungsi (caller-saved)')),
        h('div', { class: 'm11-slot is-filled' }, h('code', null, 's0–s11'), h('span', null, 'Harus dipulihkan (callee-saved)')),
        h('div', { class: 'm11-slot is-filled' }, h('code', null, 'sp'), h('span', null, 'Harus kembali sama'))
      )
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
