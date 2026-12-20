import { svgEl } from './svg.js';

const GATE_BODY_PATHS = {
  AND: 'M0,0 H26 A22,22 0 0,1 26,44 H0 Z',
  NAND: 'M0,0 H24 A22,22 0 0,1 24,44 H0 Z',
  OR: 'M0,0 Q14,22 0,44 H22 Q40,44 50,22 Q40,0 22,0 Z',
  NOR: 'M0,0 Q14,22 0,44 H22 Q40,44 50,22 Q40,0 22,0 Z',
  XOR: 'M6,0 Q20,22 6,44 H26 Q42,44 52,22 Q42,0 26,0 Z',
  NOT: 'M0,2 L40,22 L0,42 Z',
};

/**
 * Membuat grup SVG simbol gerbang logika ANSI/IEEE standar di posisi (x, y) ukuran ~52×44.
 * @param {'NOT'|'AND'|'OR'|'XOR'|'NAND'|'NOR'} type - Jenis gerbang.
 * @param {number} [x=0] - Koordinat X kiri.
 * @param {number} [y=0] - Koordinat Y atas.
 * @param {boolean} [active=false] - Sorot gerbang aktif jika true.
 * @returns {SVGGElement} Grup SVG simbol gerbang.
 */
export function gateSymbol(type, x = 0, y = 0, active = false) {
  const g = svgEl('g', { transform: `translate(${x}, ${y})` });
  const fill = active ? 'var(--f-imm)' : 'var(--surface)';
  const stroke = active ? 'var(--warning)' : 'var(--text)';

  if (type === 'XOR') {
    g.appendChild(svgEl('path', {
      d: 'M-2,0 Q12,22 -2,44',
      fill: 'none', stroke, 'stroke-width': 2,
    }));
  }

  g.appendChild(svgEl('path', {
    d: GATE_BODY_PATHS[type] || GATE_BODY_PATHS.AND,
    fill, stroke, 'stroke-width': 2, 'stroke-linejoin': 'round',
  }));

  if (type === 'NOT' || type === 'NAND' || type === 'NOR') {
    const cx = type === 'NOT' ? 45 : (type === 'NAND' ? 51 : 55);
    g.appendChild(svgEl('circle', {
      cx, cy: 22, r: 4.5, fill, stroke, 'stroke-width': 2,
    }));
  }

  return g;
}

const GATE_PORT_OFFSETS = {
  NOT: { inX: 0, outX: 49.5 },
  AND: { inX: 0, outX: 48 },
  NAND: { inX: 0, outX: 55.5 },
  OR: { inX: 4.5, outX: 50 },
  NOR: { inX: 4.5, outX: 59.5 },
  XOR: { inX: 2.5, outX: 52 },
};

/**
 * Mengembalikan koordinat titik sambung kabel input dan output untuk simbol gerbang pada posisi (x, y).
 * @param {'NOT'|'AND'|'OR'|'XOR'|'NAND'|'NOR'} type - Jenis gerbang.
 * @param {number} [x=0] - Koordinat X kiri simbol gerbang.
 * @param {number} [y=0] - Koordinat Y atas simbol gerbang.
 * @returns {{ inSingle: [number, number], inA: [number, number], inB: [number, number], out: [number, number] }} Koordinat port sambung.
 */
export function gatePorts(type, x = 0, y = 0) {
  const o = GATE_PORT_OFFSETS[type] || GATE_PORT_OFFSETS.AND;
  return {
    inSingle: [x + o.inX, y + 22],
    inA: [x + o.inX, y + 10],
    inB: [x + o.inX, y + 34],
    out: [x + o.outX, y + 22],
  };
}

/**
 * Membuat gambar kabel sinyal 0/1 dengan warna semantik dan label nilai.
 * @param {string} d - Path SVG.
 * @param {number} value - Nilai sinyal (0 atau 1).
 * @param {{ x: number, y: number }} [labelPos] - Posisi label "0"/"1" opsional.
 * @returns {SVGGElement} Grup kabel + label nilai.
 */
export function signalWire(d, value, labelPos = null) {
  const on = Boolean(value);
  const g = svgEl('g');
  g.appendChild(svgEl('path', {
    d,
    fill: 'none',
    stroke: on ? 'var(--wire-on)' : 'var(--wire-off)',
    'stroke-width': on ? 3.5 : 2,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  }));
  if (labelPos) {
    g.appendChild(svgEl('text', {
      x: labelPos.x,
      y: labelPos.y,
      'font-size': 10,
      'font-weight': 700,
      fill: on ? 'var(--warning)' : 'var(--text-muted)',
      class: 'mono',
    }, on ? '1' : '0'));
  }
  return g;
}

/**
 * Membuat bentuk trapesium Multiplexer standar (konsisten dengan datapath M14).
 * @param {number} x - Posisi X kiri.
 * @param {number} y - Posisi Y atas.
 * @param {number} w - Lebar.
 * @param {number} h - Tinggi sisi kiri.
 * @param {string} [label='MUX'] - Label tengah.
 * @returns {SVGGElement} Grup SVG trapesium mux.
 */
export function muxTrapezium(x, y, w, h, label = 'MUX') {
  const inset = Math.min(10, Math.round(h * 0.16));
  const points = `${x},${y} ${x + w},${y + inset} ${x + w},${y + h - inset} ${x},${y + h}`;
  return svgEl('g', null,
    svgEl('polygon', {
      points,
      fill: 'var(--surface)',
      stroke: 'var(--text)',
      'stroke-width': 2,
      'stroke-linejoin': 'round',
    }),
    svgEl('text', {
      x: x + w / 2,
      y: y + h / 2 + 4,
      'text-anchor': 'middle',
      'font-size': 11,
      'font-weight': 700,
      fill: 'var(--text)',
    }, label)
  );
}
