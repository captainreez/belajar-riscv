import { h, on } from './dom.js';
import { icon } from './icons.js';
import { isReducedMotion } from '../app/settings.js';

/**
 * Merender kontrol pemutar langkah (⏮ ◀ ▶/⏸ ▶| + kecepatan 0.5×–4×) dengan pintasan keyboard.
 * @param {HTMLElement} el - Kontainer kontrol stepper.
 * @param {object} opts - Opsi stepper.
 * @param {number} opts.total - Jumlah total langkah (minimal 1).
 * @param {(index: number) => void} opts.onStep - Callback saat langkah aktif berubah (0..total-1).
 * @param {number} [opts.autoplayMs=800] - Jeda dasar autoplay dalam ms pada 1×.
 * @param {(index: number, total: number) => string} [opts.label] - Pembuat label status langkah.
 * @param {HTMLElement} [opts.keyTarget] - Elemen tambahan yang menangkap tombol ←/→/Spasi.
 * @returns {{ goto: (i: number) => void, next: () => void, prev: () => void, play: () => void, pause: () => void, reset: () => void, index: () => number, destroy: () => void }} API stepper.
 */
export function mountStepper(el, opts) {
  const total = Math.max(1, Number(opts.total) || 1);
  const baseMs = Number(opts.autoplayMs) || 800;
  let current = 0;
  let speed = 1;
  let timer = null;
  const offs = [];

  const btnStart = h('button', { type: 'button', class: 'btn btn--ghost btn--icon', 'aria-label': 'Ke langkah awal', title: 'Awal' }, icon('reset'));
  const btnPrev = h('button', { type: 'button', class: 'btn btn--ghost btn--icon', 'aria-label': 'Langkah mundur', title: 'Mundur' }, icon('step-back'));
  const btnPlay = h('button', { type: 'button', class: 'btn btn--icon', 'aria-label': 'Putar otomatis', title: 'Putar' }, icon('play'));
  const btnNext = h('button', { type: 'button', class: 'btn btn--ghost btn--icon', 'aria-label': 'Langkah maju', title: 'Maju' }, icon('step-forward'));

  const statusEl = h('span', { class: 'stepper__status' });
  const speedValEl = h('span', { class: 'mono' }, '1×');
  const speedInput = h('input', {
    type: 'range',
    min: '0.5',
    max: '4',
    step: '0.5',
    value: '1',
    'aria-label': 'Kecepatan animasi',
  });

  function updateUI() {
    btnStart.disabled = current === 0;
    btnPrev.disabled = current === 0;
    btnNext.disabled = current >= total - 1;
    btnPlay.replaceChildren(icon(timer ? 'pause' : 'play'));
    btnPlay.setAttribute('aria-label', timer ? 'Jeda otomatis' : 'Putar otomatis');
    statusEl.textContent = typeof opts.label === 'function'
      ? opts.label(current, total)
      : `Langkah ${current + 1}/${total}`;
  }

  function pause() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
      updateUI();
    }
  }

  function goto(i) {
    current = Math.max(0, Math.min(total - 1, Number(i) || 0));
    updateUI();
    if (typeof opts.onStep === 'function') opts.onStep(current);
  }

  function next() {
    if (current < total - 1) goto(current + 1);
    else pause();
  }

  function prev() {
    if (current > 0) goto(current - 1);
  }

  function play() {
    if (timer) return;
    if (isReducedMotion()) {
      goto(total - 1);
      return;
    }
    if (current >= total - 1) goto(0);
    const delay = Math.max(120, Math.round(baseMs / speed));
    timer = window.setInterval(() => {
      if (current >= total - 1) pause();
      else next();
    }, delay);
    updateUI();
  }

  function reset() {
    pause();
    goto(0);
  }

  offs.push(
    on(btnStart, 'click', reset),
    on(btnPrev, 'click', () => { pause(); prev(); }),
    on(btnNext, 'click', () => { pause(); next(); }),
    on(btnPlay, 'click', () => { if (timer) pause(); else play(); }),
    on(speedInput, 'input', () => {
      speed = Number(speedInput.value) || 1;
      speedValEl.textContent = `${speed}×`;
      if (timer) {
        pause();
        play();
      }
    })
  );

  const keyHost = opts.keyTarget || el;
  if (!keyHost.hasAttribute('tabindex')) keyHost.setAttribute('tabindex', '0');
  offs.push(
    on(keyHost, 'keydown', (ev) => {
      const tag = ev.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        pause();
        next();
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        pause();
        prev();
      } else if (ev.key === ' ' && ev.target === keyHost) {
        ev.preventDefault();
        if (timer) pause();
        else play();
      }
    })
  );

  const root = h('div', { class: 'stepper' },
    btnStart,
    btnPrev,
    btnPlay,
    btnNext,
    statusEl,
    h('label', { class: 'stepper__speed' }, 'Kecepatan', speedInput, speedValEl)
  );

  el.replaceChildren(root);
  updateUI();

  return {
    goto,
    next,
    prev,
    play,
    pause,
    reset,
    index: () => current,
    destroy() {
      pause();
      offs.forEach((off) => off());
      el.replaceChildren();
    },
  };
}
