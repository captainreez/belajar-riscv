import { h, on } from './dom.js';

/**
 * Merender deretan bit interaktif (MSB di kiri) dengan dukungan field berwarna dan navigasi keyboard.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} [opts={}] - Opsi bitrow.
 * @param {number} [opts.width=32] - Jumlah bit (1..32).
 * @param {number} [opts.value=0] - Nilai awal.
 * @param {Array<{ name: string, hi: number, lo: number, colorKey?: string }> | null} [opts.fields=null] - Pita warna field.
 * @param {boolean} [opts.editable=false] - Apakah bit dapat diklik/di-toggle.
 * @param {boolean} [opts.showIndex=true] - Tampilkan nomor indeks bit.
 * @param {number} [opts.groupBy=4] - Jumlah bit per kelompok visual.
 * @param {(val: number, bitIndex: number) => void} [opts.onChange] - Callback saat bit berubah.
 * @param {string} [opts.ariaLabel='Deretan bit'] - Label aksesibilitas grup bit.
 * @param {string} [opts.testIdPrefix=''] - Awalan data-testid untuk tiap tombol bit.
 * @returns {{ set: (val: number) => void, get: () => number, highlight: (hi: number, lo: number, cls?: string) => void, flash: (bits: number[]) => void, destroy: () => void }} API bitrow.
 */
export function mountBitRow(el, opts = {}) {
  const width = Math.max(1, Math.min(32, Number(opts.width) || 32));
  const mask = width === 32 ? 0xFFFFFFFF : ((1 << width) - 1) >>> 0;
  const editable = Boolean(opts.editable);
  const showIndex = opts.showIndex !== false;
  const groupBy = Number(opts.groupBy ?? 4);
  const fields = Array.isArray(opts.fields) ? opts.fields : null;
  const testIdPrefix = opts.testIdPrefix ? String(opts.testIdPrefix) : '';

  let current = (Number(opts.value) >>> 0) & mask;
  const buttons = new Map();
  const offs = [];

  function fieldForBit(bitIdx) {
    if (!fields) return null;
    return fields.find((f) => bitIdx <= f.hi && bitIdx >= f.lo) || null;
  }

  function bitAt(val, idx) {
    return (val >>> idx) & 1;
  }

  const groupsWrap = h('div', {
    class: 'bitrow__groups',
    role: 'group',
    'aria-label': opts.ariaLabel || 'Deretan bit',
  });

  let currentGroup = h('div', { class: 'bitrow__group' });
  for (let i = width - 1; i >= 0; i--) {
    const bitVal = bitAt(current, i);
    const fld = fieldForBit(i);
    const fldKey = fld ? (fld.colorKey || fld.name.replace(/[^a-z0-9]/gi, '').toLowerCase()) : '';
    const classes = ['bit', fldKey ? `bit--field-${fldKey}` : ''].filter(Boolean).join(' ');

    const btnAttrs = {
      type: 'button',
      class: classes,
      role: 'switch',
      'aria-checked': bitVal ? 'true' : 'false',
      'aria-label': `Bit ${i}${fld ? ` (${fld.name})` : ''}, nilai ${bitVal}`,
      'data-bit': i,
    };
    if (!editable) btnAttrs['aria-disabled'] = 'true';
    if (testIdPrefix) btnAttrs['data-testid'] = `${testIdPrefix}-${i}`;

    const btn = h('button', btnAttrs, String(bitVal));
    buttons.set(i, btn);

    offs.push(
      on(btn, 'click', () => {
        if (!editable) return;
        current = (current ^ (1 << i)) >>> 0;
        current &= mask;
        updateButtons();
        if (typeof opts.onChange === 'function') opts.onChange(current, i);
      }),
      on(btn, 'keydown', (ev) => {
        if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          const target = buttons.get(Math.min(width - 1, i + 1));
          target?.focus();
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          const target = buttons.get(Math.max(0, i - 1));
          target?.focus();
        }
      })
    );

    const cell = h('div', { class: 'bit-cell' },
      showIndex ? h('span', { class: 'bit-cell__idx', 'aria-hidden': 'true' }, String(i)) : null,
      btn
    );
    currentGroup.appendChild(cell);

    if (groupBy > 0 && i > 0 && i % groupBy === 0) {
      groupsWrap.appendChild(currentGroup);
      currentGroup = h('div', { class: 'bitrow__group' });
    }
  }
  if (currentGroup.childNodes.length > 0) {
    groupsWrap.appendChild(currentGroup);
  }

  const legend = fields
    ? h('div', { class: 'bitrow__legend' },
        fields.map((f) => {
          const k = f.colorKey || f.name.replace(/[^a-z0-9]/gi, '').toLowerCase();
          return h('span', { class: `bitrow__tag bitrow__tag--${k}` },
            `${f.name} [${f.hi}${f.hi === f.lo ? '' : `:${f.lo}`}]`
          );
        })
      )
    : null;

  const root = h('div', { class: 'bitrow' }, groupsWrap, legend);
  el.replaceChildren(root);

  function updateButtons() {
    for (const [idx, btn] of buttons.entries()) {
      const bitVal = bitAt(current, idx);
      const fld = fieldForBit(idx);
      btn.textContent = String(bitVal);
      btn.setAttribute('aria-checked', bitVal ? 'true' : 'false');
      btn.setAttribute('aria-label', `Bit ${idx}${fld ? ` (${fld.name})` : ''}, nilai ${bitVal}`);
    }
  }

  function set(val) {
    current = (Number(val) >>> 0) & mask;
    updateButtons();
  }

  function get() {
    return current >>> 0;
  }

  function highlight(hi, lo, cls = 'is-highlighted') {
    for (const [idx, btn] of buttons.entries()) {
      btn.classList.toggle(cls, idx <= hi && idx >= lo);
    }
  }

  function flash(bits = []) {
    for (const idx of bits) {
      const btn = buttons.get(idx);
      if (!btn) continue;
      btn.classList.add('is-flashing');
      window.setTimeout(() => btn.classList.remove('is-flashing'), 500);
    }
  }

  return {
    set,
    get,
    highlight,
    flash,
    destroy() {
      offs.forEach((off) => off());
      buttons.clear();
      el.replaceChildren();
    },
  };
}
