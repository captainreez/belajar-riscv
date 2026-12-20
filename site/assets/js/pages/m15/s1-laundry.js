import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const TASKS = ['Cuci', 'Kering', 'Lipat', 'Simpan'];

function fmtJam(hrs) {
  return `${String(hrs).replace('.', ',')} jam`;
}

/**
 * Memasang stage S1 (Analogi laundry berurutan vs pipeline) untuk M15.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Laundry(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah jumlah keranjang atau ganti mode Berurutan vs Pipeline untuk membandingkan total waktunya.'
  );

  let mode = 'pipeline';
  let n = 4;
  const nInput = h('input', {
    type: 'range', min: '1', max: '8', value: '4',
    'aria-label': 'Jumlah keranjang cucian',
    'data-testid': 'm15-laundry-n',
  });
  const nLabel = h('strong', null, '4');
  const totalEl = h('span', { class: 'reg', 'data-testid': 'm15-laundry-total' }, '3,5 jam');
  const gridHost = h('div', { class: 'pl-wrap', tabindex: '0', role: 'region', 'aria-label': 'Jadwal laundry' });
  const seqBtn = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { mode = 'seq'; render(); } }, 'Berurutan');
  const pipeBtn = h('button', { type: 'button', class: 'btn btn--sm', onClick: () => { mode = 'pipeline'; render(); } }, 'Pipeline');

  function render() {
    n = Number(nInput.value);
    nLabel.textContent = String(n);
    const totalHrs = mode === 'seq' ? 2 * n : (n + 3) * 0.5;
    totalEl.textContent = fmtJam(totalHrs);

    seqBtn.className = `btn btn--sm ${mode === 'seq' ? '' : 'btn--ghost'}`;
    pipeBtn.className = `btn btn--sm ${mode === 'pipeline' ? '' : 'btn--ghost'}`;

    const totalSlots = mode === 'seq' ? n * 4 : n + 3;
    const rows = Array.from({ length: n }, (_, k) => {
      const start = mode === 'seq' ? k * 4 : k;
      return h('tr', null,
        h('th', { class: 'pl-asm-col', scope: 'row' }, `Keranjang ${String.fromCharCode(65 + k)}`),
        ...Array.from({ length: totalSlots }, (_, s) => {
          const idx = s - start;
          const lbl = idx >= 0 && idx < 4 ? TASKS[idx] : '';
          return h('td', { class: lbl ? 'pl-cell--ex' : '' }, lbl);
        })
      );
    });

    gridHost.replaceChildren(
      h('table', { class: 'pl-table' },
        h('thead', null, h('tr', null,
          h('th', null, 'Keranjang'),
          ...Array.from({ length: totalSlots }, (_, s) => h('th', null, `${(s + 1) * 30}m`))
        )),
        h('tbody', null, ...rows)
      )
    );

    narrator.say(
      mode === 'pipeline'
        ? `Pipeline (${n} keranjang): selesai dalam ${fmtJam(totalHrs)}. Satu keranjang tetap 2 jam (latensi), tapi selesai tiap 30 menit (throughput).`
        : `Berurutan (${n} keranjang): total ${fmtJam(totalHrs)} karena mesin lain menganggur menunggu satu keranjang selesai.`,
      mode === 'pipeline' ? 'ok' : 'info'
    );
  }

  nInput.addEventListener('input', render);

  el.replaceChildren(
    h('div', { class: 'm15-controls' },
      seqBtn, pipeBtn,
      h('label', null, 'Keranjang: ', nLabel, ' ', nInput),
      h('span', null, 'Total waktu: ', totalEl)
    ),
    gridHost
  );

  render();

  return {
    destroy() {
      nInput.removeEventListener('input', render);
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
