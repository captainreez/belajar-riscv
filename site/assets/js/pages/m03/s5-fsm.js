import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { svgEl } from '../../ui/svg.js';

const LABELS = ['00', '01', '10', '11'];

/**
 * Memasang stage S5 (FSM penghitung 2-bit jenuh) untuk M03 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Fsm(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Naik (+1) atau Turun (-1) untuk mengamati transisi keadaan FSM 2-bit jenuh.'
  );

  let state = 0;
  const svgHost = h('div');
  const stateBadge = h('strong', { class: 'mono' }, '00 (0)');

  function render() {
    stateBadge.textContent = `${LABELS[state]} (${state})`;
    const xs = [60, 145, 230, 315];

    const svg = svgEl('svg', { viewBox: '0 0 375 138', role: 'img', 'aria-label': 'Diagram FSM penghitung 2-bit jenuh' },
      svgEl('title', null, 'FSM 2-bit jenuh: 00, 01, 10, 11'),
      svgEl('defs', null,
        svgEl('marker', { id: 'm03-arr-up', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
          svgEl('path', { d: 'M0,1 L9,5 L0,9 z', fill: 'var(--success)' })
        ),
        svgEl('marker', { id: 'm03-arr-dn', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
          svgEl('path', { d: 'M0,1 L9,5 L0,9 z', fill: 'var(--text-muted)' })
        )
      ),
      // Loop jenuh di 00 (-1) dan 11 (+1)
      svgEl('path', {
        d: `M${xs[0] - 18},50 C14,22 14,98 ${xs[0] - 18},70`,
        fill: 'none', stroke: 'var(--text-muted)', 'stroke-width': 1.6, 'stroke-dasharray': '3 2', 'marker-end': 'url(#m03-arr-dn)',
      }),
      svgEl('text', { x: 18, y: 63, 'font-size': 8.5, fill: 'var(--text-muted)' }, '-1'),
      svgEl('path', {
        d: `M${xs[3] + 18},50 C361,22 361,98 ${xs[3] + 18},70`,
        fill: 'none', stroke: 'var(--success)', 'stroke-width': 1.8, 'marker-end': 'url(#m03-arr-up)',
      }),
      svgEl('text', { x: 356, y: 63, 'font-size': 8.5, fill: 'var(--success)' }, '+1'),
      // Panah transisi naik (atas) dan turun (bawah)
      ...[0, 1, 2].map((i) => [
        svgEl('path', {
          d: `M${xs[i] + 14},42 Q${(xs[i] + xs[i + 1]) / 2},18 ${xs[i + 1] - 16},40`,
          fill: 'none', stroke: 'var(--success)', 'stroke-width': 2, 'marker-end': 'url(#m03-arr-up)',
        }),
        svgEl('text', { x: (xs[i] + xs[i + 1]) / 2, y: 20, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--success)' }, '+1'),
        svgEl('path', {
          d: `M${xs[i + 1] - 14},78 Q${(xs[i] + xs[i + 1]) / 2},102 ${xs[i] + 16},80`,
          fill: 'none', stroke: 'var(--text-muted)', 'stroke-width': 1.8, 'stroke-dasharray': '3 2', 'marker-end': 'url(#m03-arr-dn)',
        }),
        svgEl('text', { x: (xs[i] + xs[i + 1]) / 2, y: 112, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text-muted)' }, '-1'),
      ]),
      // Simpul 4 keadaan
      ...xs.map((cx, i) => {
        const active = i === state;
        return svgEl('g', null,
          svgEl('circle', {
            cx, cy: 60, r: 22,
            fill: active ? 'var(--f-imm)' : 'var(--surface)',
            stroke: active ? 'var(--warning)' : 'var(--border)',
            'stroke-width': active ? 3 : 1.5,
          }),
          svgEl('text', {
            x: cx, y: 64,
            'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700,
            fill: active ? 'var(--field-text)' : 'var(--text)',
            class: 'mono',
          }, LABELS[i])
        );
      })
    );
    svgHost.replaceChildren(svg);
  }

  el.replaceChildren(
    h('div', { class: 'm03-controls' },
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        onClick: () => {
          const prev = state;
          state = Math.min(3, state + 1);
          render();
          narrator.say(
            prev === 3
              ? 'Jenuh di keadaan maksimum 11 — tetap di 11 walau input +1.'
              : `Transisi naik: ${LABELS[prev]} → ${LABELS[state]}.`
          );
        },
      }, 'Naik (+1)'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          const prev = state;
          state = Math.max(0, state - 1);
          render();
          narrator.say(
            prev === 0
              ? 'Jenuh di keadaan minimum 00 — tetap di 00 walau input -1.'
              : `Transisi turun: ${LABELS[prev]} → ${LABELS[state]}.`
          );
        },
      }, 'Turun (-1)'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          state = 3;
          render();
          narrator.say('Keadaan 11 (jenuh atas): di M16 nanti keadaan ini berarti "Strongly Taken".');
        },
      }, 'Contoh: jenuh 11'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => { state = 0; render(); narrator.clear(); },
      }, 'Reset'),
      h('span', { class: 'reg' }, h('span', null, 'State'), stateBadge)
    ),
    svgHost,
    h('div', { class: 'callout callout--info', style: { marginTop: 'var(--sp-3)' } },
      h('div', null,
        h('div', { class: 'callout__title' }, 'Menuju Prediktor Cabang (M16)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'FSM 2-bit jenuh ini akan muncul lagi sebagai prediktor cabang 2-bit di M16.')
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
