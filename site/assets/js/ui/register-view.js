import { h } from './dom.js';
import { REGISTERS } from '../core/isa.js';
import { toHex, toS32 } from '../core/bits.js';

function roleGroup(reg) {
  if (reg.num === 0) return 'zero';
  if (reg.num === 1) return 'ra';
  if (reg.num <= 4) return 'ptr';
  if (reg.abi.startsWith('t')) return 'temp';
  if (reg.abi.startsWith('s')) return 'saved';
  if (reg.abi.startsWith('a')) return 'arg';
  return 'other';
}

const GROUP_BORDER = {
  zero: 'var(--text-muted)',
  ra: 'var(--danger)',
  ptr: 'var(--warning)',
  temp: 'var(--info)',
  saved: 'var(--success)',
  arg: 'var(--f-funct3)',
};

/**
 * Merender grid 32 chip register RISC-V (x0–x31) dengan dukungan mode ABI, format hex/desimal, filter, dan sorotan perubahan.
 * @param {HTMLElement} el - Elemen kontainer.
 * @param {object} [opts={}] - Opsi tampilan register.
 * @param {ArrayLike<number>} [opts.regs] - Nilai awal 32 register.
 * @param {boolean} [opts.abi=true] - Tampilkan nama ABI jika true, atau x0–x31 jika false.
 * @param {'hex'|'dec'} [opts.format='hex'] - Format nilai.
 * @param {'all'|'arg'|'temp'|'saved'} [opts.filter='all'] - Filter peran register.
 * @param {string} [opts.testIdPrefix='reg'] - Awalan data-testid (`<prefix>-<num>`).
 * @param {(reg: object, value: number) => void} [opts.onSelect] - Callback saat chip dipilih/difokuskan.
 * @returns {{ update: (regs: ArrayLike<number>, changed?: Iterable<number>, patch?: object) => void, setOptions: (patch: object) => void, destroy: () => void }} API widget.
 */
export function mountRegisterView(el, opts = {}) {
  let showAbi = opts.abi !== false;
  let format = opts.format === 'dec' ? 'dec' : 'hex';
  let filter = opts.filter || 'all';
  const testIdPrefix = opts.testIdPrefix || 'reg';
  let currentRegs = Array.from({ length: 32 }, (_, i) => (opts.regs ? (opts.regs[i] >>> 0) : 0));

  const grid = h('div', {
    role: 'group',
    'aria-label': 'Daftar 32 register RISC-V',
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))',
      gap: '6px',
    },
  });

  const chips = REGISTERS.map((reg) => {
    const grp = roleGroup(reg);
    const nameEl = h('span', { style: { fontWeight: 700 } }, showAbi ? reg.abi : `x${reg.num}`);
    const valEl = h('strong', {
      class: 'mono',
      style: { fontSize: 'var(--fs-xs)' },
    }, toHex(currentRegs[reg.num], 8));

    const btn = h('button', {
      type: 'button',
      class: 'reg',
      'data-testid': `${testIdPrefix}-${reg.num}`,
      style: {
        borderLeftWidth: '4px',
        borderLeftColor: GROUP_BORDER[grp] || 'var(--border)',
        cursor: 'pointer',
        width: '100%',
        textAlign: 'left',
      },
      title: `Register x${reg.num} (${reg.abi}): ${reg.role}`,
      onClick: () => opts.onSelect?.(reg, currentRegs[reg.num]),
      onFocus: () => opts.onSelect?.(reg, currentRegs[reg.num]),
    }, nameEl, valEl);

    return { reg, grp, btn, nameEl, valEl };
  });

  grid.replaceChildren(...chips.map((c) => c.btn));
  el.replaceChildren(grid);

  function render(changed = []) {
    const changedSet = new Set(changed);
    for (const c of chips) {
      const val = currentRegs[c.reg.num] >>> 0;
      c.nameEl.textContent = showAbi ? c.reg.abi : `x${c.reg.num}`;
      c.valEl.textContent = format === 'dec' ? String(toS32(val)) : toHex(val, 8);
      c.btn.classList.toggle('is-changed', changedSet.has(c.reg.num));
      const visible =
        filter === 'all' ||
        (filter === 'arg' && c.grp === 'arg') ||
        (filter === 'temp' && c.grp === 'temp') ||
        (filter === 'saved' && c.grp === 'saved');
      c.btn.hidden = !visible;
    }
  }

  render();

  return {
    update(regs, changed = [], patch = {}) {
      if (patch.abi !== undefined) showAbi = Boolean(patch.abi);
      if (patch.format !== undefined) format = patch.format === 'dec' ? 'dec' : 'hex';
      if (patch.filter !== undefined) filter = patch.filter;
      if (regs) currentRegs = Array.from({ length: 32 }, (_, i) => regs[i] >>> 0);
      render(changed);
    },
    setOptions(patch = {}) {
      if (patch.abi !== undefined) showAbi = Boolean(patch.abi);
      if (patch.format !== undefined) format = patch.format === 'dec' ? 'dec' : 'hex';
      if (patch.filter !== undefined) filter = patch.filter;
      render();
    },
    destroy() {
      el.replaceChildren();
    },
  };
}
