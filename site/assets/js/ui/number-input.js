import { h, on } from './dom.js';

/**
 * Merender input angka tersinkron dalam tiga format (Desimal, Heks, Biner) + tombol manipulasi cepat.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} [opts={}] - Opsi input angka.
 * @param {number} [opts.bits=8] - Lebar bit (1..32).
 * @param {boolean} [opts.signed=false] - Interpretasi two's complement bertanda.
 * @param {number} [opts.value=0] - Nilai awal.
 * @param {(val: number) => void} [opts.onChange] - Callback saat nilai valid berubah.
 * @param {string} [opts.testIdPrefix='num'] - Awalan data-testid kontrol.
 * @returns {{ set: (val: number) => void, get: () => number, destroy: () => void }} API komponen.
 */
export function mountNumberInput(el, opts = {}) {
  const bits = Math.max(1, Math.min(32, Number(opts.bits) || 8));
  const signed = Boolean(opts.signed);
  const mask = bits === 32 ? 0xFFFFFFFF : ((1 << bits) - 1) >>> 0;
  const signBit = (1 << (bits - 1)) >>> 0;
  const hexDigits = Math.ceil(bits / 4);
  const prefix = opts.testIdPrefix || 'num';

  let current = (Number(opts.value) >>> 0) & mask;
  const offs = [];

  function toSigned(u) {
    const masked = (u >>> 0) & mask;
    if (!signed) return masked;
    return (masked & signBit) !== 0 ? ((masked - (mask + 1)) | 0) : masked;
  }

  function formatHex(u) {
    return '0x' + ((u >>> 0) & mask).toString(16).toUpperCase().padStart(hexDigits, '0');
  }

  function formatBin(u) {
    const raw = ((u >>> 0) & mask).toString(2).padStart(bits, '0');
    return raw.replace(/(.{4})(?=.)/g, '$1 ');
  }

  const decInput = h('input', {
    type: 'text',
    class: 'input',
    inputmode: 'numeric',
    'data-testid': `${prefix}-dec`,
    'aria-label': 'Nilai desimal',
  });
  const hexInput = h('input', {
    type: 'text',
    class: 'input',
    'data-testid': `${prefix}-hex`,
    'aria-label': 'Nilai heksadesimal',
  });
  const binInput = h('input', {
    type: 'text',
    class: 'input',
    'data-testid': `${prefix}-bin`,
    'aria-label': 'Nilai biner',
  });
  const errEl = h('p', { class: 'num-input__error', role: 'status', hidden: true });

  function syncInputs(skipInput = null) {
    errEl.hidden = true;
    errEl.textContent = '';
    [decInput, hexInput, binInput].forEach((inp) => inp.removeAttribute('aria-invalid'));
    if (skipInput !== decInput) decInput.value = String(toSigned(current));
    if (skipInput !== hexInput) hexInput.value = formatHex(current);
    if (skipInput !== binInput) binInput.value = formatBin(current);
  }

  function applyValue(nextRaw, sourceInput = null) {
    current = (nextRaw >>> 0) & mask;
    syncInputs(sourceInput);
    if (typeof opts.onChange === 'function') opts.onChange(current);
  }

  function showError(inp, msg) {
    inp.setAttribute('aria-invalid', 'true');
    errEl.textContent = msg;
    errEl.hidden = false;
  }

  const minVal = signed ? -(1 << (bits - 1)) : 0;
  const maxVal = signed ? (1 << (bits - 1)) - 1 : (bits === 32 ? 0xFFFFFFFF : mask);

  offs.push(
    on(decInput, 'input', () => {
      const txt = decInput.value.trim();
      if (!/^[+-]?\d+$/.test(txt)) {
        showError(decInput, 'Masukkan bilangan bulat desimal yang valid.');
        return;
      }
      const n = Number(txt);
      if (n < minVal || n > maxVal) {
        showError(decInput, `Rentang ${bits}-bit ${signed ? 'bertanda' : 'tak bertanda'}: ${minVal} sampai ${maxVal}.`);
        return;
      }
      applyValue(n, decInput);
    }),
    on(hexInput, 'input', () => {
      const txt = hexInput.value.trim().replace(/^0x/i, '');
      if (!txt || !/^[0-9a-fA-F]+$/.test(txt)) {
        showError(hexInput, 'Gunakan digit heksadesimal 0–9 dan A–F.');
        return;
      }
      const n = parseInt(txt, 16);
      if (n > mask) {
        showError(hexInput, `Nilai melebihi ${bits} bit (maks ${formatHex(mask)}).`);
        return;
      }
      applyValue(n, hexInput);
    }),
    on(binInput, 'input', () => {
      const txt = binInput.value.replace(/[\s_]/g, '').replace(/^0b/i, '');
      if (!txt || !/^[01]+$/.test(txt)) {
        showError(binInput, 'Gunakan hanya digit biner 0 dan 1.');
        return;
      }
      if (txt.length > bits) {
        showError(binInput, `Maksimal ${bits} bit biner.`);
        return;
      }
      applyValue(parseInt(txt, 2), binInput);
    })
  );

  const actions = [
    ['−1', '−1 (kurangi 1)', () => applyValue((current - 1) >>> 0)],
    ['+1', '+1 (tambah 1)', () => applyValue((current + 1) >>> 0)],
    ['≪1', '≪1 (geser kiri 1 bit)', () => applyValue((current << 1) >>> 0)],
    ['≫1', '≫1 (geser kanan 1 bit)', () => applyValue(current >>> 1)],
    ['NOT', 'NOT (balik semua bit)', () => applyValue((~current) >>> 0)],
    ['Acak', 'Acak (isi nilai acak)', () => applyValue(Math.floor(Math.random() * (mask + 1)))],
  ];

  const actionRow = h('div', { class: 'num-input__actions' },
    actions.map(([label, title, handler]) =>
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        'aria-label': title,
        title,
        onClick: handler,
      }, label)
    )
  );

  const root = h('div', { class: 'num-input' },
    h('div', { class: 'num-input__fields' },
      h('label', { class: 'num-input__label' }, 'Desimal', decInput),
      h('label', { class: 'num-input__label' }, 'Heksadesimal', hexInput),
      h('label', { class: 'num-input__label' }, 'Biner', binInput)
    ),
    actionRow,
    errEl
  );

  el.replaceChildren(root);
  syncInputs();

  return {
    set(val) {
      current = (Number(val) >>> 0) & mask;
      syncInputs();
    },
    get() {
      return current >>> 0;
    },
    destroy() {
      offs.forEach((off) => off());
      el.replaceChildren();
    },
  };
}
