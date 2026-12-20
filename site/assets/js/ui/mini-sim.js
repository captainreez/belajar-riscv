import { h } from './dom.js';
import { assemble } from '../core/assembler.js';
import { createCPU } from '../core/cpu.js';
import { explainStep } from '../core/explain.js';
import { toHex } from '../core/bits.js';
import { mountCodeView } from './code-view.js';
import { mountRegisterView } from './register-view.js';

/**
 * Memasang simulator mini terpadu (code listing + step/undo/reset + register view + narasi eksekusi) di dalam modul.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} opts - Konfigurasi mini-sim.
 * @param {string} opts.source - Kode assembly RISC-V.
 * @param {boolean} [opts.showRegisters=true] - Tampilkan panel 32 register jika true.
 * @param {boolean} [opts.abi=true] - Tampilkan nama ABI register secara default.
 * @param {string} [opts.testIdPrefix='sim'] - Awalan `data-testid` untuk tombol dan register.
 * @param {string} [opts.regTestIdPrefix] - Awalan `data-testid` khusus chip register (default `${testIdPrefix}-reg`).
 * @param {(stepInfo: object, state: object) => void} [opts.onStep] - Callback setelah setiap langkah.
 * @returns {{ cpu: object, program: object, step: () => object, undo: () => void, reset: () => void, destroy: () => void }} API mini-sim.
 */
export function mountMiniSim(el, opts = {}) {
  const program = assemble(opts.source || '');
  const cpu = createCPU({ program });
  const testIdPrefix = opts.testIdPrefix || 'sim';
  const regPrefix = opts.regTestIdPrefix || `${testIdPrefix}-reg`;
  const showRegisters = opts.showRegisters !== false;

  const codeHost = h('div');
  const regHost = h('div');
  const pcBadge = h('strong', { class: 'mono', 'data-testid': `${testIdPrefix}-pc` }, toHex(cpu.state.pc, 8));
  const narLine = h('div', {
    class: 'mono',
    'aria-live': 'polite',
    style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', marginBlock: 'var(--sp-2)' },
  }, 'Siap dijalankan — klik Step untuk mengeksekusi satu instruksi.');

  const codeApi = mountCodeView(codeHost, {
    lines: program.text || [],
    activePc: cpu.state.pc,
  });

  const regApi = showRegisters
    ? mountRegisterView(regHost, {
        regs: cpu.state.regs,
        abi: opts.abi !== false,
        testIdPrefix: regPrefix,
      })
    : null;

  function syncUi(changed = [], message = null) {
    const st = cpu.state;
    pcBadge.textContent = toHex(st.pc, 8);
    codeApi.setActivePc(st.pc);
    if (regApi) regApi.update(st.regs, changed);
    if (message !== null) narLine.textContent = message;
  }

  function doStep() {
    const res = cpu.step();
    const changed = (res.changes?.regs || []).map((c) => c.r);
    syncUi(changed, explainStep(res, { abi: opts.abi !== false }));
    opts.onStep?.(res, cpu.state);
    return res;
  }

  function doUndo() {
    cpu.undo();
    syncUi([], 'Langkah terakhir dibatalkan (undo).');
    opts.onStep?.(null, cpu.state);
  }

  function doReset() {
    cpu.reset();
    syncUi([], 'Diatur ulang ke awal program.');
    opts.onStep?.(null, cpu.state);
  }

  el.replaceChildren(
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-2)', alignItems: 'center', marginBottom: 'var(--sp-2)' } },
      h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': `${testIdPrefix}-step`, onClick: doStep }, 'Step →'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': `${testIdPrefix}-undo`, onClick: doUndo }, '← Undo'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': `${testIdPrefix}-reset`, onClick: doReset }, 'Reset'),
      h('span', { class: 'reg' }, h('span', null, 'PC'), pcBadge)
    ),
    codeHost,
    narLine,
    showRegisters ? regHost : null
  );

  return {
    cpu,
    program,
    step: doStep,
    undo: doUndo,
    reset: doReset,
    destroy() {
      codeApi.destroy();
      if (regApi) regApi.destroy();
      el.replaceChildren();
    },
  };
}
