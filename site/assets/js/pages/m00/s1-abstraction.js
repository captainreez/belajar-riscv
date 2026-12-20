import { h, on } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { encode, fieldsOf } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';
import { svgEl } from '../../ui/svg.js';
import { not } from '../../core/logic.js';

const PROGRAM_SPEC = [
  { asm: 'lw t0, 0(s0)', spec: { mnemonic: 'lw', rd: 5, rs1: 8, imm: 0 }, fmt: 'I', gold: false },
  { asm: 'lw t1, 4(s0)', spec: { mnemonic: 'lw', rd: 6, rs1: 8, imm: 4 }, fmt: 'I', gold: false },
  { asm: 'add t2, t0, t1', spec: { mnemonic: 'add', rd: 7, rs1: 5, rs2: 6 }, fmt: 'R', gold: true },
  { asm: 'sw t2, 8(s0)', spec: { mnemonic: 'sw', rs1: 8, rs2: 7, imm: 8 }, fmt: 'S', gold: false },
];

const LAYERS = [
  { id: 'c', name: '1. Aplikasi / C', narration: 'Di lapisan C, kamu menulis ekspresi c = a + b; tanpa memikirkan register.' },
  { id: 'asm', name: '2. Assembly RISC-V', narration: 'Di lapisan assembly, + menjadi instruksi add yang memakai register t0 dan t1.' },
  { id: 'mc', name: '3. Machine code', narration: 'Encoder mengubah add t2, t0, t1 menjadi 32 bit nyata: 0x006283B3.' },
  { id: 'uarch', name: '4. Mikroarsitektur', narration: 'Di mikroarsitektur, kontrol mengarahkan isi t0 dan t1 melewati unit ALU untuk dijumlahkan.' },
  { id: 'logic', name: '5. Rangkaian logika', narration: 'ALU memakai rantai 32 kotak full adder agar seluruh 32 bit dijumlahkan sekaligus.' },
  { id: 'gate', name: '6. Gerbang', narration: 'Setiap full adder disusun dari gerbang logika XOR, AND, dan OR.' },
  { id: 'transistor', name: '7. Transistor', narration: 'Di lapisan paling bawah, gerbang dibangun dari saklar transistor pMOS dan nMOS.' },
];

/**
 * Memasang visual Menara Abstraksi 7 lapis untuk M00 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Abstraction(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(scene?.querySelector('[data-narrator]'), LAYERS[0].narration);
  let activeIdx = 0;
  let cmosIn = 0;
  const offs = [];

  const encodedRows = PROGRAM_SPEC.map((row) => {
    const enc = encode(row.spec);
    return {
      ...row,
      hex: enc.ok ? toHex(enc.word, 8) : '0x00000000',
      fields: enc.ok ? fieldsOf(enc.word, row.fmt) : [],
    };
  });

  const btnPrev = h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm00-layer-prev' }, 'Naik ▲');
  const btnNext = h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm00-layer-next' }, 'Turun satu lapis ▼');
  const btnPreset = h('button', { type: 'button', class: 'btn btn--ghost btn--sm' }, 'Contoh: langsung ke Machine code');
  const btnReset = h('button', { type: 'button', class: 'btn btn--ghost btn--sm' }, 'Reset');

  const layerBtns = LAYERS.map((l, i) => {
    const btn = h('button', {
      type: 'button',
      class: 'm00-layer-btn',
      onClick: () => selectLayer(i, true, false),
    }, l.name);
    return btn;
  });
  const layerBtnsHost = h('div', { class: 'm00-layers', role: 'group', 'aria-label': 'Daftar tujuh lapisan abstraksi' }, layerBtns);
  const detailHost = h('div', { class: 'm00-detail' });

  function renderCmosDiagram() {
    const wrap = h('div');
    const svgHost = h('div');
    const toggleBtn = h('button', { type: 'button', class: 'btn btn--ghost btn--sm' }, `Ubah Input CMOS (sekarang ${cmosIn})`);

    const drawCmos = () => {
      const out = not(cmosIn);
      const pClosed = cmosIn === 0;
      const nClosed = cmosIn === 1;
      toggleBtn.textContent = `Ubah Input CMOS (sekarang ${cmosIn})`;
      svgHost.replaceChildren(
        svgEl('svg', { viewBox: '0 0 260 155', role: 'img', 'aria-label': 'Diagram inverter CMOS dua transistor' },
          svgEl('title', null, 'Inverter CMOS'),
          svgEl('desc', null, 'Transistor pMOS di atas dan nMOS di bawah bekerja berlawanan'),
          svgEl('text', { x: 130, y: 16, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--text)' }, 'VDD (1)'),
          svgEl('line', { x1: 130, y1: 22, x2: 130, y2: 40, stroke: pClosed ? 'var(--wire-on)' : 'var(--wire-off)', 'stroke-width': 3 }),
          svgEl('rect', { x: 90, y: 40, width: 80, height: 28, rx: 6, fill: pClosed ? 'var(--wire-on)' : 'var(--surface-2)', stroke: 'var(--border)' }),
          svgEl('text', { x: 130, y: 58, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: pClosed ? 'var(--field-text)' : 'var(--text)' }, `pMOS (${pClosed ? 'TUTUP' : 'BUKA'})`),
          svgEl('line', { x1: 130, y1: 68, x2: 130, y2: 92, stroke: 'var(--wire-on)', 'stroke-width': 2.5 }),
          svgEl('line', { x1: 130, y1: 80, x2: 210, y2: 80, stroke: out ? 'var(--wire-on)' : 'var(--wire-off)', 'stroke-width': 3 }),
          svgEl('circle', { cx: 222, cy: 80, r: 10, fill: out ? 'var(--wire-on)' : 'var(--surface-2)', stroke: 'var(--border)' }),
          svgEl('text', { x: 222, y: 84, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: out ? 'var(--field-text)' : 'var(--text)' }, String(out)),
          svgEl('rect', { x: 90, y: 92, width: 80, height: 28, rx: 6, fill: nClosed ? 'var(--wire-on)' : 'var(--surface-2)', stroke: 'var(--border)' }),
          svgEl('text', { x: 130, y: 110, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: nClosed ? 'var(--field-text)' : 'var(--text)' }, `nMOS (${nClosed ? 'TUTUP' : 'BUKA'})`),
          svgEl('line', { x1: 130, y1: 120, x2: 130, y2: 138, stroke: nClosed ? 'var(--wire-on)' : 'var(--wire-off)', 'stroke-width': 3 }),
          svgEl('text', { x: 130, y: 150, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--text)' }, 'GND (0)'),
          svgEl('text', { x: 24, y: 84, 'font-size': 12, 'font-weight': 700, fill: 'var(--text)' }, `In = ${cmosIn}`)
        )
      );
    };

    toggleBtn.addEventListener('click', () => {
      cmosIn = cmosIn ? 0 : 1;
      drawCmos();
      narrator.say(`Input transistor = ${cmosIn} → ${cmosIn ? 'nMOS menutup ke GND, output = 0' : 'pMOS menutup ke VDD, output = 1'}.`, 'ok');
    });

    drawCmos();
    wrap.append(toggleBtn, svgHost);
    return wrap;
  }

  function renderDetail() {
    const layer = LAYERS[activeIdx];
    const title = h('h3', { 'data-testid': 'm00-layer-title', style: { marginBottom: 'var(--sp-2)' } }, layer.name);
    let body = null;

    if (layer.id === 'c') {
      body = h('div', { class: 'm00-code-box' },
        h('span', null, 'int c = a '),
        h('span', { class: 'm00-gold' }, '+'),
        h('span', null, ' b;')
      );
    } else if (layer.id === 'asm') {
      body = h('div', { class: 'm00-code-box' },
        h('div', null, 'lw t0, 0(s0)'),
        h('div', null, 'lw t1, 4(s0)'),
        h('div', null, h('span', { class: 'm00-gold' }, 'add'), ' t2, t0, t1'),
        h('div', null, 'sw t2, 8(s0)')
      );
    } else if (layer.id === 'mc') {
      body = h('div', null,
        encodedRows.map((row) =>
          h('div', { class: 'm00-mc-row' },
            h('code', { class: row.gold ? 'm00-gold' : '' }, row.hex),
            h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, row.asm),
            row.gold
              ? h('div', { class: 'bitrow__legend' },
                  row.fields.map((f) =>
                    h('span', {
                      class: `bitrow__tag bitrow__tag--${f.name.replace(/[^a-z0-9]/gi, '')}`,
                      style: (f.name === 'funct3' || f.name === 'funct7') ? { outline: '2px solid var(--wire-on)' } : null,
                    }, `${f.name}=${f.value}`)
                  )
                )
              : null
          )
        )
      );
    } else if (layer.id === 'uarch') {
      body = svgEl('svg', { viewBox: '0 0 280 110', role: 'img', 'aria-label': 'Thumbnail datapath mikroarsitektur' },
        svgEl('title', null, 'Jalur mikroarsitektur'),
        svgEl('rect', { x: 10, y: 25, width: 65, height: 60, rx: 6, fill: 'var(--surface-2)', stroke: 'var(--border)' }),
        svgEl('text', { x: 42, y: 58, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--text)' }, 'Register'),
        svgEl('line', { x1: 75, y1: 42, x2: 120, y2: 42, stroke: 'var(--wire-on)', 'stroke-width': 3 }),
        svgEl('line', { x1: 75, y1: 68, x2: 120, y2: 68, stroke: 'var(--wire-on)', 'stroke-width': 3 }),
        svgEl('rect', { x: 120, y: 22, width: 70, height: 66, rx: 8, fill: 'var(--wire-on)', stroke: 'var(--field-text)' }),
        svgEl('text', { x: 155, y: 58, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'var(--field-text)' }, 'ALU (+)'),
        svgEl('line', { x1: 190, y1: 55, x2: 265, y2: 55, stroke: 'var(--wire-on)', 'stroke-width': 3 }),
        svgEl('text', { x: 230, y: 46, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--text)' }, 'Hasil → t2')
      );
    } else if (layer.id === 'logic') {
      body = h('div', { class: 'm00-code-box' },
        h('p', { style: { marginBottom: 'var(--sp-2)' } }, 'Rantai 32 kotak Full Adder (bit 0 sampai bit 31):'),
        h('div', { style: { display: 'flex', gap: '4px', flexWrap: 'wrap' } },
          ['FA0', 'FA1', 'FA2', '…', 'FA31'].map((lbl) =>
            h('span', { class: 'm00-gold', style: { padding: '4px 8px' } }, lbl)
          )
        )
      );
    } else if (layer.id === 'gate') {
      body = h('div', { class: 'm00-code-box' },
        h('div', null, 'Full Adder 1-bit:'),
        h('div', null, 'Sum = A ', h('span', { class: 'm00-gold' }, 'XOR'), ' B ', h('span', { class: 'm00-gold' }, 'XOR'), ' Cin'),
        h('div', null, 'Cout = (A ', h('span', { class: 'm00-gold' }, 'AND'), ' B) ', h('span', { class: 'm00-gold' }, 'OR'), ' (Cin AND (A XOR B))')
      );
    } else {
      body = renderCmosDiagram();
    }

    detailHost.replaceChildren(
      title,
      h('p', { style: { fontSize: 'var(--fs-sm)', color: 'var(--text-muted)' } }, 'Benang emas: simbol + ditandai amber.'),
      body
    );
  }

  function selectLayer(idx, announce = true, moveFocus = false) {
    activeIdx = Math.max(0, Math.min(LAYERS.length - 1, idx));
    btnPrev.disabled = activeIdx === 0;
    btnNext.disabled = activeIdx === LAYERS.length - 1;

    layerBtns.forEach((b, i) => {
      if (i === activeIdx) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    if (moveFocus) layerBtns[activeIdx].focus();
    renderDetail();
    if (announce) narrator.say(LAYERS[activeIdx].narration);
  }

  offs.push(
    on(btnPrev, 'click', () => selectLayer(activeIdx - 1)),
    on(btnNext, 'click', () => selectLayer(activeIdx + 1)),
    on(btnPreset, 'click', () => selectLayer(2)),
    on(btnReset, 'click', () => { cmosIn = 0; selectLayer(0); }),
    on(el, 'keydown', (ev) => {
      const inLayerList = layerBtnsHost.contains(document.activeElement);
      if (ev.key === 'ArrowDown') { ev.preventDefault(); selectLayer(activeIdx + 1, true, inLayerList); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); selectLayer(activeIdx - 1, true, inLayerList); }
    })
  );

  el.replaceChildren(
    h('div', { class: 'm00-controls' }, btnPrev, btnNext, btnPreset, btnReset),
    h('div', { class: 'm00-tower' }, layerBtnsHost, detailHost)
  );
  selectLayer(0, false, false);

  return {
    destroy() {
      offs.forEach((off) => off());
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
