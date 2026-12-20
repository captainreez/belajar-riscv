import { h, on } from './dom.js';

/**
 * Merender kontrol pilihan tersegmentasi (.seg).
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} opts - Opsi kontrol segmen.
 * @param {Array<{ value: string, label: string, testId?: string }>} opts.options - Daftar opsi.
 * @param {string} [opts.value] - Nilai awal terpilih.
 * @param {string} [opts.ariaLabel='Pilihan'] - Label grup tombol.
 * @param {(val: string) => void} [opts.onChange] - Callback saat pilihan berubah.
 * @returns {{ set: (val: string) => void, get: () => string, destroy: () => void }} API kontrol.
 */
export function mountSegmented(el, opts) {
  const options = Array.isArray(opts?.options) ? opts.options : [];
  let current = opts.value ?? (options[0]?.value ?? '');
  const btns = new Map();
  const offs = [];

  const root = h('div', {
    class: 'seg',
    role: 'group',
    'aria-label': opts.ariaLabel || 'Pilihan',
  });

  for (const opt of options) {
    const btn = h('button', {
      type: 'button',
      class: 'seg__btn',
      'aria-pressed': opt.value === current ? 'true' : 'false',
      'data-testid': opt.testId || null,
    }, opt.label);
    btns.set(opt.value, btn);
    offs.push(
      on(btn, 'click', () => {
        if (current === opt.value) return;
        set(opt.value);
        if (typeof opts.onChange === 'function') opts.onChange(current);
      })
    );
    root.appendChild(btn);
  }

  function set(val) {
    current = val;
    for (const [v, btn] of btns.entries()) {
      btn.setAttribute('aria-pressed', v === current ? 'true' : 'false');
    }
  }

  el.replaceChildren(root);

  return {
    set,
    get: () => current,
    destroy() {
      offs.forEach((off) => off());
      el.replaceChildren();
    },
  };
}

/**
 * Merender slider berlabel dengan tampilan nilai terkini.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} opts - Opsi slider.
 * @param {string} opts.label - Label slider.
 * @param {number} [opts.min=0] - Batas minimum.
 * @param {number} [opts.max=100] - Batas maksimum.
 * @param {number} [opts.step=1] - Langkah kenaikan.
 * @param {number} [opts.value=0] - Nilai awal.
 * @param {(val: number) => string} [opts.formatValue] - Pemformat teks nilai.
 * @param {(val: number) => void} [opts.onChange] - Callback saat digeser.
 * @param {string} [opts.testId] - Atribut data-testid pada input range.
 * @returns {{ set: (val: number) => void, get: () => number, destroy: () => void }} API slider.
 */
export function mountSlider(el, opts) {
  let current = Number(opts.value ?? opts.min ?? 0);
  const fmt = typeof opts.formatValue === 'function' ? opts.formatValue : (v) => String(v);
  const valSpan = h('span', { class: 'slider-field__val' }, fmt(current));
  const input = h('input', {
    type: 'range',
    min: String(opts.min ?? 0),
    max: String(opts.max ?? 100),
    step: String(opts.step ?? 1),
    value: String(current),
    'aria-label': opts.label,
    'data-testid': opts.testId || null,
  });

  const off = on(input, 'input', () => {
    current = Number(input.value);
    valSpan.textContent = fmt(current);
    if (typeof opts.onChange === 'function') opts.onChange(current);
  });

  const root = h('label', { class: 'slider-field' },
    h('span', { class: 'slider-field__top' },
      h('span', null, opts.label),
      valSpan
    ),
    input
  );
  el.replaceChildren(root);

  return {
    set(val) {
      current = Number(val);
      input.value = String(current);
      valSpan.textContent = fmt(current);
    },
    get: () => current,
    destroy() {
      off();
      el.replaceChildren();
    },
  };
}

/**
 * Merender tombol toggle dua keadaan (on/off).
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} opts - Opsi toggle.
 * @param {string} opts.label - Label tombol.
 * @param {boolean} [opts.pressed=false] - Keadaan awal.
 * @param {(pressed: boolean) => void} [opts.onChange] - Callback saat berubah.
 * @param {string} [opts.testId] - Atribut data-testid.
 * @returns {{ set: (val: boolean) => void, get: () => boolean, destroy: () => void }} API toggle.
 */
export function mountToggle(el, opts) {
  let pressed = Boolean(opts.pressed);
  const btn = h('button', {
    type: 'button',
    class: 'toggle-btn',
    'aria-pressed': pressed ? 'true' : 'false',
    'data-testid': opts.testId || null,
  },
    h('span', { class: 'toggle-btn__pill', 'aria-hidden': 'true' }),
    h('span', null, opts.label)
  );

  const off = on(btn, 'click', () => {
    pressed = !pressed;
    btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    if (typeof opts.onChange === 'function') opts.onChange(pressed);
  });

  el.replaceChildren(btn);

  return {
    set(val) {
      pressed = Boolean(val);
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    },
    get: () => pressed,
    destroy() {
      off();
      el.replaceChildren();
    },
  };
}
