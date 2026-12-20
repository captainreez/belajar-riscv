import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountNumberInput } from '../../ui/number-input.js';
import { alu } from '../../core/alu.js';
import { toHex, toS32, toU32 } from '../../core/bits.js';
import { svgEl } from '../../ui/svg.js';

const INIT_MSG = 'Bandingkan posisi pola bit yang sama pada garis bilangan signed (SLT) dan unsigned (SLTU).';

/**
 * Memasang stage S4 (Perbandingan garis bilangan signed SLT vs unsigned SLTU) untuk M04 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Slt(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(scene?.querySelector('[data-narrator]'), INIT_MSG);

  let a = 0xFFFFFFFF;
  let b = 1;

  const hostA = h('div');
  const hostB = h('div');
  const svgHost = h('div');
  const sltBadge = h('strong', { class: 'mono', 'data-testid': 'm04-slt' }, '1');
  const sltuBadge = h('strong', { class: 'mono', 'data-testid': 'm04-sltu' }, '0');

  const numA = mountNumberInput(hostA, {
    label: 'A (32-bit)',
    bits: 32,
    value: a,
    testIdPrefix: 'm04-s4-a',
    onChange: (v) => { a = v; render(); },
  });
  const numB = mountNumberInput(hostB, {
    label: 'B (32-bit)',
    bits: 32,
    value: b,
    testIdPrefix: 'm04-s4-b',
    onChange: (v) => { b = v; render(); },
  });

  function mapSignedX(v) {
    return 36 + ((toS32(v) + 2147483648) / 4294967295) * 308;
  }

  function mapUnsignedX(v) {
    return 36 + (toU32(v) / 4294967295) * 308;
  }

  function render() {
    const slt = alu('SLT', a, b).result;
    const sltu = alu('SLTU', a, b).result;
    sltBadge.textContent = String(slt);
    sltuBadge.textContent = String(sltu);

    let sxA = mapSignedX(a);
    let sxB = mapSignedX(b);
    if (Math.abs(sxA - sxB) < 8) {
      const mid = (sxA + sxB) / 2;
      if (toS32(a) < toS32(b)) { sxA = mid - 5; sxB = mid + 5; }
      else { sxB = mid - 5; sxA = mid + 5; }
    }

    let uxA = mapUnsignedX(a);
    let uxB = mapUnsignedX(b);
    if (Math.abs(uxA - uxB) < 8) {
      const mid = (uxA + uxB) / 2;
      if (toU32(a) < toU32(b)) { uxA = mid - 5; uxB = mid + 5; }
      else { uxB = mid - 5; uxA = mid + 5; }
    }

    const svg = svgEl('svg', { viewBox: '0 0 380 172', role: 'img', 'aria-label': 'Garis bilangan signed vs unsigned' },
      svgEl('title', null, 'Perbandingan SLT dan SLTU pada garis bilangan'),
      // Garis signed (A label di atas y=28, B label di bawah y=58, tick angka di y=72)
      svgEl('text', { x: 18, y: 16, 'font-size': 10, 'font-weight': 700, fill: 'var(--text)' }, `Signed (SLT = ${slt}): ${toS32(a)} ${slt ? '<' : '≥'} ${toS32(b)}`),
      svgEl('line', { x1: 36, y1: 42, x2: 344, y2: 42, stroke: 'var(--border)', 'stroke-width': 2 }),
      svgEl('text', { x: 36, y: 74, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)', class: 'mono' }, '-2³¹'),
      svgEl('text', { x: 190, y: 74, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)', class: 'mono' }, '0'),
      svgEl('text', { x: 344, y: 74, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)', class: 'mono' }, '2³¹-1'),
      svgEl('circle', { cx: sxA, cy: 42, r: 5.5, fill: 'var(--primary)' }),
      svgEl('text', { x: sxA, y: 31, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: 'var(--primary)' }, 'A'),
      svgEl('circle', { cx: sxB, cy: 42, r: 5.5, fill: 'var(--warning)' }),
      svgEl('text', { x: sxB, y: 58, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: 'var(--warning)' }, 'B'),
      // Garis unsigned (A di atas y=114, B di bawah y=142, tick angka di y=158)
      svgEl('text', { x: 18, y: 98, 'font-size': 10, 'font-weight': 700, fill: 'var(--text)' }, `Unsigned (SLTU = ${sltu}): ${toU32(a)} ${sltu ? '<' : '≥'} ${toU32(b)}`),
      svgEl('line', { x1: 36, y1: 126, x2: 344, y2: 126, stroke: 'var(--border)', 'stroke-width': 2 }),
      svgEl('text', { x: 36, y: 158, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)', class: 'mono' }, '0'),
      svgEl('text', { x: 190, y: 158, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)', class: 'mono' }, '2³¹'),
      svgEl('text', { x: 344, y: 158, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)', class: 'mono' }, '2³²-1'),
      svgEl('circle', { cx: uxA, cy: 126, r: 5.5, fill: 'var(--primary)' }),
      svgEl('text', { x: uxA, y: 115, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: 'var(--primary)' }, 'A'),
      svgEl('circle', { cx: uxB, cy: 126, r: 5.5, fill: 'var(--warning)' }),
      svgEl('text', { x: uxB, y: 142, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: 'var(--warning)' }, 'B')
    );
    svgHost.replaceChildren(svg);
    narrator.say(`Pola bit A=${toHex(a, 8)}, B=${toHex(b, 8)}: SLT = ${slt} (signed ${toS32(a)} vs ${toS32(b)}), SLTU = ${sltu} (unsigned ${toU32(a)} vs ${toU32(b)}).`);
  }

  el.replaceChildren(
    h('div', { class: 'm04-controls' },
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        'data-testid': 'm04-slt-preset',
        onClick: () => {
          a = 0xFFFFFFFF; b = 1;
          numA.set(a); numB.set(b);
          render();
        },
      }, 'Preset: 0xFFFFFFFF vs 1'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          a = 0x80000000; b = 0;
          numA.set(a); numB.set(b);
          render();
        },
      }, 'Preset: 0x80000000 vs 0'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          a = 0xFFFFFFFF; b = 1;
          numA.set(a); numB.set(b);
          render();
          narrator.say(INIT_MSG);
        },
      }, 'Reset')
    ),
    h('div', { class: 'm04-two-col' },
      h('div', { class: 'm04-panel' }, h('h3', null, 'Nilai A (32-bit)'), hostA),
      h('div', { class: 'm04-panel' }, h('h3', null, 'Nilai B (32-bit)'), hostB)
    ),
    svgHost,
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', marginTop: 'var(--sp-2)' } },
      h('span', { class: 'reg' }, h('span', null, 'SLT'), sltBadge),
      h('span', { class: 'reg' }, h('span', null, 'SLTU'), sltuBadge)
    )
  );
  render();

  return {
    destroy() {
      numA.destroy();
      numB.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
