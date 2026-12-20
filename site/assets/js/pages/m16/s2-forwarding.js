import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { simulatePipeline } from '../../core/pipeline.js';
import { mountPipelineGrid } from '../../ui/pipeline-grid.js';

const PL2_SRC = `.text
main:
    addi t0, zero, 5
    add t1, t0, t0
    sub t2, t1, t0
    and t3, t2, t1
    or t4, t3, t2`;

const PL3_SRC = `.data
d: .word 10, 20, 0
.text
main:
    la s0, d
    lw t0, 0(s0)
    add t1, t0, t0
    lw t2, 4(s0)
    addi t3, t2, 1
    sw t3, 8(s0)`;

/**
 * Memasang stage S2 (Stall tanpa forwarding vs Forwarding ON & Load-Use PL3) untuk M16.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Forwarding(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah toggle Forwarding ON/OFF atau pilih PL2 (rantai RAW) vs PL3 (load-use).'
  );

  let progKey = 'pl2';
  let forwarding = true;

  const fwdBtn = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    'data-testid': 'm16-fwd-toggle',
    'aria-pressed': 'true',
    onClick: () => {
      forwarding = !forwarding;
      render();
    },
  }, 'Forwarding: ON');

  const pl2Btn = h('button', {
    type: 'button', class: 'btn btn--sm', 'data-testid': 'm16-prog-pl2',
    onClick: () => { progKey = 'pl2'; render(); },
  }, 'PL2 · Rantai RAW');
  const pl3Btn = h('button', {
    type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm16-prog-pl3',
    onClick: () => { progKey = 'pl3'; render(); },
  }, 'PL3 · Load-Use');

  const cyclesEl = h('span', { class: 'reg', 'data-testid': 'm16-total-cycles' }, '9');
  const stallEl = h('span', { class: 'reg', 'data-testid': 'm16-stall-count' }, '0');
  const gridHost = h('div');
  let gridApi = null;

  function render() {
    const src = progKey === 'pl2' ? PL2_SRC : PL3_SRC;
    const sim = simulatePipeline(src, { forwarding });

    fwdBtn.textContent = `Forwarding: ${forwarding ? 'ON' : 'OFF'}`;
    fwdBtn.setAttribute('aria-pressed', forwarding ? 'true' : 'false');
    fwdBtn.className = `btn btn--sm ${forwarding ? '' : 'btn--ghost'}`;
    pl2Btn.className = `btn btn--sm ${progKey === 'pl2' ? '' : 'btn--ghost'}`;
    pl3Btn.className = `btn btn--sm ${progKey === 'pl3' ? '' : 'btn--ghost'}`;

    cyclesEl.textContent = String(sim.totalCycles);
    stallEl.textContent = String(sim.stallCycles);

    if (!gridApi) {
      gridApi = mountPipelineGrid(gridHost, { sim, activeCycle: 1, testIdPrefix: 'm16-s2' });
    } else {
      gridApi.update({ sim });
    }

    if (progKey === 'pl2') {
      narrator.say(
        forwarding
          ? 'PL2 dengan Forwarding ON: hasil EX langsung diteruskan ke EX berikutnya → 9 siklus, 0 stall.'
          : 'PL2 tanpa Forwarding: consumer menunggu producer menulis di WB → 17 siklus, 8 stall.',
        forwarding ? 'ok' : 'warn'
      );
    } else {
      narrator.say(
        forwarding
          ? 'PL3 Load-Use dengan Forwarding ON: data lw baru siap di akhir MEM, sehingga tetap butuh 1 stall per lw (total 2 stall, 13 siklus).'
          : 'PL3 tanpa Forwarding: 21 siklus dengan 10 stall.',
        'info'
      );
    }
  }

  el.replaceChildren(
    h('div', { class: 'm16-controls' },
      pl2Btn, pl3Btn, fwdBtn,
      h('span', null, 'Total siklus: ', cyclesEl),
      h('span', null, 'Stall: ', stallEl)
    ),
    gridHost
  );

  render();

  return {
    destroy() {
      if (gridApi) gridApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
