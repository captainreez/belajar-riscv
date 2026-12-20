import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { simulatePipeline } from '../../core/pipeline.js';

const PROGS = [
  { id: 'PL2', title: 'PL2 · Rantai RAW', src: '.text\nmain:\n    addi t0, zero, 5\n    add t1, t0, t0\n    sub t2, t1, t0\n    and t3, t2, t1\n    or t4, t3, t2' },
  { id: 'PL1', title: 'PL1 · 5 Independen', src: '.text\nmain:\n    addi t0, zero, 1\n    addi t1, zero, 2\n    addi t2, zero, 3\n    addi t3, zero, 4\n    addi t4, zero, 5' },
  { id: 'PL3', title: 'PL3 · Load-Use', src: '.data\nd: .word 10, 20, 0\n.text\nmain:\n    la s0, d\n    lw t0, 0(s0)\n    add t1, t0, t0\n    lw t2, 4(s0)\n    addi t3, t2, 1\n    sw t3, 8(s0)' },
];

/**
 * Memasang stage S5 (Duel desain Single-Cycle 750 ps vs Pipeline 220 ps) untuk M18.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Duel(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Bandingkan waktu total Single-Cycle (750 ps) dan Pipeline (220 ps) dengan atau tanpa forwarding.'
  );

  let prog = PROGS[0];
  let forwarding = true;

  const sel = h('select', { class: 'btn btn--ghost btn--sm', 'aria-label': 'Pilih program duel' },
    ...PROGS.map((p) => h('option', { value: p.id }, p.title))
  );
  const fwdBtn = h('button', {
    type: 'button', class: 'btn btn--sm', 'aria-pressed': 'true',
    onClick: () => { forwarding = !forwarding; render(); },
  }, 'Forwarding: ON');

  const singleEl = h('span', { class: 'reg' }, '3750 ps');
  const pipeEl = h('span', { class: 'reg' }, '1980 ps');
  const speedupEl = h('span', { class: 'reg', 'data-testid': 'm18-duel-speedup' }, '1,89×');

  function render() {
    const sim = simulatePipeline(prog.src, { forwarding });
    const tSingle = sim.instructions * 750;
    const tPipe = sim.totalCycles * 220;
    const sp = tSingle / tPipe;

    fwdBtn.textContent = `Forwarding: ${forwarding ? 'ON' : 'OFF'}`;
    fwdBtn.setAttribute('aria-pressed', forwarding ? 'true' : 'false');
    fwdBtn.className = `btn btn--sm ${forwarding ? '' : 'btn--ghost'}`;

    singleEl.textContent = `${tSingle} ps (${sim.instructions} × 750 ps)`;
    pipeEl.textContent = `${tPipe} ps (${sim.totalCycles} × 220 ps)`;
    speedupEl.textContent = `${sp.toFixed(2).replace('.', ',')}×`;

    narrator.say(
      `${prog.title} (Forwarding ${forwarding ? 'ON' : 'OFF'}): Single = ${tSingle} ps vs Pipeline = ${tPipe} ps → Speedup ${speedupEl.textContent}.`,
      sp >= 1.5 ? 'ok' : 'warn'
    );
  }

  sel.addEventListener('change', () => {
    prog = PROGS.find((p) => p.id === sel.value) || PROGS[0];
    render();
  });

  el.replaceChildren(
    h('div', { class: 'm18-controls' }, sel, fwdBtn),
    h('div', { class: 'm18-grid-2' },
      h('div', { class: 'm18-panel' }, h('strong', null, 'Single-Cycle (750 ps)'), singleEl),
      h('div', { class: 'm18-panel' }, h('strong', null, 'Pipeline 5 Tahap (220 ps)'), pipeEl)
    ),
    h('div', { class: 'm18-controls', style: 'margin-top:var(--sp-3); margin-bottom:0;' },
      h('span', null, 'Speedup Pipeline vs Single-Cycle: ', speedupEl)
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
