import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import * as logic from '../../core/logic.js';
import { gateSymbol, gatePorts, signalWire } from '../../ui/gates-svg.js';
import { svgEl } from '../../ui/svg.js';

const GATES = [
  { id: 'not', name: 'NOT', unary: true, fn: (a) => logic.not(a), desc: 'NOT membalik input: 0 menjadi 1, 1 menjadi 0.' },
  { id: 'and', name: 'AND', unary: false, fn: (a, b) => logic.and(a, b), desc: 'AND hanya 1 jika SEMUA input 1.' },
  { id: 'or', name: 'OR', unary: false, fn: (a, b) => logic.or(a, b), desc: 'OR bernilai 1 jika minimal satu input 1.' },
  { id: 'xor', name: 'XOR', unary: false, fn: (a, b) => logic.xor(a, b), desc: 'XOR bernilai 1 jika kedua input berbeda.' },
  { id: 'nand', name: 'NAND', unary: false, fn: (a, b) => logic.nand(a, b), desc: 'NAND adalah kebalikan AND: hanya 0 jika semua input 1.' },
  { id: 'nor', name: 'NOR', unary: false, fn: (a, b) => logic.nor(a, b), desc: 'NOR adalah kebalikan OR: hanya 1 jika semua input 0.' },
];

/**
 * Memasang 6 kartu gerbang dasar interaktif untuk M02 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Gates(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik saklar input A atau B pada kartu gerbang untuk melihat sinyal kabel dan baris tabel kebenaran menyala.'
  );

  const states = Object.fromEntries(GATES.map((g) => [g.id, { a: 0, b: 0 }]));

  function createCard(g) {
    const svgHost = h('div');
    const outBadge = h('span', { class: 'reg', 'data-testid': `m02-gate-${g.id}-out` }, '0');

    const btnA = h('button', {
      type: 'button',
      class: 'btn btn--sm btn--ghost',
      'aria-pressed': 'false',
      'data-testid': `m02-gate-${g.id}-in-a`,
      onClick: () => {
        const st = states[g.id];
        st.a = st.a ? 0 : 1;
        updateCard();
        const out = g.unary ? g.fn(st.a) : g.fn(st.a, st.b);
        narrator.say(`${g.name}: A=${st.a}${g.unary ? '' : `, B=${st.b}`} → Out=${out}. ${g.desc}`);
      },
    }, 'A = 0');

    const btnB = g.unary
      ? null
      : h('button', {
          type: 'button',
          class: 'btn btn--sm btn--ghost',
          'aria-pressed': 'false',
          'data-testid': `m02-gate-${g.id}-in-b`,
          onClick: () => {
            const st = states[g.id];
            st.b = st.b ? 0 : 1;
            updateCard();
            const out = g.fn(st.a, st.b);
            narrator.say(`${g.name}: A=${st.a}, B=${st.b} → Out=${out}. ${g.desc}`);
          },
        }, 'B = 0');

    const rows = g.unary ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    const rowEls = rows.map(([a, b]) => {
      const y = g.unary ? g.fn(a) : g.fn(a, b);
      const tr = h('tr', null,
        h('td', null, String(a)),
        g.unary ? null : h('td', null, String(b)),
        h('td', null, String(y))
      );
      return { tr, a, b };
    });

    const table = h('table', { class: 'm02-tt' },
      h('thead', null,
        h('tr', null, h('th', null, 'A'), g.unary ? null : h('th', null, 'B'), h('th', null, 'Out'))
      ),
      h('tbody', null, rowEls.map((r) => r.tr))
    );

    function updateCard() {
      const st = states[g.id];
      const out = g.unary ? g.fn(st.a) : g.fn(st.a, st.b);
      const p = gatePorts(g.name, 56, 16);

      const svg = svgEl('svg', { viewBox: '0 0 180 76', role: 'img', 'aria-label': `Diagram gerbang ${g.name}` },
        svgEl('title', null, `Gerbang ${g.name}`),
        g.unary
          ? signalWire(`M26,${p.inSingle[1]} H${p.inSingle[0]}`, st.a, { x: 14, y: 34 })
          : [
              signalWire(`M26,${p.inA[1]} H${p.inA[0]}`, st.a, { x: 14, y: 22 }),
              signalWire(`M26,${p.inB[1]} H${p.inB[0]}`, st.b, { x: 14, y: 60 }),
            ],
        signalWire(`M${p.out[0]},${p.out[1]} H152`, out, { x: 140, y: 30 }),
        gateSymbol(g.name, 56, 16, Boolean(out)),
        svgEl('circle', {
          cx: 162, cy: 38, r: 9,
          fill: out ? 'var(--wire-on)' : 'var(--surface-2)',
          stroke: out ? 'var(--warning)' : 'var(--border)',
          'stroke-width': 2,
        })
      );
      svgHost.replaceChildren(svg);

      btnA.textContent = `A = ${st.a}`;
      btnA.className = `btn btn--sm ${st.a ? '' : 'btn--ghost'}`;
      btnA.setAttribute('aria-pressed', st.a ? 'true' : 'false');

      if (btnB) {
        btnB.textContent = `B = ${st.b}`;
        btnB.className = `btn btn--sm ${st.b ? '' : 'btn--ghost'}`;
        btnB.setAttribute('aria-pressed', st.b ? 'true' : 'false');
      }

      outBadge.textContent = String(out);
      for (const r of rowEls) {
        const active = g.unary ? r.a === st.a : (r.a === st.a && r.b === st.b);
        r.tr.classList.toggle('is-active', active);
      }
    }

    updateCard();
    return {
      updateCard,
      card: h('div', { class: 'm02-gate-card' },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
          h('strong', null, g.name),
          h('span', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Out = ', outBadge)
        ),
        svgHost,
        h('div', { style: { display: 'flex', gap: 'var(--sp-2)', flexWrap: 'wrap' } }, btnA, btnB),
        table
      ),
    };
  }

  const cards = GATES.map(createCard);
  const gridHost = h('div', { class: 'm02-gates-grid' }, cards.map((c) => c.card));
  const updateAll = () => { for (const c of cards) c.updateCard(); };

  const btnPreset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      for (const g of GATES) {
        states[g.id].a = 1;
        states[g.id].b = 1;
      }
      updateAll();
      narrator.say('Contoh input (1, 1): NOT = 0, AND = 1, OR = 1, XOR = 0, NAND = 0, NOR = 0.');
    },
  }, 'Contoh: semua input = 1');

  const btnReset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      for (const g of GATES) {
        states[g.id].a = 0;
        states[g.id].b = 0;
      }
      updateAll();
      narrator.clear();
    },
  }, 'Reset');

  el.replaceChildren(
    h('div', { class: 'm02-controls' }, btnPreset, btnReset),
    gridHost
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
