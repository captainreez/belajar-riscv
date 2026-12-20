import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { cpuTime } from '../../core/perf.js';

function fmtTime(sec) {
  if (sec >= 0.1) return `${Number(sec.toFixed(2)).toString().replace('.', ',')} s`;
  if (sec >= 1e-3) return `${Number((sec * 1e3).toFixed(2)).toString().replace('.', ',')} ms`;
  return `${Number((sec * 1e6).toFixed(2)).toString().replace('.', ',')} µs`;
}

/**
 * Memasang stage S1 (Persamaan besi performa: IC × CPI × T) untuk M18.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Iron(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Atur IC, CPI, dan frekuensi clock f untuk melihat waktu CPU.'
  );

  let icExp = 9; // 10^9
  let cpi = 1.5;
  let freqGhz = 2.0;

  const cpuEl = h('span', { class: 'reg', 'data-testid': 'm18-cputime' }, '0,75 s');
  const icVal = h('strong', null, '10^9');
  const cpiVal = h('strong', null, '1,5');
  const fVal = h('strong', null, '2 GHz');

  const icIn = h('input', { type: 'range', min: '6', max: '10', step: '1', value: '9', 'aria-label': 'Eksponen IC (10^x)' });
  const cpiIn = h('input', { type: 'range', min: '0.5', max: '5', step: '0.5', value: '1.5', 'aria-label': 'CPI rata-rata' });
  const fIn = h('input', { type: 'range', min: '0.5', max: '5', step: '0.5', value: '2', 'aria-label': 'Frekuensi clock GHz' });

  function render() {
    icExp = Number(icIn.value);
    cpi = Number(cpiIn.value);
    freqGhz = Number(fIn.value);
    icVal.textContent = `10^${icExp}`;
    cpiVal.textContent = String(cpi).replace('.', ',');
    fVal.textContent = `${String(freqGhz).replace('.', ',')} GHz`;

    const periodPs = 1000 / freqGhz; // 1 GHz = 1000 ps
    const totalPs = cpuTime({ ic: Math.pow(10, icExp), cpi, clockPeriodPs: periodPs });
    const sec = totalPs * 1e-12;
    cpuEl.textContent = fmtTime(sec);
    narrator.say(`CPU Time = 10^${icExp} × ${cpiVal.textContent} / ${fVal.textContent} = ${cpuEl.textContent}.`, 'ok');
  }

  icIn.addEventListener('input', render);
  cpiIn.addEventListener('input', render);
  fIn.addEventListener('input', render);

  el.replaceChildren(
    h('div', { class: 'm18-panel' },
      h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
        h('span', null, 'IC (jumlah instruksi): ', icVal), icIn
      ),
      h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
        h('span', null, 'CPI: ', cpiVal), cpiIn
      ),
      h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
        h('span', null, 'Frekuensi (f): ', fVal), fIn
      ),
      h('div', { class: 'm18-controls', style: 'margin-bottom:0;' },
        h('span', null, 'CPU Time: ', cpuEl),
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { icIn.value = '9'; cpiIn.value = '1.5'; fIn.value = '2'; render(); },
        }, 'Preset 10⁹ / 1,5 / 2 GHz')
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
