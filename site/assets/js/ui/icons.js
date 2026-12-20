const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  play: ['M6 4l11 6-11 6V4z'],
  pause: ['M6 4h3v12H6z', 'M11 4h3v12h-3z'],
  'step-forward': ['M4 4l8 6-8 6V4z', 'M14 4h2v12h-2z'],
  'step-back': ['M16 4l-8 6 8 6V4z', 'M4 4h2v12H4z'],
  reset: ['M4 10a6 6 0 1 0 1.8-4.2L4 7.5', 'M4 3.5v4h4'],
  info: ['M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M10 9v5', 'M10 6h.01'],
  check: ['M4 10.5l4 4 8-9'],
  x: ['M5 5l10 10', 'M15 5L5 10'],
  hint: ['M7 14h6', 'M8 17h4', 'M6.5 11a4.5 4.5 0 1 1 7 0c-.6.7-1 1.3-1 2H7.5c0-.7-.4-1.3-1-2z'],
  sun: ['M10 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M10 1.5v2', 'M10 16.5v2', 'M1.5 10h2', 'M16.5 10h2', 'M4 4l1.4 1.4', 'M14.6 14.6L16 16', 'M16 4l-1.4 1.4', 'M5.4 14.6L4 16'],
  moon: ['M15.5 12.5A6.5 6.5 0 0 1 7.5 4.5a6.5 6.5 0 1 0 8 8z'],
  menu: ['M3 5h14', 'M3 10h14', 'M3 15h14'],
  search: ['M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M13.5 13.5L17 17'],
  copy: ['M7 7h9v10H7z', 'M4 13V4h9'],
  link: ['M8 12l4-4', 'M10 6l1.5-1.5a3 3 0 0 1 4.2 4.2L14 10.5', 'M10 14l-1.5 1.5a3 3 0 0 1-4.2-4.2L6 9.5'],
  'zoom-in': ['M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M13.5 13.5L17 17', 'M9 6v6', 'M6 9h6'],
  'zoom-out': ['M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M13.5 13.5L17 17', 'M6 9h6'],
  expand: ['M3 8V3h5', 'M17 8V3h-5', 'M3 12v5h5', 'M17 12v5h-5'],
};

/**
 * Membuat elemen SVG ikon inline 20×20.
 * @param {string} name - Nama ikon yang terdaftar.
 * @param {{ size?: number, className?: string }} [opts={}] - Ukuran dan kelas CSS tambahan.
 * @returns {SVGSVGElement} Elemen SVG ikon.
 */
export function icon(name, opts = {}) {
  const size = opts.size || 20;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (opts.className) svg.setAttribute('class', opts.className);

  const paths = ICON_PATHS[name] || ICON_PATHS.info;
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

/**
 * Membuat SVG maskot kecil "Si Chip" untuk panel narator.
 * @param {number} [size=32] - Ukuran ikon dalam piksel.
 * @returns {SVGSVGElement} Elemen SVG Si Chip.
 */
export function chipMascot(size = 32) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'narrator__chip');

  const add = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    svg.appendChild(el);
  };

  // Pin atas, bawah, kiri, kanan
  for (const pos of [10, 16, 22]) {
    add('line', { x1: pos, y1: 2, x2: pos, y2: 6, stroke: 'currentColor', 'stroke-width': 2 });
    add('line', { x1: pos, y1: 26, x2: pos, y2: 30, stroke: 'currentColor', 'stroke-width': 2 });
    add('line', { x1: 2, y1: pos, x2: 6, y2: pos, stroke: 'currentColor', 'stroke-width': 2 });
    add('line', { x1: 26, y1: pos, x2: 30, y2: pos, stroke: 'currentColor', 'stroke-width': 2 });
  }
  // Badan chip
  add('rect', {
    x: 6, y: 6, width: 20, height: 20, rx: 4,
    fill: 'var(--primary)', stroke: 'var(--text)', 'stroke-width': 1.5,
  });
  // Dua mata titik
  add('circle', { cx: 12.5, cy: 14.5, r: 1.8, fill: 'var(--primary-contrast)' });
  add('circle', { cx: 19.5, cy: 14.5, r: 1.8, fill: 'var(--primary-contrast)' });
  add('path', {
    d: 'M12.5 19.5Q16 22 19.5 19.5',
    fill: 'none', stroke: 'var(--primary-contrast)', 'stroke-width': 1.6, 'stroke-linecap': 'round',
  });
  return svg;
}
