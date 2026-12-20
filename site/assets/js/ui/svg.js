import { isReducedMotion } from '../app/settings.js';
import { h, on } from './dom.js';
import { icon } from './icons.js';

export const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Membuat elemen SVG secara aman tanpa innerHTML.
 * @param {string} tag - Nama tag SVG.
 * @param {Record<string, unknown> | null} [attrs] - Atribut SVG.
 * @param {...unknown} children - Elemen atau teks anak.
 * @returns {SVGElement} Elemen SVG baru.
 */
export function svgEl(tag, attrs = null, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  if (attrs && typeof attrs === 'object') {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'textContent') el.textContent = String(v);
      else el.setAttribute(k, String(v));
    }
  }
  const add = (c) => {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) c.forEach(add);
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  };
  children.forEach(add);
  return el;
}

/**
 * Membuat elemen path kabel SVG.
 * @param {string} d - Data path SVG.
 * @param {{ id?: string, className?: string, stroke?: string, width?: number }} [opts={}] - Opsi tampilan kabel.
 * @returns {SVGPathElement} Elemen path kabel.
 */
export function wire(d, opts = {}) {
  return svgEl('path', {
    d,
    id: opts.id || null,
    class: opts.className || 'rv-wire',
    fill: 'none',
    stroke: opts.stroke || 'var(--wire-off)',
    'stroke-width': opts.width || 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
}

/**
 * Menyorot daftar kabel berdasarkan ID pada root SVG.
 * @param {SVGElement} root - Elemen SVG induk.
 * @param {string[]} activeIds - Daftar ID kabel yang aktif.
 */
export function highlightWires(root, activeIds = []) {
  const set = new Set(activeIds);
  for (const el of root.querySelectorAll('[data-wire-id]')) {
    const id = el.getAttribute('data-wire-id');
    const on = set.has(id);
    el.setAttribute('stroke', on ? 'var(--wire-on)' : 'var(--wire-off)');
    el.setAttribute('stroke-width', on ? '3.5' : '2');
    el.classList.toggle('is-wire-active', on);
  }
}

/**
 * Menggerakkan token nilai sepanjang elemen path SVG.
 * @param {SVGSVGElement} svg - Kontainer SVG.
 * @param {SVGGeometryElement} pathEl - Elemen path lintasan.
 * @param {string} label - Teks nilai pada token.
 * @param {number} [ms=550] - Durasi animasi dalam ms.
 * @returns {Promise<void>} Selesai ketika token tiba di ujung path.
 */
export function animateToken(svg, pathEl, label, ms = 550) {
  if (!svg || !pathEl || typeof pathEl.getPointAtLength !== 'function') {
    return Promise.resolve();
  }
  const len = pathEl.getTotalLength();
  const group = svgEl('g', { class: 'svg-token' });
  const bg = svgEl('rect', { x: -24, y: -11, width: 48, height: 22, rx: 11, fill: 'var(--wire-on)', stroke: 'var(--field-text)', 'stroke-width': 1 });
  const txt = svgEl('text', { x: 0, y: 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: 'var(--field-text)', class: 'mono' }, label);
  group.appendChild(bg);
  group.appendChild(txt);
  svg.appendChild(group);

  if (isReducedMotion() || ms <= 0) {
    const endPt = pathEl.getPointAtLength(len);
    group.setAttribute('transform', `translate(${endPt.x}, ${endPt.y})`);
    return new Promise((resolve) => {
      window.setTimeout(() => { group.remove(); resolve(); }, 180);
    });
  }

  return new Promise((resolve) => {
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / ms);
      const pt = pathEl.getPointAtLength(len * t);
      group.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        group.remove();
        resolve();
      }
    };
    requestAnimationFrame(step);
  });
}

/**
 * Membungkus diagram lebar dengan kontrol zoom (+, -, reset).
 * @param {HTMLElement} el - Kontainer luar.
 * @param {Node} contentNode - Elemen diagram yang dibungkus.
 * @returns {{ setScale: (s: number) => void, destroy: () => void }} API zoom-pan.
 */
export function mountZoomPan(el, contentNode) {
  let scale = 1;
  const inner = h('div', { style: { transformOrigin: 'top left' } }, contentNode);
  const viewport = h('div', { class: 'zoom-pan__viewport' }, inner);

  const applyScale = (s) => {
    scale = Math.max(0.5, Math.min(2.2, Math.round(s * 100) / 100));
    inner.style.transform = `scale(${scale})`;
  };

  const btnIn = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'aria-label': 'Perbesar diagram' }, icon('zoom-in', { size: 16 }), 'Perbesar');
  const btnOut = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'aria-label': 'Perkecil diagram' }, icon('zoom-out', { size: 16 }), 'Perkecil');
  const btnReset = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'aria-label': 'Reset zoom diagram' }, icon('reset', { size: 16 }), 'Reset');

  const offs = [
    on(btnIn, 'click', () => applyScale(scale + 0.2)),
    on(btnOut, 'click', () => applyScale(scale - 0.2)),
    on(btnReset, 'click', () => applyScale(1)),
  ];

  el.replaceChildren(
    h('div', { class: 'zoom-pan' },
      h('div', { class: 'zoom-pan__toolbar' }, btnOut, btnIn, btnReset),
      viewport
    )
  );

  return {
    setScale: applyScale,
    destroy() {
      offs.forEach((off) => off());
      el.replaceChildren();
    },
  };
}
