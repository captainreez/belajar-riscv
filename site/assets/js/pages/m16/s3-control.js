import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { simulatePipeline } from '../../core/pipeline.js';
import { mountPipelineGrid } from '../../ui/pipeline-grid.js';

const PL4_SRC = `.text
main:
    li t0, 0
    li t1, 3
loop:
    addi t0, t0, 1
    bne t0, t1, loop
    addi t2, t0, 10`;

/**
 * Memasang stage S3 (Control hazard & flush pada PL4) untuk M16.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Control(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pada loop 3× (PL4), bne diambil 2 kali dan masing-masing membuang (flush) 2 instruksi.'
  );

  const sim = simulatePipeline(PL4_SRC, { forwarding: true });
  const flushEl = h('span', { class: 'reg', 'data-testid': 'm16-flush-cycles' }, String(sim.flushCycles));
  const cycEl = h('span', { class: 'reg' }, String(sim.totalCycles));
  const gridHost = h('div');
  const gridApi = mountPipelineGrid(gridHost, { sim, activeCycle: 1, testIdPrefix: 'm16-s3' });

  el.replaceChildren(
    h('div', { class: 'm16-controls' },
      h('span', null, 'Total siklus (PL4): ', cycEl),
      h('span', null, 'Siklus terbuang (flush): ', flushEl),
      h('span', { class: 'reg' }, 'Prediksi: not-taken · Salah → flush 2 siklus')
    ),
    gridHost
  );

  return {
    destroy() {
      gridApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
