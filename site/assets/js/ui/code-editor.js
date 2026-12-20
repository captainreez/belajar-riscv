import { h } from './dom.js';

/**
 * Memasang editor kode assembly dengan nomor baris, breakpoint gutter, sorotan baris aktif, dan penanda error.
 * @param {HTMLElement} el - Kontainer target.
 * @param {{
 *   value?: string,
 *   readOnly?: boolean,
 *   ariaLabel?: string,
 *   testId?: string,
 *   onChange?: (val: string) => void,
 *   onToggleBreakpoint?: (lineNo: number, active: boolean) => void
 * }} [opts] - Opsi editor.
 * @returns {{
 *   getValue: () => string,
 *   setValue: (val: string) => void,
 *   setActiveLine: (lineNo: number | null) => void,
 *   setErrors: (errs: Array<{ line: number, message?: string }>) => void,
 *   getBreakpoints: () => Set<number>,
 *   focus: () => void,
 *   destroy: () => void
 * }} API editor.
 */
export function mountCodeEditor(el, opts = {}) {
  let activeLine = null;
  let errorMap = new Map();
  const breakpoints = new Set();

  const gutter = h('div', { class: 'ce-gutter', 'aria-hidden': 'false' });
  const textarea = h('textarea', {
    class: 'ce-textarea',
    spellcheck: 'false',
    wrap: 'off',
    'aria-label': opts.ariaLabel || 'Editor kode assembly RISC-V',
    ...(opts.testId ? { 'data-testid': opts.testId } : {}),
    ...(opts.readOnly ? { readonly: 'readonly' } : {}),
  });
  textarea.value = opts.value || '';

  const root = h('div', { class: 'code-editor' }, gutter, textarea);

  function renderGutter() {
    const lines = textarea.value.split('\n');
    const frag = document.createDocumentFragment();
    for (let i = 1; i <= lines.length; i++) {
      const hasBp = breakpoints.has(i);
      const isAct = activeLine === i;
      const errMsg = errorMap.get(i);
      const cls = [
        'ce-line-btn',
        hasBp ? 'is-bp' : '',
        isAct ? 'is-active' : '',
        errMsg ? 'is-error' : '',
      ].filter(Boolean).join(' ');

      frag.appendChild(
        h('button', {
          type: 'button',
          class: cls,
          'data-line': String(i),
          'aria-label': `Baris ${i}${hasBp ? ', breakpoint aktif' : ''}${errMsg ? `, error: ${errMsg}` : ''}`,
          ...(opts.testId ? { 'data-testid': `${opts.testId}-bp-${i}` } : {}),
          title: errMsg || `Klik untuk pasang/lepas breakpoint di baris ${i}`,
          onClick: () => {
            if (breakpoints.has(i)) breakpoints.delete(i);
            else breakpoints.add(i);
            renderGutter();
            if (opts.onToggleBreakpoint) opts.onToggleBreakpoint(i, breakpoints.has(i));
          },
        }, String(i))
      );
    }
    gutter.replaceChildren(frag);
  }

  function onInput() {
    renderGutter();
    if (opts.onChange) opts.onChange(textarea.value);
  }

  function onScroll() {
    gutter.scrollTop = textarea.scrollTop;
  }

  textarea.addEventListener('input', onInput);
  textarea.addEventListener('scroll', onScroll);

  renderGutter();
  el.replaceChildren(root);

  return {
    getValue: () => textarea.value,
    setValue: (val) => {
      textarea.value = val || '';
      renderGutter();
    },
    setActiveLine: (lineNo) => {
      activeLine = lineNo;
      renderGutter();
    },
    setErrors: (errs) => {
      errorMap = new Map();
      for (const e of errs || []) {
        if (e && e.line) errorMap.set(e.line, e.message || 'Error');
      }
      renderGutter();
    },
    getBreakpoints: () => new Set(breakpoints),
    focus: () => textarea.focus(),
    destroy: () => {
      textarea.removeEventListener('input', onInput);
      textarea.removeEventListener('scroll', onScroll);
      el.replaceChildren();
    },
  };
}
