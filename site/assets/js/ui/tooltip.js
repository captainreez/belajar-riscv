import { h, on } from './dom.js';

let tooltipCounter = 0;

/**
 * Memasang tooltip aksesibel yang muncul saat hover atau fokus dan menutup saat Esc.
 * @param {HTMLElement} target - Elemen pemicu tooltip.
 * @param {string | Node} content - Isi teks atau node tooltip.
 * @returns {{ show: () => void, hide: () => void, destroy: () => void }} API kontrol tooltip.
 */
export function attachTooltip(target, content) {
  if (!target) return { show() {}, hide() {}, destroy() {} };

  tooltipCounter += 1;
  const tipId = `rv-tip-${tooltipCounter}`;
  let tipEl = null;

  if (!target.hasAttribute('tabindex') && !['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) {
    target.setAttribute('tabindex', '0');
  }

  function positionTip() {
    if (!tipEl) return;
    const rect = target.getBoundingClientRect();
    const tipRect = tipEl.getBoundingClientRect();
    const margin = 8;
    let top = rect.bottom + margin;
    if (top + tipRect.height > window.innerHeight - margin) {
      top = Math.max(margin, rect.top - tipRect.height - margin);
    }
    let left = rect.left;
    if (left + tipRect.width > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - tipRect.width - margin);
    }
    tipEl.style.top = `${Math.round(top)}px`;
    tipEl.style.left = `${Math.round(left)}px`;
  }

  function show() {
    if (tipEl) return;
    tipEl = h('div', { id: tipId, class: 'tooltip', role: 'tooltip' }, content);
    document.body.appendChild(tipEl);
    target.setAttribute('aria-describedby', tipId);
    positionTip();
  }

  function hide() {
    if (!tipEl) return;
    tipEl.remove();
    tipEl = null;
    target.removeAttribute('aria-describedby');
  }

  const offs = [
    on(target, 'mouseenter', show),
    on(target, 'mouseleave', hide),
    on(target, 'focusin', show),
    on(target, 'focusout', hide),
    on(document, 'keydown', (ev) => {
      if (ev.key === 'Escape' && tipEl) hide();
    }),
  ];

  return {
    show,
    hide,
    destroy() {
      hide();
      offs.forEach((off) => off());
    },
  };
}
