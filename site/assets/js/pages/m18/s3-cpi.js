import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const CLASSES = [
  { name: 'ALU', pct: 50, cpi: 1.0 },
  { name: 'Load', pct: 20, cpi: 2.0 },
  { name: 'Store', pct: 10, cpi: 1.0 },
  { name: 'Branch', pct: 20, cpi: 1.5 },
];

/**
 * Memasang stage S3 (CPI rata-rata dari campuran kelas instruksi) untuk M18.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Cpi(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah CPI tiap kelas instruksi atau pilih skenario beban kerja untuk melihat CPI rata-rata.'
  );

  const items = CLASSES.map((c) => ({ ...c }));
  const avgEl = h('span', { class: 'reg', 'data-testid': 'm18-avg-cpi' }, '1,3');
  const rowsHost = h('div', { style: 'display:flex; flex-direction:column; gap:6px;' });

  function render() {
    const totalPct = items.reduce((a, b) => a + b.pct, 0) || 1;
    const avg = items.reduce((a, b) => a + (b.pct / totalPct) * b.cpi, 0);
    avgEl.textContent = String(Number(avg.toFixed(2))).replace('.', ',');

    rowsHost.replaceChildren(
      ...items.map((it, i) =>
        h('div', { class: 'm18-controls', style: 'margin-bottom:0; justify-content:space-between;' },
          h('span', { style: 'min-width:90px; font-size:var(--fs-xs);' }, `${it.name} (${it.pct}%)`),
          h('label', { style: 'font-size:var(--fs-xs);' }, 'CPI: ',
            h('input', {
              type: 'number', min: '1', max: '10', step: '0.5', value: String(it.cpi),
              class: 'num-in__field', style: 'width:72px;',
              'aria-label': `CPI kelas ${it.name}`,
              onInput: (e) => {
                items[i].cpi = Math.max(0.5, Number(e.target.value || 1));
                const t = items.reduce((a, b) => a + b.pct, 0) || 1;
                const v = items.reduce((a, b) => a + (b.pct / t) * b.cpi, 0);
                avgEl.textContent = String(Number(v.toFixed(2))).replace('.', ',');
              },
            })
          )
        )
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm18-panel' },
      rowsHost,
      h('div', { class: 'm18-controls', style: 'margin-bottom:0;' },
        h('span', null, 'CPI rata-rata: ', avgEl),
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => {
            items.forEach((it, i) => { it.pct = CLASSES[i].pct; it.cpi = CLASSES[i].cpi; });
            render();
            narrator.say('Default: 0,5×1 + 0,2×2 + 0,1×1 + 0,2×1,5 = 1,3.', 'ok');
          },
        }, 'Reset Default (1,3)')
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
