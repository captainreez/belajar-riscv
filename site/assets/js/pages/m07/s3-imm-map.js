import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSegmented, mountSlider } from '../../ui/controls.js';
import { IMM_MAP } from '../../core/isa.js';
import { svgEl } from '../../ui/svg.js';

/**
 * Memasang stage S3 (Visualisasi pengacakan bit immediate B dan J memakai IMM_MAP) untuk M07 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3ImmMap(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah offset genap untuk melihat bagaimana IMM_MAP memetakan bit immediate B/J ke posisi 32-bit instruksi.'
  );

  let fmt = 'B';
  let offset = 8;
  let assembled = true;

  const segHost = h('div');
  const sliderHost = h('div');
  const svgHost = h('div');

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Pilih format immediate B atau J',
    value: fmt,
    options: [
      { value: 'B', label: 'Format B (13-bit)' },
      { value: 'J', label: 'Format J (21-bit)' },
    ],
    onChange: (v) => { fmt = v; render(); },
  });

  const sliderApi = mountSlider(sliderHost, {
    label: 'Offset branch/jump (genap, byte)',
    min: -4096,
    max: 4094,
    step: 2,
    value: offset,
    formatValue: (v) => `${v} byte`,
    onChange: (v) => { offset = v; render(); },
  });

  function render() {
    const bitsWidth = fmt === 'B' ? 13 : 21;
    const mapSegments = IMM_MAP[fmt];
    const uVal = offset >>> 0;

    // Bangun daftar pemetaan bit per-bit langsung dari IMM_MAP
    const mappings = [];
    for (const seg of mapSegments) {
      const len = seg.instHi - seg.instLo + 1;
      for (let k = 0; k < len; k++) {
        mappings.push({
          immBit: seg.immHi - k,
          instBit: seg.instHi - k,
          val: (uVal >>> (seg.immHi - k)) & 1,
        });
      }
    }

    const w = 520;
    const topStartX = 24;
    const topStep = (w - 48) / bitsWidth;
    const instStep = (w - 48) / 32;

    const svg = svgEl('svg', { viewBox: `0 0 ${w} 165`, role: 'img', 'aria-label': `Pemetaan bit immediate format ${fmt}` },
      svgEl('title', null, `Pemetaan bit immediate ${fmt} dari logis ke posisi 32-bit instruksi`),
      svgEl('text', { x: 24, y: 16, 'font-size': 9.5, 'font-weight': 700, fill: 'var(--text)' },
        `Immediate logis ${bitsWidth}-bit (offset = ${offset}, bit [0] = 0 tidak disimpan)`
      ),
      // Baris atas: imm[bitsWidth-1 .. 0]
      ...Array.from({ length: bitsWidth }, (_, idx) => {
        const b = bitsWidth - 1 - idx;
        const x = topStartX + idx * topStep;
        const bv = (uVal >>> b) & 1;
        return [
          svgEl('rect', {
            x, y: 24, width: topStep - 2, height: 24, rx: 3,
            fill: b === 0 ? 'var(--surface-2)' : 'var(--f-imm)',
            stroke: b === 0 ? 'var(--border)' : 'var(--warning)', 'stroke-width': 1.2,
          }),
          svgEl('text', {
            x: x + (topStep - 2) / 2, y: 40, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700,
            fill: b === 0 ? 'var(--text-muted)' : 'var(--field-text)', class: 'mono',
          }, String(bv)),
          svgEl('text', {
            x: x + (topStep - 2) / 2, y: 58, 'text-anchor': 'middle', 'font-size': 7, fill: 'var(--text-muted)', class: 'mono',
          }, String(b)),
        ];
      }),
      // Garis penghubung dari IMM_MAP
      ...(assembled ? mappings.map((m) => {
        const x1 = topStartX + (bitsWidth - 1 - m.immBit) * topStep + (topStep - 2) / 2;
        const x2 = topStartX + (31 - m.instBit) * instStep + (instStep - 1.5) / 2;
        return svgEl('path', {
          d: `M${x1},62 C${x1},90 ${x2},90 ${x2},116`,
          fill: 'none', stroke: 'var(--warning)', 'stroke-width': 1.3, opacity: 0.85,
        });
      }) : []),
      // Baris bawah: 32 bit instruksi
      svgEl('text', { x: 24, y: 110, 'font-size': 9.5, 'font-weight': 700, fill: 'var(--text)' }, 'Posisi 32-bit instruksi (bit 31 .. 0)'),
      ...Array.from({ length: 32 }, (_, idx) => {
        const b = 31 - idx;
        const x = topStartX + idx * instStep;
        const mapped = mappings.find((m) => m.instBit === b);
        return [
          svgEl('rect', {
            x, y: 116, width: instStep - 1.5, height: 22, rx: 2,
            fill: mapped && assembled ? 'var(--f-imm)' : 'var(--surface)',
            stroke: mapped ? 'var(--warning)' : 'var(--border)',
          }),
          svgEl('text', {
            x: x + (instStep - 1.5) / 2, y: 131, 'text-anchor': 'middle', 'font-size': 8,
            fill: mapped && assembled ? 'var(--field-text)' : 'var(--text-muted)', class: 'mono',
          }, mapped ? String(mapped.val) : '·'),
          b % 4 === 0 || b === 31
            ? svgEl('text', { x: x + (instStep - 1.5) / 2, y: 150, 'text-anchor': 'middle', 'font-size': 7, fill: 'var(--text-muted)', class: 'mono' }, String(b))
            : null,
        ];
      })
    );
    svgHost.replaceChildren(svg);
    narrator.say(
      fmt === 'B'
        ? `Format B (offset ${offset}): imm[12] selalu ke bit 31 (tanda), dan imm[11] pergi ke bit 7 — tempat imm[0] pada format S.`
        : `Format J (offset ${offset}): imm[20] di bit 31, lalu imm[19:12] dan imm[11] disusun agar bit register/tanda tetap.`
    );
  }

  el.replaceChildren(
    h('div', { class: 'm07-controls' },
      segHost,
      ...[8, -8, 2048].map((p) =>
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { offset = p; sliderApi.set(p); render(); },
        }, `Preset ${p}`)
      ),
      h('button', {
        type: 'button', class: 'btn btn--sm',
        onClick: () => { assembled = !assembled; render(); },
      }, 'Rakit / Bongkar')
    ),
    sliderHost,
    svgHost
  );
  render();

  return {
    destroy() {
      segApi.destroy();
      sliderApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
