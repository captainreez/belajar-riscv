import { h } from './dom.js';
import { chipMascot } from './icons.js';

/**
 * Menginisialisasi panel narator dengan dukungan aria-live dan riwayat 5 pesan terakhir.
 * @param {HTMLElement | null} el - Elemen kontainer narator.
 * @param {string} [initialText='Pilih atau klik kontrol pada visual untuk melihat penjelasannya.'] - Pesan awal.
 * @returns {{ say: (text: string, tone?: 'info'|'ok'|'warn'|'err') => void, clear: () => void, destroy: () => void }} API narator.
 */
export function createNarrator(el, initialText = 'Pilih atau klik kontrol pada visual untuk melihat penjelasannya.') {
  if (!el) {
    return { say() {}, clear() {}, destroy() {} };
  }

  const history = [];
  el.classList.add('narrator');
  el.setAttribute('aria-live', 'polite');

  const textEl = h('p', { class: 'narrator__text' }, initialText);
  const listEl = h('ul');
  const detailsEl = h('details', { class: 'narrator__history', hidden: true },
    h('summary', null, 'Riwayat penjelasan (0)'),
    listEl
  );

  const headEl = h('div', { class: 'narrator__head' }, chipMascot(32), textEl);
  el.replaceChildren(headEl, detailsEl);

  function renderHistory() {
    const summary = detailsEl.querySelector('summary');
    summary.textContent = `Riwayat penjelasan (${history.length})`;
    detailsEl.hidden = history.length === 0;
    listEl.replaceChildren(...history.map((item) => h('li', null, item)));
  }

  function say(text, tone = 'info') {
    const clean = String(text ?? '').trim();
    if (!clean) return;
    el.classList.remove('narrator--ok', 'narrator--warn', 'narrator--err');
    if (tone === 'ok' || tone === 'warn' || tone === 'err') {
      el.classList.add(`narrator--${tone}`);
    }
    textEl.textContent = clean;
    if (history[0] !== clean) {
      history.unshift(clean);
      if (history.length > 5) history.length = 5;
      renderHistory();
    }
  }

  function clear() {
    history.length = 0;
    el.classList.remove('narrator--ok', 'narrator--warn', 'narrator--err');
    textEl.textContent = initialText;
    renderHistory();
  }

  return {
    say,
    clear,
    destroy() {
      el.replaceChildren();
    },
  };
}
