import { h } from './dom.js';

/**
 * Memasang tampilan tabel set × way cache dan statistik akses.
 * @param {HTMLElement} el - Kontainer target.
 * @param {{ setsState: object[][], stats: object, testIdPrefix?: string }} opts - State hasil simulateCache.
 * @returns {{ update: (patch: object) => void, destroy: () => void }} API komponen.
 */
export function mountCacheView(el, opts) {
  const prefix = opts.testIdPrefix || 'cache';
  let setsState = opts.setsState || [];
  let stats = opts.stats || { accesses: 0, hits: 0, misses: 0, memReads: 0, memWrites: 0 };

  function render() {
    const ways = setsState[0]?.length || 1;
    const rows = setsState.map((setLines, sIdx) =>
      h('tr', null,
        h('th', { scope: 'row' }, `Set ${sIdx}`),
        ...setLines.map((ln) =>
          h('td', { class: ln.valid ? 'cv-valid' : 'cv-empty' },
            ln.valid
              ? `V=1 D=${ln.dirty ? 1 : 0} Tag=0x${ln.tag.toString(16)}`
              : 'kosong'
          )
        )
      )
    );

    el.replaceChildren(
      h('div', { class: 'm17-controls', style: 'margin-bottom: var(--sp-2);' },
        h('span', { class: 'reg' }, 'Akses: ', h('strong', { 'data-testid': `${prefix}-accesses` }, String(stats.accesses))),
        h('span', { class: 'reg' }, 'Hit: ', h('strong', { 'data-testid': `${prefix}-hits` }, String(stats.hits))),
        h('span', { class: 'reg' }, 'Miss: ', h('strong', { 'data-testid': `${prefix}-misses` }, String(stats.misses))),
        h('span', { class: 'reg' }, 'MemRead: ', h('strong', { 'data-testid': `${prefix}-memreads` }, String(stats.memReads))),
        h('span', { class: 'reg' }, 'MemWrite: ', h('strong', { 'data-testid': `${prefix}-memwrites` }, String(stats.memWrites)))
      ),
      h('div', { class: 'cv-wrap', tabindex: '0', role: 'region', 'aria-label': 'Tabel isi cache per set dan way' },
        h('table', { class: 'cv-table' },
          h('thead', null, h('tr', null,
            h('th', null, 'Set'),
            ...Array.from({ length: ways }, (_, w) => h('th', null, `Way ${w}`))
          )),
          h('tbody', null, ...rows)
        )
      )
    );
  }

  render();

  return {
    update(patch = {}) {
      if (patch.setsState !== undefined) setsState = patch.setsState;
      if (patch.stats !== undefined) stats = patch.stats;
      render();
    },
    destroy() {
      el.replaceChildren();
    },
  };
}
