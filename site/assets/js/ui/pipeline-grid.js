import { h } from './dom.js';

const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];

/**
 * Memasang tabel diagram pipeline 5 tahap (instruksi × siklus) interaktif.
 * @param {HTMLElement} el - Kontainer target.
 * @param {{
 *   sim: { rows: object[], totalCycles: number, stallCycles?: number, flushCycles?: number, cpi?: number },
 *   activeCycle?: number,
 *   testIdPrefix?: string,
 *   onCycleSelect?: (cycle: number) => void
 * }} opts - Opsi grid pipeline.
 * @returns {{ update: (patch: object) => void, destroy: () => void }} API komponen.
 */
export function mountPipelineGrid(el, opts) {
  const prefix = opts.testIdPrefix || 'pl';
  let sim = opts.sim;
  let activeCycle = opts.activeCycle || 1;

  function render() {
    const total = sim.totalCycles || 0;
    const cols = Array.from({ length: total }, (_, i) => i + 1);

    const headRow = h('tr', null,
      h('th', null, 'Instruksi'),
      ...cols.map((c) =>
        h('th', { class: c === activeCycle ? 'is-cur-col' : '' },
          h('button', {
            type: 'button',
            class: 'pl-cyc-btn',
            onClick: () => {
              activeCycle = c;
              render();
              if (opts.onCycleSelect) opts.onCycleSelect(c);
            },
          }, `S${c}`)
        )
      )
    );

    const bodyRows = [];
    for (const r of sim.rows || []) {
      const cells = cols.map((c) => {
        let stage = '';
        if (r.IF === c) stage = 'IF';
        else if (r.ID === c) stage = 'ID';
        else if (r.EX === c) stage = 'EX';
        else if (r.MEM === c) stage = 'MEM';
        else if (r.WB === c) stage = 'WB';
        else if (c > r.ID && c < r.EX) stage = 'STALL';

        const cls = [
          'pl-cell',
          stage ? `pl-cell--${stage.toLowerCase()}` : '',
          c === activeCycle ? 'is-cur-col' : '',
        ].filter(Boolean).join(' ');

        return h('td', {
          class: cls,
          ...(stage === 'STALL' ? { 'data-cell': 'stall' } : {}),
        }, stage === 'STALL' ? '••' : stage);
      });

      bodyRows.push(
        h('tr', null,
          h('th', { class: 'pl-asm-col', scope: 'row' }, r.asm),
          ...cells
        )
      );

      if (r.taken) {
        const flushCells = cols.map((c) => {
          const isFlush = c === r.ID + 1 || c === r.EX;
          return h('td', {
            class: `pl-cell ${isFlush ? 'pl-cell--flush' : ''}`,
            ...(isFlush ? { 'data-cell': 'flush' } : {}),
          }, isFlush ? 'flush' : '');
        });
        bodyRows.push(
          h('tr', null,
            h('th', { class: 'pl-asm-col', scope: 'row' }, '↳ (dibatalkan)'),
            ...flushCells
          )
        );
      }
    }

    el.replaceChildren(
      h('div', { class: 'pl-wrap', tabindex: '0', role: 'region', 'aria-label': 'Diagram waktu pipeline', 'data-testid': `${prefix}-grid` },
        h('table', { class: 'pl-table' },
          h('thead', null, headRow),
          h('tbody', null, ...bodyRows)
        )
      )
    );
  }

  render();

  return {
    update(patch = {}) {
      if (patch.sim !== undefined) sim = patch.sim;
      if (patch.activeCycle !== undefined) activeCycle = patch.activeCycle;
      render();
    },
    destroy() {
      el.replaceChildren();
    },
  };
}

/**
 * Mengembalikan peta tahap { IF, ID, EX, MEM, WB } untuk siklus tertentu.
 * @param {object[]} rows - Baris hasil simulatePipeline.
 * @param {number} cycle - Nomor siklus (1-based).
 * @returns {Record<string, string>} Nama instruksi di setiap tahap.
 */
export function snapshotAtCycle(rows, cycle) {
  const snap = { IF: '—', ID: '—', EX: '—', MEM: '—', WB: '—' };
  for (const r of rows || []) {
    for (const st of STAGES) {
      if (r[st] === cycle) snap[st] = r.asm;
    }
  }
  return snap;
}
