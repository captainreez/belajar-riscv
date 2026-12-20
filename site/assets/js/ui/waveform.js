import { h } from './dom.js';
import { svgEl } from './svg.js';

/**
 * Merender timing diagram bergaya logic analyzer untuk sinyal clock, bit 1-bit, dan bus heks.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} [opts={}] - Konfigurasi awal waveform.
 * @param {Array<{ name: string, kind?: 'clock'|'bit'|'bus', values: Array<number|string> }>} [opts.signals=[]] - Daftar sinyal.
 * @param {number} [opts.cycles=16] - Jumlah maksimum kolom siklus yang ditampilkan.
 * @returns {{ update: (signals: Array<object>, risingCols?: number[]) => void, destroy: () => void }} API waveform.
 */
export function mountWaveform(el, opts = {}) {
  const maxCycles = Math.max(4, Number(opts.cycles) || 16);
  const host = h('div', {
    tabindex: '0',
    role: 'region',
    'aria-label': 'Diagram gelombang timing dapat digulir',
    style: { overflowX: 'auto' },
  });
  el.replaceChildren(host);

  function update(signals = [], risingCols = []) {
    const list = Array.isArray(signals) ? signals : [];
    const colCount = Math.max(
      maxCycles,
      ...list.map((s) => (Array.isArray(s.values) ? s.values.length : 0))
    );
    const labelW = 54;
    const colW = 30;
    const rowH = 34;
    const padTop = 18;
    const w = labelW + colCount * colW + 12;
    const hPx = padTop + list.length * rowH + 10;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${w} ${hPx}`,
      style: `min-width:${Math.min(w, 460)}px; width:100%;`,
      role: 'img',
      'aria-label': 'Diagram gelombang timing sinyal digital',
    }, svgEl('title', null, 'Diagram gelombang sinyal clock dan data'));

    // Header indeks siklus
    for (let c = 0; c < colCount; c++) {
      const x = labelW + c * colW;
      svg.appendChild(svgEl('text', {
        x: x + colW / 2,
        y: 12,
        'text-anchor': 'middle',
        'font-size': 8.5,
        fill: 'var(--text-muted)',
        class: 'mono',
      }, String(c)));
    }

    // Garis vertikal tipis untuk tepi naik clock
    for (const rc of risingCols) {
      if (rc < 0 || rc >= colCount) continue;
      const rx = labelW + rc * colW;
      svg.appendChild(svgEl('line', {
        x1: rx, y1: padTop, x2: rx, y2: hPx - 6,
        stroke: 'var(--primary)', 'stroke-width': 1.2, 'stroke-dasharray': '3 3',
      }));
    }

    list.forEach((sig, rowIdx) => {
      const topY = padTop + rowIdx * rowH;
      const hiY = topY + 6;
      const loY = topY + 24;
      const midY = topY + 18;

      svg.appendChild(svgEl('text', {
        x: 4, y: midY,
        'font-size': 10.5, 'font-weight': 700, fill: 'var(--text)', class: 'mono',
      }, sig.name));

      const vals = Array.isArray(sig.values) ? sig.values : [];
      if (sig.kind === 'bus') {
        vals.forEach((val, c) => {
          const x = labelW + c * colW;
          svg.appendChild(svgEl('rect', {
            x: x + 1, y: hiY, width: colW - 2, height: 18, rx: 3,
            fill: 'var(--surface)', stroke: 'var(--border)',
          }));
          svg.appendChild(svgEl('text', {
            x: x + colW / 2, y: hiY + 12,
            'text-anchor': 'middle', 'font-size': 8, fill: 'var(--text)', class: 'mono',
          }, String(val)));
        });
        return;
      }

      if (sig.kind === 'clock') {
        let d = '';
        vals.forEach((v, c) => {
          const x0 = labelW + c * colW;
          const xMid = x0 + colW / 2;
          const x1 = x0 + colW;
          if (v) {
            d += `${c === 0 ? `M${x0},${loY}` : ` L${x0},${loY}`} L${x0},${hiY} L${xMid},${hiY} L${xMid},${loY} L${x1},${loY}`;
          } else {
            d += `${c === 0 ? `M${x0},${loY}` : ` L${x0},${loY}`} L${x1},${loY}`;
          }
        });
        if (d) {
          svg.appendChild(svgEl('path', {
            d, fill: 'none', stroke: 'var(--primary)', 'stroke-width': 2,
          }));
        }
        return;
      }

      // 1-bit digital waveform
      let d = '';
      let prevY = null;
      vals.forEach((v, c) => {
        const x0 = labelW + c * colW;
        const x1 = x0 + colW;
        const y = v ? hiY : loY;
        if (c === 0) d = `M${x0},${y} L${x1},${y}`;
        else if (y !== prevY) d += ` L${x0},${y} L${x1},${y}`;
        else d += ` L${x1},${y}`;
        prevY = y;
      });
      if (d) {
        svg.appendChild(svgEl('path', {
          d, fill: 'none',
          stroke: sig.name === 'Q' ? 'var(--success)' : 'var(--wire-on)',
          'stroke-width': 2.2,
        }));
      }
    });

    host.replaceChildren(svg);
  }

  update(opts.signals || [], opts.risingCols || []);

  return {
    update,
    destroy() {
      el.replaceChildren();
    },
  };
}
