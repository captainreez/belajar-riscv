import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { amdahl } from '../../core/perf.js';

/**
 * Memasang stage S4 (Hukum Amdahl & batas asimtot) untuk M18.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Amdahl(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Atur fraksi f yang dipercepat dan faktor percepatan s untuk melihat batas Hukum Amdahl.'
  );

  const fIn = h('input', { type: 'range', min: '0', max: '99', value: '80', 'aria-label': 'Fraksi dipercepat (%)' });
  const sIn = h('input', { type: 'range', min: '1', max: '100', value: '4', 'aria-label': 'Faktor percepatan s' });
  const fVal = h('strong', null, '0,80');
  const sVal = h('strong', null, '4×');
  const resEl = h('span', { class: 'reg', 'data-testid': 'm18-amdahl' }, '2,5×');
  const limEl = h('span', { class: 'reg' }, 'Batas maks (s→∞): 5×');
  const barFill = h('div', { class: 'm18-bar-fill' });

  function render() {
    const f = Number(fIn.value) / 100;
    const s = Number(sIn.value);
    const sp = amdahl(f, s);
    const lim = f < 1 ? 1 / (1 - f) : 100;

    fVal.textContent = f.toFixed(2).replace('.', ',');
    sVal.textContent = `${s}×`;
    resEl.textContent = `${Number(sp.toFixed(2)).toString().replace('.', ',')}×`;
    limEl.textContent = `Batas maks (s→∞): ${Number(lim.toFixed(2)).toString().replace('.', ',')}×`;
    barFill.style.width = `${Math.min(100, Math.round((sp / lim) * 100))}%`;
    narrator.say(`f = ${fVal.textContent}, s = ${s}× → Speedup = ${resEl.textContent} (maksimum ${Number(lim.toFixed(2))}×).`, 'info');
  }

  fIn.addEventListener('input', render);
  sIn.addEventListener('input', render);

  el.replaceChildren(
    h('div', { class: 'm18-panel' },
      h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
        h('span', null, 'Fraksi f: ', fVal), fIn
      ),
      h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
        h('span', null, 'Percepatan s: ', sVal), sIn
      ),
      h('div', { class: 'm18-bar-track' }, barFill),
      h('div', { class: 'm18-controls', style: 'margin-bottom:0;' },
        h('span', null, 'Speedup: ', resEl),
        limEl
      )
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
