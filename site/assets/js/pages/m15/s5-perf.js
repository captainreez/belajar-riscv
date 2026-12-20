import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { pipelineTiming } from '../../core/perf.js';

const DEFAULTS = [200, 100, 120, 200, 60];
const NAMES = ['IF', 'ID', 'EX', 'MEM', 'WB'];

/**
 * Memasang stage S5 (Latensi, throughput & tahap tidak seimbang dengan perf.js) untuk M15.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Perf(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Geser delay tahap atau overhead register untuk melihat T_single, T_pipe, dan speedup.'
  );

  const delays = [...DEFAULTS];
  let overhead = 20;
  let nInstr = 10;

  const outBox = h('div', { class: 'm15-controls', style: 'margin-bottom:0;' });
  const cpiEl = h('p', { style: 'margin:0; font-size:var(--fs-xs); color:var(--muted);' });

  function render() {
    const r = pipelineTiming(delays, overhead, nInstr);
    outBox.replaceChildren(
      h('span', { class: 'reg' }, `T_single = ${r.tSingle} ps`),
      h('span', { class: 'reg' }, `T_pipe = ${r.tPipe} ps`),
      h('span', { class: 'reg' }, `Total(${nInstr}) single = ${r.totalSingle} ps`),
      h('span', { class: 'reg' }, `Total(${nInstr}) pipe = ${r.totalPipe} ps`),
      h('span', { class: 'reg' }, `Speedup = ${r.speedup.toFixed(2)}×`),
      h('span', { class: 'reg' }, `CPI ideal = ${r.cpi.toFixed(2)}`)
    );
    cpiEl.textContent = `Untuk n = 100 instruksi: CPI mendekati ${pipelineTiming(delays, overhead, 100).cpi.toFixed(2)} (mendekati 1).`;
  }

  const sliders = NAMES.map((nm, idx) => {
    const valEl = h('strong', null, `${delays[idx]} ps`);
    const inp = h('input', {
      type: 'range', min: '40', max: '300', step: '10', value: String(delays[idx]),
      'aria-label': `Delay tahap ${nm}`,
    });
    inp.addEventListener('input', () => {
      delays[idx] = Number(inp.value);
      valEl.textContent = `${delays[idx]} ps`;
      render();
    });
    return h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
      h('span', null, `${nm}: `, valEl), inp
    );
  });

  const ovVal = h('strong', null, '20 ps');
  const ovInp = h('input', { type: 'range', min: '0', max: '50', step: '5', value: '20', 'aria-label': 'Overhead register pipeline' });
  ovInp.addEventListener('input', () => {
    overhead = Number(ovInp.value);
    ovVal.textContent = `${overhead} ps`;
    render();
  });

  el.replaceChildren(
    h('div', { class: 'm15-panel' },
      ...sliders,
      h('label', { style: 'display:flex; justify-content:space-between; gap:8px; font-size:var(--fs-xs);' },
        h('span', null, 'Overhead register: ', ovVal), ovInp
      ),
      outBox,
      cpiEl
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
