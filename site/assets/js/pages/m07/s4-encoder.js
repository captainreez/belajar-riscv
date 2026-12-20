import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { FIELD_LAYOUT, INSTRUCTIONS, REGISTERS } from '../../core/isa.js';
import { encode, fieldsOf, formatAsm } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

const PRESETS = [
  { label: 'addi x1, x0, 5', mnemonic: 'addi', rd: 1, rs1: 0, rs2: 0, imm: 5 },
  { label: 'sub x3, x1, x2', mnemonic: 'sub', rd: 3, rs1: 1, rs2: 2, imm: 0 },
  { label: 'sw x2, 8(x1)', mnemonic: 'sw', rd: 0, rs1: 1, rs2: 2, imm: 8 },
  { label: 'beq x1, x2, 8', mnemonic: 'beq', rd: 0, rs1: 1, rs2: 2, imm: 8 },
  { label: 'lui x5, 0x12345', mnemonic: 'lui', rd: 5, rs1: 0, rs2: 0, imm: 0x12345 },
  { label: 'jal x1, 16', mnemonic: 'jal', rd: 1, rs1: 0, rs2: 0, imm: 16 },
];

/**
 * Memasang stage S4 (Lab Encoder interaktif klik untuk 48 instruksi RV32IM) untuk M07 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Encoder(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih mnemonic, operand register, dan immediate untuk merakit kode mesin 32-bit secara langsung.'
  );

  let mnemonic = 'addi';
  let rd = 1;
  let rs1 = 0;
  let rs2 = 2;
  let imm = 5;

  const bitHost = h('div');
  const hexOut = h('div', { class: 'm07-hex-banner', 'data-testid': 'm07-enc-hex' }, '0x00500093');
  const asmLine = h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } });
  const errBox = h('div', { class: 'm07-error', hidden: true });
  const fieldTbody = h('tbody');

  const makeRegSelect = (label, testId, val, onChg) =>
    h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-sm)' } },
      label,
      h('select', {
        class: 'input mono',
        style: { width: 'auto' },
        'data-testid': testId,
        'aria-label': `Pilih register ${label}`,
        onChange: (ev) => onChg(Number(ev.target.value)),
      }, REGISTERS.map((r) => h('option', { value: String(r.num), selected: r.num === val }, `x${r.num} (${r.abi})`)))
    );

  const selRd = makeRegSelect('rd:', 'm07-enc-rd', rd, (v) => { rd = v; render(); });
  const selRs1 = makeRegSelect('rs1:', 'm07-enc-rs1', rs1, (v) => { rs1 = v; render(); });
  const selRs2 = makeRegSelect('rs2:', 'm07-enc-rs2', rs2, (v) => { rs2 = v; render(); });

  const immInput = h('input', {
    type: 'number',
    class: 'input mono',
    value: String(imm),
    style: { width: '140px' },
    'aria-label': 'Nilai immediate instruksi',
    'data-testid': 'm07-enc-imm',
    onInput: (ev) => {
      const v = Number(ev.target.value);
      imm = Number.isFinite(v) ? Math.trunc(v) : 0;
      render();
    },
  });
  const immWrap = h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-sm)' } }, 'imm:', immInput);

  let bitApi = null;
  let lastFmt = '';

  const mnBtns = INSTRUCTIONS.map((inst) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${inst.mnemonic === mnemonic ? '' : 'btn--ghost'}`,
      'aria-pressed': inst.mnemonic === mnemonic ? 'true' : 'false',
      'data-testid': `m07-mn-${inst.mnemonic}`,
      onClick: () => {
        mnemonic = inst.mnemonic;
        if (inst.fmt === 'B' || inst.fmt === 'J') {
          if (imm % 2 !== 0) { imm = 8; immInput.value = '8'; }
        } else if (inst.category === 'shift' && (imm < 0 || imm > 31)) {
          imm = 4; immInput.value = '4';
        }
        render();
        narrator.say(`Dipilih ${inst.mnemonic} (format ${inst.fmt}): ${inst.syntax}.`);
      },
    }, inst.mnemonic)
  );

  function render() {
    const info = INSTRUCTIONS.find((i) => i.mnemonic === mnemonic) || INSTRUCTIONS[0];
    mnBtns.forEach((btn, idx) => {
      const act = INSTRUCTIONS[idx].mnemonic === mnemonic;
      btn.className = `btn btn--sm ${act ? '' : 'btn--ghost'}`;
      btn.setAttribute('aria-pressed', act ? 'true' : 'false');
    });

    const usesRd = ['R', 'I', 'U', 'J'].includes(info.fmt) && !['ecall', 'ebreak', 'fence'].includes(info.mnemonic);
    const usesRs1 = ['R', 'I', 'S', 'B'].includes(info.fmt) && !['ecall', 'ebreak', 'fence'].includes(info.mnemonic);
    const usesRs2 = ['R', 'S', 'B'].includes(info.fmt);
    const usesImm = ['I', 'S', 'B', 'U', 'J'].includes(info.fmt) && !['ecall', 'ebreak', 'fence'].includes(info.mnemonic);

    selRd.hidden = !usesRd;
    selRs1.hidden = !usesRs1;
    selRs2.hidden = !usesRs2;
    immWrap.hidden = !usesImm;

    const res = encode({ mnemonic, rd, rs1, rs2, imm });
    if (!res.ok) {
      errBox.hidden = false;
      errBox.textContent = info.mnemonic === 'addi' && (imm < -2048 || imm > 2047)
        ? `${res.error} addi hanya menerima −2048…2047; untuk konstanta besar pakai lui + addi (M08).`
        : res.error;
      hexOut.textContent = '—';
      asmLine.textContent = 'Perbaiki nilai operand di atas.';
      return;
    }

    errBox.hidden = true;
    const word = res.word >>> 0;
    const hex = toHex(word, 8);
    hexOut.textContent = hex;

    const decodedShape = { mnemonic, fmt: info.fmt, rd, rs1, rs2, imm };
    asmLine.textContent = `Kanonik: ${formatAsm(decodedShape, false)}  |  ABI: ${formatAsm(decodedShape, true)}`;

    if (!bitApi || lastFmt !== info.fmt) {
      if (bitApi) bitApi.destroy();
      bitApi = mountBitRow(bitHost, {
        width: 32, value: word, editable: false, showIndex: true, groupBy: 4,
        fields: FIELD_LAYOUT[info.fmt], ariaLabel: 'Hasil encoding 32-bit',
      });
      lastFmt = info.fmt;
    } else {
      bitApi.set(word);
    }

    const fields = fieldsOf(word, info.fmt);
    fieldTbody.replaceChildren(
      ...fields.map((f) =>
        h('tr', null,
          h('td', null, f.name),
          h('td', null, `${f.hi}:${f.lo}`),
          h('td', null, f.value.toString(2).padStart(f.hi - f.lo + 1, '0')),
          h('td', null, String(f.value))
        )
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm07-controls' },
      ...PRESETS.map((p) =>
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => {
            mnemonic = p.mnemonic; rd = p.rd; rs1 = p.rs1; rs2 = p.rs2; imm = p.imm;
            selRd.querySelector('select').value = String(rd);
            selRs1.querySelector('select').value = String(rs1);
            selRs2.querySelector('select').value = String(rs2);
            immInput.value = String(imm);
            render();
            narrator.say(`Preset dimuat: ${p.label} → ${hexOut.textContent}.`, 'ok');
          },
        }, p.label)
      )
    ),
    h('div', { class: 'm07-mnemonic-grid', role: 'group', 'aria-label': 'Palet 48 instruksi RV32IM' }, ...mnBtns),
    h('div', { class: 'm07-controls' }, selRd, selRs1, selRs2, immWrap),
    errBox,
    h('div', { class: 'm07-two-col' },
      hexOut,
      h('div', { class: 'm07-panel' }, asmLine)
    ),
    bitHost,
    h('div', { tabindex: '0', role: 'region', 'aria-label': 'Tabel rincian field instruksi', style: { overflowX: 'auto', marginTop: 'var(--sp-3)' } },
      h('table', { class: 'm07-table' },
        h('thead', null, h('tr', null, h('th', null, 'Field'), h('th', null, 'Bit'), h('th', null, 'Biner'), h('th', null, 'Desimal'))),
        fieldTbody
      )
    )
  );
  render();

  return {
    destroy() {
      if (bitApi) bitApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
