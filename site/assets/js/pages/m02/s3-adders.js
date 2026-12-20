import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountTabs } from '../../ui/tabs.js';
import { mountStepper } from '../../ui/stepper.js';
import * as logic from '../../core/logic.js';
import { gateSymbol, gatePorts, signalWire } from '../../ui/gates-svg.js';
import { svgEl } from '../../ui/svg.js';

function junctionDot(cx, cy, value) {
  return svgEl('circle', {
    cx, cy, r: 3.2,
    fill: value ? 'var(--wire-on)' : 'var(--wire-off)',
  });
}

/**
 * Memasang stage S3 (Half Adder & Full Adder dengan penelusuran gerbang & tabel kebenaran sinkron) untuk M02 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Adders(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih tab Half Adder atau Full Adder, lalu ubah bit input atau telusuri langkah gerbangnya.'
  );

  let mode = 'ha';
  let a = 1;
  let b = 1;
  let cin = 0;
  let haStep = 2;
  let faStep = 3;

  const tabsHost = h('div');
  const haDiagramHost = h('div');
  const faDiagramHost = h('div');
  const haStepperHost = h('div');
  const faStepperHost = h('div');
  const haPanel = h('div', null, haDiagramHost, h('div', { style: { marginTop: 'var(--sp-3)' } }, haStepperHost));
  const faPanel = h('div', null, faDiagramHost, h('div', { style: { marginTop: 'var(--sp-3)' } }, faStepperHost));

  function buildTruthTable(isFull) {
    const combos = isFull
      ? [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]]
      : [[0, 0], [0, 1], [1, 0], [1, 1]];
    return h('table', { class: 'm02-tt' },
      h('thead', null,
        h('tr', null,
          h('th', null, 'A'),
          h('th', null, 'B'),
          isFull ? h('th', null, 'Cin') : null,
          h('th', null, 'Sum'),
          h('th', null, 'Cout')
        )
      ),
      h('tbody', null,
        combos.map(([ia, ib, icin = 0]) => {
          const r = isFull ? logic.fullAdder(ia, ib, icin) : logic.halfAdder(ia, ib);
          const active = ia === a && ib === b && (!isFull || icin === cin);
          return h('tr', { class: active ? 'is-active' : '' },
            h('td', null, String(ia)),
            h('td', null, String(ib)),
            isFull ? h('td', null, String(icin)) : null,
            h('td', null, String(r.sum)),
            h('td', null, String(r.cout))
          );
        })
      )
    );
  }

  function renderHalfAdder() {
    const { sum, cout } = logic.halfAdder(a, b);
    const px = gatePorts('XOR', 90, 18);
    const pa = gatePorts('AND', 90, 76);

    const svg = svgEl('svg', { viewBox: '0 0 280 135', role: 'img', 'aria-label': 'Diagram gerbang Half Adder' },
      svgEl('title', null, 'Half Adder dari XOR dan AND'),
      // Cabang A: ke XOR1.inA dan AND1.inA
      signalWire(`M22,${px.inA[1]} H${px.inA[0]}`, a, { x: 10, y: 24 }),
      signalWire(`M48,${px.inA[1]} V${pa.inA[1]} H${pa.inA[0]}`, a),
      junctionDot(48, px.inA[1], a),
      // Cabang B: ke XOR1.inB dan AND1.inB
      signalWire(`M22,${px.inB[1]} H${px.inB[0]}`, b, { x: 10, y: 64 }),
      signalWire(`M64,${px.inB[1]} V${pa.inB[1]} H${pa.inB[0]}`, b),
      junctionDot(64, px.inB[1], b),
      // Output
      signalWire(`M${px.out[0]},${px.out[1]} H236`, sum, { x: 244, y: 44 }),
      signalWire(`M${pa.out[0]},${pa.out[1]} H236`, cout, { x: 244, y: 102 }),
      // Simbol gerbang
      gateSymbol('XOR', 90, 18, haStep >= 1 && Boolean(sum)),
      gateSymbol('AND', 90, 76, haStep >= 2 && Boolean(cout)),
      svgEl('text', { x: 192, y: 32, 'font-size': 10, fill: 'var(--text)' }, 'Sum'),
      svgEl('text', { x: 192, y: 90, 'font-size': 10, fill: 'var(--text)' }, 'Cout')
    );

    haDiagramHost.replaceChildren(
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--sp-3)', alignItems: 'center' } },
        h('div', null,
          svg,
          h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginTop: 'var(--sp-2)' } },
            `${a} + ${b} = ${(cout << 1) | sum} (${cout}${sum}₂) → Sum = ${sum}, Cout = ${cout}`
          )
        ),
        buildTruthTable(false)
      )
    );
  }

  function renderFullAdder() {
    const xor1 = logic.xor(a, b);
    const and1 = logic.and(a, b);
    const sum = logic.xor(xor1, cin);
    const and2 = logic.and(xor1, cin);
    const cout = logic.or(and1, and2);

    const pX1 = gatePorts('XOR', 76, 16);
    const pA1 = gatePorts('AND', 76, 122);
    const pX2 = gatePorts('XOR', 186, 24);
    const pA2 = gatePorts('AND', 186, 78);
    const pOr = gatePorts('OR', 278, 100);

    const svg = svgEl('svg', { viewBox: '0 0 420 185', role: 'img', 'aria-label': 'Diagram gerbang Full Adder' },
      svgEl('title', null, 'Full Adder dari dua Half Adder dan satu OR'),
      // Input A -> XOR1.inA & cabang vertikal di x=38 ke AND1.inA
      signalWire(`M18,${pX1.inA[1]} H${pX1.inA[0]}`, a, { x: 8, y: 22 }),
      signalWire(`M38,${pX1.inA[1]} V${pA1.inA[1]} H${pA1.inA[0]}`, a),
      junctionDot(38, pX1.inA[1], a),
      // Input B -> XOR1.inB & cabang vertikal di x=54 ke AND1.inB
      signalWire(`M18,${pX1.inB[1]} H${pX1.inB[0]}`, b, { x: 8, y: 62 }),
      signalWire(`M54,${pX1.inB[1]} V${pA1.inB[1]} H${pA1.inB[0]}`, b),
      junctionDot(54, pX1.inB[1], b),
      // Input Cin lewat koridor tengah y=96 -> bercabang di x=150 ke XOR2.inB & AND2.inB
      signalWire('M18,96 H150', cin, { x: 6, y: 112 }),
      signalWire(`M150,96 V${pX2.inB[1]} H${pX2.inB[0]}`, cin),
      signalWire(`M150,96 V${pA2.inB[1]} H${pA2.inB[0]}`, cin),
      junctionDot(150, 96, cin),
      // Output XOR1 -> XOR2.inA & bercabang di x=168 ke AND2.inA
      signalWire(`M${pX1.out[0]},${pX1.out[1]} H142 V${pX2.inA[1]} H${pX2.inA[0]}`, xor1),
      signalWire(`M168,${pX2.inA[1]} V${pA2.inA[1]} H${pA2.inA[0]}`, xor1),
      junctionDot(168, pX2.inA[1], xor1),
      // Output AND2 -> OR.inA, Output AND1 (di bawah AND2) -> OR.inB
      signalWire(`M${pA2.out[0]},${pA2.out[1]} H256 V${pOr.inA[1]} H${pOr.inA[0]}`, and2),
      signalWire(`M${pA1.out[0]},${pA1.out[1]} H256 V${pOr.inB[1]} H${pOr.inB[0]}`, and1),
      // Output Sum & Cout
      signalWire(`M${pX2.out[0]},${pX2.out[1]} H372`, sum, { x: 380, y: pX2.out[1] + 4 }),
      signalWire(`M${pOr.out[0]},${pOr.out[1]} H372`, cout, { x: 380, y: pOr.out[1] + 4 }),
      // Simbol gerbang digambar di atas ujung port agar rapat
      gateSymbol('XOR', 76, 16, faStep >= 1 && Boolean(xor1)),
      gateSymbol('AND', 76, 122, faStep >= 1 && Boolean(and1)),
      gateSymbol('XOR', 186, 24, faStep >= 2 && Boolean(sum)),
      gateSymbol('AND', 186, 78, faStep >= 2 && Boolean(and2)),
      gateSymbol('OR', 278, 100, faStep >= 3 && Boolean(cout)),
      svgEl('text', { x: 344, y: 38, 'font-size': 10, fill: 'var(--text)' }, 'Sum'),
      svgEl('text', { x: 344, y: 112, 'font-size': 10, fill: 'var(--text)' }, 'Cout')
    );

    faDiagramHost.replaceChildren(
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--sp-3)', alignItems: 'center' } },
        h('div', null,
          svg,
          h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginTop: 'var(--sp-2)' } },
            `${a} + ${b} + ${cin} = ${(cout << 1) | sum} (${cout}${sum}₂) → Sum = ${sum}, Cout = ${cout}`
          )
        ),
        buildTruthTable(true)
      )
    );
  }

  function refresh() {
    renderHalfAdder();
    renderFullAdder();
    const res = mode === 'fa' ? logic.fullAdder(a, b, cin) : logic.halfAdder(a, b);
    narrator.say(
      mode === 'fa'
        ? `Full Adder: ${a} + ${b} + ${cin} = ${res.cout}${res.sum}₂ → Sum = ${res.sum}, Carry = ${res.cout}.`
        : `Half Adder: ${a} + ${b} → Sum = ${res.sum}, Cout = ${res.cout}.`
    );
  }

  const tabsApi = mountTabs(tabsHost, {
    ariaLabel: 'Pilih jenis adder',
    tabs: [
      { id: 'ha', label: 'Half Adder', content: haPanel },
      { id: 'fa', label: 'Full Adder', content: faPanel },
    ],
    onChange: (id) => { mode = id; refresh(); },
  });

  const haStepper = mountStepper(haStepperHost, {
    total: 3,
    autoplayMs: 650,
    label: (i) => `Telusuri gerbang: tahap ${i}/2`,
    onStep: (i) => { haStep = i; renderHalfAdder(); },
  });
  haStepper.goto(2);

  const faStepper = mountStepper(faStepperHost, {
    total: 4,
    autoplayMs: 650,
    label: (i) => `Telusuri gerbang: tahap ${i}/3`,
    onStep: (i) => { faStep = i; renderFullAdder(); },
  });
  faStepper.goto(3);

  const btnA = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { a = a ? 0 : 1; btnA.textContent = `A = ${a}`; refresh(); } }, `A = ${a}`);
  const btnB = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { b = b ? 0 : 1; btnB.textContent = `B = ${b}`; refresh(); } }, `B = ${b}`);
  const btnCin = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { cin = cin ? 0 : 1; btnCin.textContent = `Cin = ${cin}`; refresh(); } }, `Cin = ${cin}`);

  el.replaceChildren(
    h('div', { class: 'm02-controls' },
      btnA, btnB, btnCin,
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          a = 1; b = 1; cin = 1; mode = 'fa'; tabsApi.activate('fa');
          btnA.textContent = 'A = 1'; btnB.textContent = 'B = 1'; btnCin.textContent = 'Cin = 1';
          refresh();
        },
      }, 'Contoh: 1 + 1 + 1'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          a = 1; b = 1; cin = 0; haStep = 2; faStep = 3;
          haStepper.goto(2); faStepper.goto(3);
          btnA.textContent = 'A = 1'; btnB.textContent = 'B = 1'; btnCin.textContent = 'Cin = 0';
          refresh(); narrator.clear();
        },
      }, 'Reset')
    ),
    tabsHost
  );
  refresh();

  return {
    destroy() {
      tabsApi.destroy();
      haStepper.destroy();
      faStepper.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
