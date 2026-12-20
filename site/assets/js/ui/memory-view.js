import { h } from './dom.js';
import { toHex } from '../core/bits.js';

/**
 * Merender tampilan memori byte-addressed / word little-endian dari instance `Memory`.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} opts - Opsi memory view.
 * @param {object} opts.memory - Instance `Memory` (`loadByte`, `loadWord`).
 * @param {number} [opts.base=0x10010000] - Alamat awal tampilan (kelipatan 4).
 * @param {number} [opts.rows=8] - Jumlah baris 4-byte yang ditampilkan.
 * @param {'byte'|'word'} [opts.mode='byte'] - Mode tampilan per byte atau per word 32-bit.
 * @param {string} [opts.testIdPrefix='mem'] - Awalan `data-testid` sel byte (`<prefix>-0x10010000`).
 * @returns {{ update: (patch?: object, highlightAddrs?: Iterable<number>) => void, destroy: () => void }} API widget.
 */
export function mountMemoryView(el, opts = {}) {
  let memory = opts.memory;
  let base = (opts.base ?? 0x10010000) >>> 0;
  let rows = Math.max(1, Number(opts.rows) || 8);
  let mode = opts.mode === 'word' ? 'word' : 'byte';
  const testIdPrefix = opts.testIdPrefix || 'mem';

  const wrap = h('div', {
    tabindex: '0',
    role: 'region',
    'aria-label': 'Tabel memori byte-addressed',
    style: { overflowX: 'auto' },
  });

  const tbody = h('tbody');
  const table = h('table', {
    style: {
      width: '100%',
      borderCollapse: 'collapse',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--fs-xs)',
    },
  },
    h('thead', null,
      h('tr', null,
        h('th', { style: { padding: '4px 8px', border: '1px solid var(--border)', textAlign: 'left' } }, 'Alamat'),
        h('th', { style: { padding: '4px 8px', border: '1px solid var(--border)', textAlign: 'center' } }, '+0'),
        h('th', { style: { padding: '4px 8px', border: '1px solid var(--border)', textAlign: 'center' } }, '+1'),
        h('th', { style: { padding: '4px 8px', border: '1px solid var(--border)', textAlign: 'center' } }, '+2'),
        h('th', { style: { padding: '4px 8px', border: '1px solid var(--border)', textAlign: 'center' } }, '+3'),
        h('th', { style: { padding: '4px 8px', border: '1px solid var(--border)', textAlign: 'left' } }, 'Word (LE)')
      )
    ),
    tbody
  );

  wrap.replaceChildren(table);
  el.replaceChildren(wrap);

  function render(highlightAddrs = []) {
    const hi = new Set(Array.from(highlightAddrs, (a) => a >>> 0));
    const trs = [];
    for (let r = 0; r < rows; r++) {
      const rowAddr = (base + r * 4) >>> 0;
      const byteCells = [0, 1, 2, 3].map((off) => {
        const a = (rowAddr + off) >>> 0;
        const b = memory ? memory.loadByte(a, false) : 0;
        const hexByte = b.toString(16).toUpperCase().padStart(2, '0');
        const active = hi.has(a);
        return h('td', {
          'data-testid': `${testIdPrefix}-${toHex(a, 8)}`,
          style: {
            padding: '4px 8px',
            border: '1px solid var(--border)',
            textAlign: 'center',
            background: active ? 'var(--f-imm)' : 'var(--surface)',
            color: active ? 'var(--field-text)' : 'var(--text)',
            fontWeight: active ? 700 : 400,
          },
        }, hexByte);
      });

      const wordVal = memory ? (memory.loadWord(rowAddr) >>> 0) : 0;
      trs.push(
        h('tr', null,
          h('td', { style: { padding: '4px 8px', border: '1px solid var(--border)', whiteSpace: 'nowrap' } }, toHex(rowAddr, 8)),
          ...byteCells,
          h('td', {
            style: {
              padding: '4px 8px',
              border: '1px solid var(--border)',
              whiteSpace: 'nowrap',
              fontWeight: mode === 'word' ? 700 : 400,
              color: mode === 'word' ? 'var(--primary)' : 'var(--text-muted)',
            },
          }, toHex(wordVal, 8))
        )
      );
    }
    tbody.replaceChildren(...trs);
  }

  render();

  return {
    update(patch = {}, highlightAddrs = []) {
      if (patch?.memory) memory = patch.memory;
      if (patch?.base !== undefined) base = patch.base >>> 0;
      if (patch?.rows !== undefined) rows = Math.max(1, Number(patch.rows) || 8);
      if (patch?.mode) mode = patch.mode === 'word' ? 'word' : 'byte';
      render(highlightAddrs);
    },
    destroy() {
      el.replaceChildren();
    },
  };
}
