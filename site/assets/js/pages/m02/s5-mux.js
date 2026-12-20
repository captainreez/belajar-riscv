import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mux } from '../../core/logic.js';
import { muxTrapezium, signalWire } from '../../ui/gates-svg.js';
import { svgEl } from '../../ui/svg.js';

const INPUTS_4 = ['0x00000010', '0x0000002A', '0xCAFEBABE', '0x12345678'];

/**
 * Memasang stage S5 (Multiplexer 2:1 dan 4:1 bentuk trapesium) untuk M02 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Mux(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah sinyal select untuk meneruskan tepat satu jalur masukan ke output.'
  );

  let sel2 = 0;
  let sel4 = 0;

  const svgHost = h('div');
  const sel4Select = h('select', {
    class: 'input',
    style: { width: 'auto', maxWidth: '100%' },
    'aria-label': 'Pilih sinyal select Mux 4:1',
    'data-testid': 'm02-mux4-sel',
    onChange: (ev) => {
      sel4 = Number(ev.target.value);
      render();
      narrator.say(`Mux 4:1 select = ${sel4} (${sel4.toString(2).padStart(2, '0')}₂) → output meneruskan Input ${sel4} (${INPUTS_4[sel4]}).`);
    },
  },
    INPUTS_4.map((v, i) => h('option', { value: String(i) }, `sel ${i} (${i.toString(2).padStart(2, '0')}₂): ${v}`))
  );

  const out4Span = h('strong', { class: 'mono', 'data-testid': 'm02-mux4-out' }, INPUTS_4[0]);

  function render() {
    const out4 = mux(sel4, INPUTS_4);
    out4Span.textContent = out4;

    const svg = svgEl('svg', { viewBox: '0 0 430 160', role: 'img', 'aria-label': 'Diagram Multiplexer 2:1 dan 4:1' },
      svgEl('title', null, 'Multiplexer 2:1 dan 4:1'),
      // Mux 2:1 di kiri
      signalWire('M14,44 H54', sel2 === 0 ? 1 : 0),
      signalWire('M14,86 H54', sel2 === 1 ? 1 : 0),
      svgEl('text', { x: 14, y: 38, 'font-size': 9, fill: 'var(--text)' }, 'rs2'),
      svgEl('text', { x: 14, y: 80, 'font-size': 9, fill: 'var(--text)' }, 'imm'),
      muxTrapezium(54, 28, 44, 74, '2:1'),
      signalWire('M98,65 H138', 1),
      svgEl('text', { x: 118, y: 58, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)' }, sel2 === 0 ? 'rs2' : 'imm'),
      svgEl('text', { x: 76, y: 120, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--control)' }, `sel=${sel2}`),
      // Pembatas vertikal halus
      svgEl('line', { x1: 152, y1: 18, x2: 152, y2: 142, stroke: 'var(--border)', 'stroke-dasharray': '3 3' }),
      // Mux 4:1 di kanan (berjarak aman dari output Mux 2:1)
      ...[0, 1, 2, 3].map((i) => [
        signalWire(`M234,${28 + i * 24} H286`, sel4 === i ? 1 : 0),
        svgEl('text', { x: 228, y: 31 + i * 24, 'text-anchor': 'end', 'font-size': 8.5, fill: 'var(--text)', class: 'mono' }, INPUTS_4[i]),
      ]),
      muxTrapezium(286, 18, 48, 96, '4:1'),
      signalWire('M334,66 H404', 1),
      svgEl('text', { x: 369, y: 58, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--warning)', class: 'mono' }, out4),
      svgEl('text', { x: 310, y: 134, 'text-anchor': 'middle', 'font-size': 9.5, fill: 'var(--control)' }, `sel=${sel4.toString(2).padStart(2, '0')}₂`)
    );

    svgHost.replaceChildren(svg);
  }

  el.replaceChildren(
    h('div', { class: 'm02-controls' },
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          sel2 = sel2 ? 0 : 1;
          render();
          narrator.say(`Mux 2:1 select = ${sel2} memilih jalur ${sel2 === 0 ? 'register rs2' : 'immediate'}.`);
        },
      }, 'Toggle Mux 2:1 (ALUSrc)'),
      sel4Select,
      h('span', { class: 'reg' }, h('span', null, 'Out 4:1'), out4Span),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { sel4 = 2; sel4Select.value = '2'; render(); narrator.say(`Contoh: select = 2 memilih ${INPUTS_4[2]}.`); },
      }, 'Contoh: pilih Input 2'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { sel2 = 0; sel4 = 0; sel4Select.value = '0'; render(); narrator.clear(); },
      }, 'Reset')
    ),
    svgHost,
    h('div', { class: 'callout callout--info', style: { marginTop: 'var(--sp-3)' } },
      h('div', null,
        h('div', { class: 'callout__title' }, 'Menuju Datapath (M14)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Di M14 kamu akan melihat mux ALUSrc memilih antara nilai register rs2 dan immediate 32-bit.')
      )
    )
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
