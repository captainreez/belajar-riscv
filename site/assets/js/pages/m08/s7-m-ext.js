import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { toHex, toS32, toU32 } from '../../core/bits.js';

const M_OPS = ['mul', 'mulh', 'mulhsu', 'mulhu', 'div', 'divu', 'rem', 'remu'];

/**
 * Memasang stage S7 (Kalkulator Ekstensi M 64-bit perkalian & pembagian termasuk bagi-nol tanpa trap) untuk M08 S7.
 * @param {HTMLElement} el - Kontainer stage S7.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS7MExt(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih operasi ekstensi M (mul*/div*/rem*) atau uji kasus khusus seperti pembagian dengan nol.'
  );

  let op = 'mul';
  let a = 7;
  let b = 3;

  const inA = h('input', {
    type: 'number', class: 'input mono', value: String(a), style: { width: '140px' },
    'aria-label': 'Operan A kalkulator M', 'data-testid': 'm08-m-a',
    onInput: (ev) => { const v = Number(ev.target.value); if (Number.isFinite(v)) { a = Math.trunc(v); render(); } },
  });
  const inB = h('input', {
    type: 'number', class: 'input mono', value: String(b), style: { width: '140px' },
    'aria-label': 'Operan B kalkulator M', 'data-testid': 'm08-m-b',
    onInput: (ev) => { const v = Number(ev.target.value); if (Number.isFinite(v)) { b = Math.trunc(v); render(); } },
  });

  const resHex = h('strong', { class: 'mono', 'data-testid': 'm08-m-result' }, '0x00000015');
  const decSpan = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } });
  const mul64Box = h('div', { class: 'm08-panel', hidden: true });

  const opBtns = M_OPS.map((m) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${m === op ? '' : 'btn--ghost'}`,
      'aria-pressed': m === op ? 'true' : 'false',
      'data-testid': `m08-m-${m}`,
      onClick: () => { op = m; render(); },
    }, m)
  );

  function runInstruction(mn, va, vb) {
    const prog = assemble(`li a1, ${toS32(va)}\nli a2, ${toS32(vb)}\n${mn} a0, a1, a2`);
    const cpu = createCPU({ program: prog });
    for (let i = 0; i < 10; i++) {
      const r = cpu.step();
      if (r.status === 'end-of-text' || r.status === 'exit') break;
    }
    return cpu.state.regs[10] >>> 0;
  }

  function render() {
    opBtns.forEach((btn, idx) => {
      const act = M_OPS[idx] === op;
      btn.className = `btn btn--sm ${act ? '' : 'btn--ghost'}`;
      btn.setAttribute('aria-pressed', act ? 'true' : 'false');
    });

    const out = runInstruction(op, a, b);
    resHex.textContent = toHex(out, 8);
    const isUnsigned = op.endsWith('u');
    decSpan.textContent = isUnsigned
      ? `Unsigned: ${toU32(out)}`
      : `Signed: ${toS32(out)} | Unsigned: ${toU32(out)}`;

    if (op.startsWith('mul')) {
      mul64Box.hidden = false;
      const ba = op === 'mulhu' ? BigInt(toU32(a)) : BigInt(toS32(a));
      const bb = (op === 'mulhu' || op === 'mulhsu') ? BigInt(toU32(b)) : BigInt(toS32(b));
      const prod = BigInt.asUintN(64, ba * bb);
      const hi32 = Number((prod >> 32n) & 0xFFFFFFFFn) >>> 0;
      const lo32 = Number(prod & 0xFFFFFFFFn) >>> 0;
      mul64Box.replaceChildren(
        h('strong', null, 'Hasil 64-bit penuh:'),
        h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } },
          `Atas [63:32] (${op === 'mul' ? 'mulh*' : op}): ${toHex(hi32, 8)}  |  Bawah [31:0] (mul): ${toHex(lo32, 8)}`
        )
      );
    } else {
      mul64Box.hidden = true;
    }

    if ((op === 'div' || op === 'divu' || op === 'rem' || op === 'remu') && toS32(b) === 0) {
      narrator.say(`Tidak ada trap! Di RISC-V, ${op} ${toS32(a)} / 0 terdefinisi menghasilkan ${toHex(out, 8)} (${toS32(out)}).`, 'ok');
    } else {
      narrator.say(`${op}(${toS32(a)}, ${toS32(b)}) = ${toHex(out, 8)} (${isUnsigned ? toU32(out) : toS32(out)}).`);
    }
  }

  const loadCase = (nextOp, va, vb) => {
    op = nextOp; a = va; b = vb;
    inA.value = String(va); inB.value = String(vb);
    render();
  };

  el.replaceChildren(
    h('div', { class: 'm08-controls', role: 'group', 'aria-label': 'Pilih operasi ekstensi M' }, ...opBtns),
    h('div', { class: 'm08-controls' },
      h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-sm)' } }, 'A:', inA),
      h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-sm)' } }, 'B:', inB),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => loadCase('div', 7, 0) }, 'Kasus: div 7 / 0'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => loadCase('rem', 7, 0) }, 'Kasus: rem 7 / 0'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => loadCase('div', -2147483648, -1) }, 'Kasus: −2³¹ / −1'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => loadCase('div', -7, 2) }, 'Kasus: −7 / 2')
    ),
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center', marginBottom: 'var(--sp-2)' } },
      h('span', { class: 'reg' }, h('span', null, 'Result'), resHex),
      decSpan
    ),
    mul64Box
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
