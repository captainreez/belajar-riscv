import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { simulatePipeline } from '../../core/pipeline.js';
import { mountPipelineGrid, snapshotAtCycle } from '../../ui/pipeline-grid.js';

const PL1_SRC = `.text
main:
    addi t0, zero, 1
    addi t1, zero, 2
    addi t2, zero, 3
    addi t3, zero, 4
    addi t4, zero, 5`;

/**
 * Memasang stage S3 (Diagram pipeline PL1 dengan snapshot 5 tahap sinkron) untuk M15.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Diagram(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik tombol siklus (1..9) atau klik header kolom pada tabel untuk melihat isi kelima tahap saat itu.'
  );

  const sim = simulatePipeline(PL1_SRC, { forwarding: true });
  let cycle = 1;

  const totalEl = h('span', { class: 'reg', 'data-testid': 'm15-total-cycles' }, String(sim.totalCycles));
  const cycBadge = h('span', { class: 'reg' }, 'Siklus 1');
  const snapEls = {
    IF: h('div', { class: 'm15-snap-card', 'data-testid': 'm15-snapshot-IF' }),
    ID: h('div', { class: 'm15-snap-card', 'data-testid': 'm15-snapshot-ID' }),
    EX: h('div', { class: 'm15-snap-card', 'data-testid': 'm15-snapshot-EX' }),
    MEM: h('div', { class: 'm15-snap-card', 'data-testid': 'm15-snapshot-MEM' }),
    WB: h('div', { class: 'm15-snap-card', 'data-testid': 'm15-snapshot-WB' }),
  };
  const gridHost = h('div');

  function updateSnap() {
    cycBadge.textContent = `Siklus ${cycle} / ${sim.totalCycles}`;
    const snap = snapshotAtCycle(sim.rows, cycle);
    for (const st of ['IF', 'ID', 'EX', 'MEM', 'WB']) {
      snapEls[st].replaceChildren(h('strong', null, st), h('div', null, snap[st]));
    }
    if (cycle === 5) {
      narrator.say('Siklus 5: pipeline penuh — 5 instruksi dikerjakan bersamaan, masing-masing di tahap berbeda!', 'ok');
    } else {
      narrator.say(`Siklus ${cycle}: WB=${snap.WB}, MEM=${snap.MEM}, EX=${snap.EX}, ID=${snap.ID}, IF=${snap.IF}.`, 'info');
    }
  }

  const gridApi = mountPipelineGrid(gridHost, {
    sim,
    activeCycle: cycle,
    testIdPrefix: 'm15',
    onCycleSelect: (c) => {
      cycle = c;
      updateSnap();
    },
  });

  const cycBtns = Array.from({ length: sim.totalCycles }, (_, i) => i + 1).map((c) =>
    h('button', {
      type: 'button',
      class: 'btn btn--ghost btn--sm',
      'data-testid': `m15-cycle-${c}`,
      onClick: () => {
        cycle = c;
        gridApi.update({ activeCycle: c });
        updateSnap();
      },
    }, `S${c}`)
  );

  el.replaceChildren(
    h('div', { class: 'm15-controls' },
      h('span', null, 'Total siklus: ', totalEl),
      cycBadge,
      ...cycBtns
    ),
    h('div', { class: 'm15-snap' }, snapEls.IF, snapEls.ID, snapEls.EX, snapEls.MEM, snapEls.WB),
    gridHost
  );

  updateSnap();

  return {
    destroy() {
      gridApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
