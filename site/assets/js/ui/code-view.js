import { h } from './dom.js';
import { toHex } from '../core/bits.js';

/**
 * Merender daftar baris instruksi rakitan dengan alamat, kode mesin, dan sorotan PC aktif.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} [opts={}] - Konfigurasi tampilan kode.
 * @param {Array<{ addr: number, word: number, source?: string, asm?: string }>} [opts.lines=[]] - Baris listing.
 * @param {number} [opts.activePc=0x00400000] - Alamat PC yang sedang aktif.
 * @returns {{ setActivePc: (pc: number) => void, setLines: (lines: Array<object>) => void, destroy: () => void }} API widget.
 */
export function mountCodeView(el, opts = {}) {
  let lines = Array.isArray(opts.lines) ? opts.lines : [];
  let activePc = opts.activePc ?? 0x00400000;

  const list = h('div', {
    role: 'region',
    tabindex: '0',
    'aria-label': 'Daftar instruksi program',
    style: {
      border: '1px solid var(--border)',
      borderRadius: 'var(--r-md)',
      background: 'var(--surface)',
      overflowX: 'auto',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--fs-xs)',
    },
  });

  function render() {
    list.replaceChildren(
      ...lines.map((ln) => {
        const isAct = (ln.addr >>> 0) === (activePc >>> 0);
        return h('div', {
          style: {
            display: 'grid',
            gridTemplateColumns: '20px 88px 88px 1fr',
            gap: '8px',
            padding: '5px 10px',
            borderBottom: '1px solid var(--border)',
            background: isAct ? 'var(--f-imm)' : 'transparent',
            color: isAct ? 'var(--field-text)' : 'var(--text)',
            fontWeight: isAct ? 700 : 400,
            whiteSpace: 'nowrap',
          },
          'aria-current': isAct ? 'step' : null,
        },
          h('span', null, isAct ? '▶' : ''),
          h('span', null, toHex(ln.addr, 8)),
          h('span', { style: { opacity: 0.85 } }, toHex(ln.word, 8)),
          h('span', null, ln.asm || ln.source || '')
        );
      })
    );
  }

  el.replaceChildren(list);
  render();

  return {
    setActivePc(pc) {
      activePc = pc >>> 0;
      render();
    },
    setLines(nextLines) {
      lines = Array.isArray(nextLines) ? nextLines : [];
      render();
    },
    destroy() {
      el.replaceChildren();
    },
  };
}
