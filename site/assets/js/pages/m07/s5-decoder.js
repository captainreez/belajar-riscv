import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { FIELD_LAYOUT } from '../../core/isa.js';
import { decode, fieldsOf, formatAsm } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

const ERR_EXPLAIN = {
  'not-32bit': 'Bit [1:0] bukan 11 — pola ini untuk instruksi terkompresi 16-bit (ekstensi C), tidak didukung di RV32IM.',
  illegal: 'Opcode valid, tetapi kombinasi funct3/funct7 tidak terdefinisi pada RV32IM (ilegal).',
  unsupported: 'Ini instruksi RISC-V sah (mis. CSR atau mret), tetapi berada di luar cakupan RV32IM situs ini.',
  'unknown-opcode': 'Opcode [6:0] tidak dikenali oleh prosesor RISC-V RV32IM.',
};

const CHALLENGES = [
  { word: 0x00500093, options: ['addi x1, x0, 5', 'addi x1, x5, 0', 'add x1, x0, x5', 'lw x1, 5(x0)'], answer: 0 },
  { word: 0x402081B3, options: ['add x3, x1, x2', 'sub x3, x1, x2', 'sra x3, x1, x2', 'xor x3, x1, x2'], answer: 1 },
  { word: 0x00208463, options: ['bne x1, x2, 8', 'beq x1, x2, 8', 'blt x1, x2, 8', 'sw x2, 8(x1)'], answer: 1 },
];

/**
 * Memasang stage S5 (Lab Decoder 32-bit heks/biner + tantangan instruksi misteri) untuk M07 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Decoder(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Masukkan 8 digit heksadesimal atau ubah bit untuk men-decode instruksi menjadi assembly.'
  );

  let word = 0x002081B3;
  let chalIdx = 0;
  let streak = 0;

  const bitHost = h('div');
  const asmOut = h('strong', { class: 'mono', 'data-testid': 'm07-dec-asm' }, 'add x3, x1, x2');
  const abiOut = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } });
  const metaOut = h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } });
  const errBox = h('div', { class: 'm07-error', hidden: true, 'data-testid': 'm07-dec-error' });
  const fieldTbody = h('tbody');
  const chalBox = h('div', { class: 'm07-panel', style: { marginTop: 'var(--sp-3)' } });

  const hexInput = h('input', {
    type: 'text',
    class: 'input mono',
    value: '002081B3',
    'aria-label': 'Input kode mesin heksadesimal 32-bit',
    'data-testid': 'm07-dec-hex',
    style: { width: '160px' },
    onInput: (ev) => {
      const clean = ev.target.value.trim().replace(/^0x/i, '');
      if (/^[0-9a-fA-F]{1,8}$/.test(clean)) {
        word = parseInt(clean, 16) >>> 0;
        bitApi.set(word);
        renderDecoded();
      }
    },
  });

  const bitApi = mountBitRow(bitHost, {
    width: 32,
    value: word,
    editable: true,
    showIndex: true,
    groupBy: 4,
    ariaLabel: 'Bit 32-bit untuk didekode',
    onChange: (v) => {
      word = v >>> 0;
      hexInput.value = toHex(word, 8).slice(2);
      renderDecoded();
    },
  });

  function renderDecoded() {
    const res = decode(word);
    if (!res.ok) {
      errBox.hidden = false;
      errBox.textContent = ERR_EXPLAIN[res.error] || `Error decode: ${res.error}`;
      asmOut.textContent = '— (tidak valid)';
      abiOut.textContent = '';
      metaOut.textContent = `Kode error: ${res.error}`;
      fieldTbody.replaceChildren();
      narrator.say(errBox.textContent, 'warn');
      return;
    }

    errBox.hidden = true;
    const canon = formatAsm(res, false);
    const abi = formatAsm(res, true);
    asmOut.textContent = canon;
    abiOut.textContent = `ABI: ${abi}`;
    metaOut.textContent = `Format: ${res.fmt} | Mnemonic: ${res.mnemonic} | Immediate: ${res.imm ?? '—'}`;

    const fields = fieldsOf(word, res.fmt);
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
    narrator.say(`Decode ${toHex(word, 8)} → ${canon} (${res.fmt}-type).`, 'ok');
  }

  function renderChallenge() {
    const c = CHALLENGES[chalIdx % CHALLENGES.length];
    chalBox.replaceChildren(
      h('strong', null, `Tantangan Instruksi Misteri (Skor beruntun: ${streak})`),
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } }, `Heks: ${toHex(c.word, 8)}`),
      h('div', { class: 'm07-controls', style: { marginBottom: 0 } },
        ...c.options.map((opt, idx) =>
          h('button', {
            type: 'button',
            class: 'btn btn--ghost btn--sm',
            onClick: () => {
              if (idx === c.answer) {
                streak += 1;
                chalIdx += 1;
                narrator.say(`Benar! ${toHex(c.word, 8)} adalah ${opt}.`, 'ok');
                renderChallenge();
              } else {
                streak = 0;
                narrator.say(`Belum tepat — coba uji ${toHex(c.word, 8).slice(2)} di input Decoder di atas!`, 'warn');
              }
            },
          }, opt)
        )
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm07-controls' },
      h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-sm)' } }, 'Heks (0x):', hexInput),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { hexInput.value = '402081B3'; word = 0x402081B3; bitApi.set(word); renderDecoded(); },
      }, 'Contoh: 402081B3'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { hexInput.value = '00000000'; word = 0; bitApi.set(word); renderDecoded(); },
      }, 'Contoh invalid: 00000000'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { hexInput.value = '30200073'; word = 0x30200073; bitApi.set(word); renderDecoded(); },
      }, 'Contoh mret (unsupported)')
    ),
    bitHost,
    errBox,
    h('div', { class: 'm07-panel', style: { marginTop: 'var(--sp-3)' } },
      h('div', null, 'Assembly: ', asmOut),
      abiOut,
      metaOut
    ),
    h('div', { tabindex: '0', role: 'region', 'aria-label': 'Field hasil decode', style: { overflowX: 'auto', marginTop: 'var(--sp-2)' } },
      h('table', { class: 'm07-table' },
        h('thead', null, h('tr', null, h('th', null, 'Field'), h('th', null, 'Bit'), h('th', null, 'Biner'), h('th', null, 'Desimal'))),
        fieldTbody
      )
    ),
    chalBox
  );
  renderDecoded();
  renderChallenge();

  return {
    destroy() {
      bitApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
