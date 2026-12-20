import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { amat } from '../../core/cache.js';

/**
 * Memasang stage S5 (3C Miss & Kalkulator AMAT) untuk M17.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Amat(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Atur Hit Time, Miss Rate, dan Miss Penalty untuk menghitung AMAT.'
  );

  let hitTime = 1;
  let missRatePct = 5;
  let penalty = 100;

  const resEl = h('span', { class: 'reg', 'data-testid': 'm17-amat-res' }, 'AMAT = 6,00 siklus');

  function render() {
    const val = amat(hitTime, missRatePct / 100, penalty);
    resEl.textContent = `AMAT = ${val.toFixed(2).replace('.', ',')} siklus`;
  }

  function slider(label, min, max, init, unit, onChange) {
    const valEl = h('strong', null, `${init}${unit}`);
    const inp = h('input', { type: 'range', min: String(min), max: String(max), value: String(init), 'aria-label': label });
    inp.addEventListener('input', () => {
      const v = Number(inp.value);
      valEl.textContent = `${v}${unit}`;
      onChange(v);
      render();
    });
    return h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
      h('span', null, `${label}: `, valEl), inp
    );
  }

  el.replaceChildren(
    h('div', { class: 'm17-panel' },
      h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, '3C Miss: Compulsory (pertama kali) · Capacity (cache terlalu kecil) · Conflict (bentrok set).'),
      slider('Hit Time', 1, 5, hitTime, ' siklus', (v) => { hitTime = v; }),
      slider('Miss Rate', 0, 50, missRatePct, '%', (v) => { missRatePct = v; }),
      slider('Miss Penalty', 10, 300, penalty, ' siklus', (v) => { penalty = v; }),
      resEl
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
